# 081 · The site's link preview: a share card in each language

**Date:** 2026-12-02
**Status:** Accepted
**Context:** The user asked for a link preview like the one made for Fedbook: a designed image with the headline, not just a photo. Every page that has no card of its own (the home page, the directory, the dictionary, sign-up) used `src/assets/share-image.jpg`, the homepage photo with no words.
**Decision:** A generated card at `/api/share-cards/site/{locale}`, drawn with `next/og` like the profile, organization and graphics cards ([#72](072-share-cards-for-profiles-and-organizations-bundled-fonts.md)): "Communalists", the homepage headline and subtitle (`Home.banner.title` and `subtitle`, with any marked-word tags removed) in the page's language, `communalists.com`, and the homepage photo on the right, in the dark-theme colours. `shareImages(locale)` in `page-metadata.ts` points every page at it, with alt text made of the headline and the photo's own alt text. If drawing fails, the route sends the photo alone (`fallbackCard`). The photo ships with the share-card routes through `outputFileTracingIncludes`.
**Alternatives:**

- **One static image made from HTML, as Fedbook does:** rejected. It would show English to Spanish, Vietnamese and Chinese visitors, and we'd have to re-render it by hand whenever the homepage words change.
- **Four static images, one per language:** rejected. Same text kept in two places, and the card route already exists.
- **Keep the photo alone:** what the user wanted to move away from.

**Consequences:** previews of the home page and every page without its own card now show words in the page's language. Apps cache previews, so shares made before the change keep the photo. Docs updated: [technical/seo.md](../technical/seo.md).
