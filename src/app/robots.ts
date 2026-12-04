import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site';

/**
 * AI-training crawlers that are kept out entirely. GPTBot made about 40,000
 * of 45,000 CDN requests in 12 hours (2026-12-04) and is also denied by a
 * Vercel Firewall rule. OpenAI's search and user agents (OAI-SearchBot,
 * ChatGPT-User) stay allowed, as do search engines, so the site still shows
 * up in search and in ChatGPT search. See documentation/technical/seo.md.
 */
const BLOCKED_CRAWLERS = ['GPTBot'];

/**
 * Forms and signed-in pages: nothing to index, and each one is rendered on
 * request, so crawling them in four languages costs function time and
 * transfer. Every link on the site carries a locale (`/en/sign-in`), so
 * `/*` covers all four. They're noindex too, and not in the sitemap.
 * `organization/new` ends with `$` so handles like `newark-…` stay open.
 */
const DISALLOWED_PATHS = [
    '/api/',
    '/*/account/',
    '/*/admin',
    '/*/dashboard',
    '/*/auth/',
    '/*/sign-in',
    '/*/sign-up',
    '/*/forgot-password',
    '/*/notifications',
    '/*/organization/new$',
    '/*/organization/*/claim',
    '/*/organization/*/edit',
    '/*/organization/*/members',
];

// /robots.txt (documentation/technical/seo.md). Only production is indexed;
// previews and local builds ask crawlers to stay out entirely.
export default function robots(): MetadataRoute.Robots {
    if (process.env.VERCEL_ENV !== 'production')
        return { rules: { userAgent: '*', disallow: '/' } };
    return {
        rules: [
            { userAgent: BLOCKED_CRAWLERS, disallow: '/' },
            {
                userAgent: '*',
                // Share cards are link-preview images (decision #72): preview
                // crawlers that honour robots.txt (Twitterbot, Slackbot) must
                // be able to fetch them. The longer path wins over `/api/`.
                allow: ['/', '/api/share-cards/'],
                disallow: DISALLOWED_PATHS,
            },
        ],
        sitemap: `${getSiteUrl()}/sitemap.xml`,
    };
}
