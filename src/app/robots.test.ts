import { afterEach, describe, expect, it, vi } from 'vitest';

import robots from './robots';

type Rule = {
    userAgent?: string | string[];
    allow?: string | string[];
    disallow?: string | string[];
};

const list = (value: string | string[] | undefined) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value];

/** How Google and Bing read a robots.txt path: `*` is anything, `$` the end. */
function matches(pattern: string, path: string) {
    const anchored = pattern.endsWith('$');
    const body = (anchored ? pattern.slice(0, -1) : pattern)
        .split('*')
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*');
    return new RegExp(`^${body}${anchored ? '$' : ''}`).test(path);
}

/** The longest matching rule wins; Allow wins a tie. */
function allowed(rule: Rule, path: string) {
    const best = (patterns: string[]) =>
        Math.max(
            -1,
            ...patterns.filter((p) => matches(p, path)).map((p) => p.length)
        );
    return best(list(rule.allow)) >= best(list(rule.disallow));
}

function production() {
    vi.stubEnv('VERCEL_ENV', 'production');
    const raw = robots().rules as Rule | Rule[];
    const rules = Array.isArray(raw) ? raw : [raw];
    const forAgent = (agent: string) =>
        rules.find((r) => list(r.userAgent).includes(agent)) ??
        rules.find((r) => list(r.userAgent).includes('*'))!;
    return { forAgent };
}

describe('robots.txt', () => {
    afterEach(() => vi.unstubAllEnvs());

    it('keeps previews and local builds out entirely', () => {
        vi.stubEnv('VERCEL_ENV', 'preview');
        expect(robots().rules).toEqual({ userAgent: '*', disallow: '/' });
    });

    it('blocks GPTBot everywhere but not search or ChatGPT search', () => {
        const { forAgent } = production();
        expect(allowed(forAgent('GPTBot'), '/en')).toBe(false);
        expect(allowed(forAgent('GPTBot'), '/en/organization/ndrn')).toBe(
            false
        );
        for (const agent of [
            'OAI-SearchBot',
            'ChatGPT-User',
            'Googlebot',
            'Bingbot',
        ])
            expect(allowed(forAgent(agent), '/en/organization/ndrn')).toBe(
                true
            );
    });

    it.each([
        '/en/sign-in',
        '/es/sign-in?next=/es/dictionary/ableism',
        '/vi/sign-up',
        '/zh/forgot-password',
        '/en/organization/new',
        '/es/organization/ndrn/claim',
        '/en/organization/ndrn/edit',
        '/en/organization/ndrn/members',
        '/en/organization/ndrn/dashboard',
        '/en/notifications',
        '/en/account/settings',
        '/api/places',
    ])('disallows %s', (path) => {
        expect(allowed(production().forAgent('Googlebot'), path)).toBe(false);
    });

    it.each([
        '/en',
        '/es/organization/ndrn',
        '/en/organization/newark-mutual-aid',
        '/en/organization/claimants-union',
        '/zh/dictionary/ableism',
        '/en/find/organizations/us/ca/los-angeles',
        '/en/graphics',
        '/api/share-cards/organization/ndrn',
    ])('allows %s', (path) => {
        expect(allowed(production().forAgent('Googlebot'), path)).toBe(true);
    });
});
