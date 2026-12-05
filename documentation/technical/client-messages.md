# Translations sent to the browser

How Client Components get their translations, and why each page sends only the ones it uses. Set up on 2026-12-04 ([decision #82](../decisions/082-send-each-page-only-the-translations-it-uses-and-block-gptbot.md)).

## The problem it fixed

`NextIntlClientProvider` in `src/app/[locale]/layout.tsx` had no `messages` prop. In next-intl 4, a provider rendered by a Server Component then **inherits the whole catalog**, so every page sent all of `messages/{locale}.json` (about 82 KB of JSON in English, more in Vietnamese) to the browser. It went out **twice** per response: Next.js puts the RSC payload in the HTML for hydration and again in the `RSC: 1` response used for client-side navigation, and the catalog showed up twice in that payload too. On 2026-12-04 a typical production page was about 270 KB of HTML and 210 KB of RSC, most of it translations for the admin pages, the graphics tool and forms the visitor never opened. Crawlers fetched thousands of these pages a day, so it was most of our Vercel transfer.

## How it works now

- **The root layout sends the shell only**: `SHELL_NAMESPACES` in `src/i18n/pick-messages.ts` (header links, the phone menu, the theme and language pickers, marked words in our copy, and the error and not-found pages, which render outside a page's own provider). About 3 KB.
- **Each page adds its own** by wrapping what it returns in `<ClientMessages namespaces={[...]}>` (`src/i18n/client-messages.tsx`). It's next-intl's documented pattern ("pass only the messages a Client Component needs") as a Server Component: it reads the catalog with `getMessages()`, picks the named namespaces plus the shell, and renders a nested `NextIntlClientProvider`.
- **A nested provider replaces its parent's messages; it doesn't add to them** (`IntlProvider` in `use-intl`), so `ClientMessages` always includes the shell.
- **Namespaces can be branches**: `'Organizations.page'` sends only that part. The organization page sends `Organizations.page` (the directions menu) instead of all of `Organizations` (forms, errors, focus areas…).
- **Wrap a part, not the page, when only some visitors need it.** The dictionary word page wraps only the super-user edit bar in `<ClientMessages namespaces={['AdminDefinitions']}>`, so the admin wording isn't sent to everyone.
- **Server Components are unaffected.** `getTranslations()` and server-rendered `useTranslations()` still read the full catalog on the server; nothing extra goes to the browser.

## Adding or changing a Client Component that translates

1. Use `useTranslations('Namespace')` with a **literal** namespace (never a variable).
2. Run `pnpm test`. `src/i18n/client-messages.test.ts` follows the imports from every route file (pages, layouts, not-found and error pages). Everything reached through a `'use client'` file runs in the browser, so each `useTranslations` namespace it finds must be covered by the shell or by a `<ClientMessages namespaces={[...]}>` in a server file the route imports. It names the file and namespace that's missing.
3. If it fails, add the namespace to that page's `<ClientMessages>`. Add to `SHELL_NAMESPACES` only for something on every page (header, footer, error pages), since the shell ships everywhere.

What happens if one is missed anyway: next-intl logs `MISSING_MESSAGE` and shows the key (`SignIn.email`) instead of the words. The test is there so that can't reach production.

The test reads source with regular expressions, not a compiler: keep `namespaces` a literal array written inline, and keep imports static (`import … from` or `import('…')`).

## Measuring

`curl -s -H 'RSC: 1' <url> | wc -c` gives the RSC payload, and `curl -s <url> | wc -c` the HTML. Add `--compressed` or `-H 'Accept-Encoding: br'` for what Vercel actually sends. Before and after numbers for this change are in pull request "fix: send each page only the translations it uses" and in decision #82.
