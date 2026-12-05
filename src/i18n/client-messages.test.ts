import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import en from '../../messages/en.json';

import { covers, pickMessages, SHELL_NAMESPACES } from './pick-messages';

describe('pickMessages', () => {
    const messages = {
        Nav: { home: 'Home' },
        Organizations: { page: { about: 'About' }, form: { name: 'Name' } },
        Other: { x: 'y' },
    };

    it('copies whole namespaces and single branches, keeping the nesting', () => {
        expect(pickMessages(messages, ['Nav', 'Organizations.page'])).toEqual({
            Nav: { home: 'Home' },
            Organizations: { page: { about: 'About' } },
        });
    });

    it('skips missing paths and branches already copied whole', () => {
        const picked = pickMessages(messages, [
            'Organizations.page',
            'Organizations',
            'Missing.key',
        ]);
        expect(picked).toEqual({ Organizations: messages.Organizations });
    });

    it('never changes the catalog it picks from', () => {
        const before = JSON.stringify(messages);
        pickMessages(messages, ['Organizations', 'Organizations.page']);
        expect(JSON.stringify(messages)).toBe(before);
    });

    it('covers a branch through any of its parents', () => {
        expect(covers(['Admin'], 'Admin.import')).toBe(true);
        expect(covers(['Admin.import'], 'Admin')).toBe(false);
        expect(covers(['Admin'], 'AdminComments')).toBe(false);
    });
});

// Static check that every page sends its Client Components the translations
// they ask for. Without it, a new `useTranslations('X')` in a Client
// Component would show raw keys ("X.title") in the browser. It follows
// imports from each route file: files reached through a 'use client' module
// run in the browser and need their namespaces sent; server files may wrap
// parts of the page in <ClientMessages namespaces={[...]}> to send them.
// See documentation/technical/client-messages.md.

const SRC = resolve(process.cwd(), 'src');
const APP = join(SRC, 'app');
const ROUTE_FILE =
    /\/(page|layout|not-found|error|loading|template|default|global-error)\.tsx$/;

interface SourceFile {
    client: boolean;
    imports: string[];
    namespaces: string[];
    provides: string[];
}

function listFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return listFiles(path);
        return /\.tsx?$/.test(entry.name) &&
            !/\.(test|stories)\.tsx?$/.test(entry.name)
            ? [path]
            : [];
    });
}

function resolveImport(from: string, spec: string): string | null {
    let base: string;
    if (spec.startsWith('@/')) base = join(SRC, spec.slice(2));
    else if (spec.startsWith('.')) base = resolve(dirname(from), spec);
    else return null;
    for (const ext of ['.tsx', '.ts', '/index.tsx', '/index.ts', '']) {
        const path = base + ext;
        try {
            if (statSync(path).isFile()) return path;
        } catch {
            // Try the next extension.
        }
    }
    return null;
}

const strings = (list: string) =>
    [...list.matchAll(/['"`]([^'"`]+)['"`]/g)].map((m) => m[1]);

const files = new Map<string, SourceFile>(
    listFiles(SRC).map((path) => {
        const source = readFileSync(path, 'utf8');
        const imports = [
            ...source.matchAll(
                /(?:^|\n)\s*(?:import|export)\s+(type\s+)?[^;]*?\s+from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g
            ),
        ]
            .filter((m) => !m[1])
            .map((m) => resolveImport(path, m[2] ?? m[3]))
            .filter((p): p is string => p !== null);
        return [
            path,
            {
                client: /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/))*\s*['"]use client['"]/.test(
                    source
                ),
                imports,
                namespaces: [
                    ...source.matchAll(
                        /useTranslations\(\s*(?:['"`]([^'"`]*)['"`])?\s*\)/g
                    ),
                ].map((m) => m[1] ?? ''),
                provides: [
                    ...source.matchAll(
                        /<ClientMessages\s+namespaces=\{\[([^\]]*)\]\}/g
                    ),
                ].flatMap((m) => strings(m[1])),
            },
        ];
    })
);

/** Server and client files reachable from a route file. */
function reach(start: string) {
    const server = new Set<string>();
    const client = new Set<string>();
    const stack: [string, boolean][] = [[start, false]];
    while (stack.length) {
        const [path, inClient] = stack.pop()!;
        const file = files.get(path);
        if (!file) continue;
        const isClient = inClient || file.client;
        const seen = isClient ? client : server;
        if (seen.has(path)) continue;
        seen.add(path);
        for (const next of file.imports) stack.push([next, isClient]);
    }
    return { server, client };
}

const routeFiles = [...files.keys()].filter((path) => ROUTE_FILE.test(path));

describe('translations sent to Client Components', () => {
    it('finds the route files', () => {
        expect(routeFiles.length).toBeGreaterThan(20);
    });

    it.each(routeFiles.map((path) => [relative(APP, path), path]))(
        '%s sends every namespace its Client Components use',
        (_, path) => {
            const { server, client } = reach(path);
            // global-error replaces the root layout, so it gets no provider.
            const provided = path.endsWith('/global-error.tsx')
                ? []
                : [
                      ...SHELL_NAMESPACES,
                      ...[...server].flatMap((p) => files.get(p)!.provides),
                  ];
            const missing = [...client].flatMap((p) =>
                files
                    .get(p)!
                    .namespaces.filter((ns) => !covers(provided, ns))
                    .map((ns) => `${relative(SRC, p)} uses '${ns || '(all)'}'`)
            );
            expect(missing).toEqual([]);
        }
    );

    it('names only namespaces that exist', () => {
        const declared = new Set([
            ...SHELL_NAMESPACES,
            ...[...files.values()].flatMap((f) => f.provides),
        ]);
        const unknown = [...declared].filter(
            (path) =>
                path
                    .split('.')
                    .reduce<unknown>(
                        (node, key) =>
                            node && typeof node === 'object'
                                ? (node as Record<string, unknown>)[key]
                                : undefined,
                        en
                    ) === undefined
        );
        expect(unknown).toEqual([]);
    });
});
