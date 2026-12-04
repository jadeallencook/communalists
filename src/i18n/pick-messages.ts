import type { AbstractIntlMessages } from 'next-intl';

/**
 * Messages every page's Client Components need: the header (desktop links,
 * phone menu, theme and language pickers), marked words in our copy
 * (`<Definition>`), and the error and not-found pages, which render outside
 * a page's own provider. Keep it small: it ships on every page.
 * See documentation/technical/client-messages.md.
 */
export const SHELL_NAMESPACES = [
    'AccountMenu',
    'Dictionary.inline',
    'Errors',
    'Header',
    'HeaderLinks',
    'LocaleSwitcher',
    'Nav',
    'NotFound',
    'ThemeToggle',
] as const;

/**
 * The parts of `messages` named by `paths`, keeping their nesting: `'Nav'`
 * copies the whole namespace, `'Organizations.page'` only that branch.
 * Paths that don't exist are skipped (the coverage test catches typos).
 * Never changes `messages`.
 */
export function pickMessages(
    messages: AbstractIntlMessages,
    paths: readonly string[]
): AbstractIntlMessages {
    const picked: AbstractIntlMessages = {};
    // Shorter paths first, so a branch already copied whole is skipped
    // rather than written into (it's the caller's object).
    const sorted = [...new Set(paths)].sort(
        (a, b) => a.split('.').length - b.split('.').length
    );
    const done: string[] = [];
    for (const path of sorted) {
        if (covers(done, path)) continue;
        const keys = path.split('.');
        const value = keys.reduce<AbstractIntlMessages | string | undefined>(
            (node, key) =>
                node === undefined || typeof node === 'string'
                    ? undefined
                    : node[key],
            messages
        );
        if (value === undefined) continue;
        let to = picked;
        for (const key of keys.slice(0, -1)) {
            const existing = to[key];
            if (existing === undefined || typeof existing === 'string')
                to[key] = {};
            to = to[key] as AbstractIntlMessages;
        }
        to[keys[keys.length - 1]] = value;
        done.push(path);
    }
    return picked;
}

/** True when `provided` (namespace paths) covers everything under `needed`. */
export function covers(provided: readonly string[], needed: string): boolean {
    return provided.some(
        (path) => needed === path || needed.startsWith(`${path}.`)
    );
}
