# 082 · Send each page only the translations it uses; keep GPTBot and crawlers off forms

**Date:** 2026-12-04
**Status:** Accepted
**Context:** Vercel transfer was high. Production pages were about 270 KB of HTML (35 KB brotli) and 210 KB of RSC payload, and most of it was the whole translation catalog, sent twice on every page because the root `NextIntlClientProvider` had no `messages` prop. In Vercel Observability, GPTBot made about 40,000 of 45,000 CDN requests in 12 hours. Crawlers also spent many requests on sign-in, sign-up and claim pages in all four languages; those pages render part of their content on request (the session in the header, `?next=`), so each visit runs a function. The user approved the fix on 2026-12-04 and had already added a Vercel Firewall rule denying GPTBot.
**Decision:**

- The root layout sends only the shell's translations. Each page names what its Client Components use in `<ClientMessages namespaces={[...]}>`, which picks those from the catalog (next-intl's documented "pick" pattern). A test follows every route's imports and fails when a Client Component's namespace isn't sent. See [technical/client-messages.md](../technical/client-messages.md).
- `robots.txt` disallows `GPTBot` everywhere. OAI-SearchBot, ChatGPT-User, Googlebot and Bingbot stay allowed, so the site still shows up in search and ChatGPT search.
- `robots.txt` also disallows forms and signed-in pages for every crawler: sign-in, sign-up, forgot password, notifications, new organization, and an organization's claim, edit and members pages (on top of account, admin, dashboard and auth). Sign-in and sign-up become `noindex` like the others, and `/sign-up` leaves the sitemap.

**Alternatives:**

- **`messages={null}` and pass translated strings as props** from Server Components: the least sent, but a large refactor of about 40 components and their stories.
- **One list of every namespace any Client Component uses, in the layout**: simple, but saves little, since that list is most of the catalog (admin, graphics, forms).
- **Block more AI-training crawlers (Amazonbot, ClaudeBot, CCBot…):** left as a question for the user; only GPTBot was named and confirmed.

**Consequences:** HTML and RSC per page fell by roughly two thirds (numbers in the pull request). Adding `useTranslations` to a Client Component now means naming its namespace in the page's `<ClientMessages>`; the test says where. A page disallowed in robots.txt can't show its `noindex` to a crawler, so a sign-in URL that was already indexed may linger as a bare link until search engines drop it. Docs updated: [technical/client-messages.md](../technical/client-messages.md) (new), [technical/seo.md](../technical/seo.md), [technical/architecture.md](../technical/architecture.md), `AGENTS.md`.
