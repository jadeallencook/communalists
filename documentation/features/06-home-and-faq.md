# 06 · Home Page and FAQ

The landing page at `/`. It explains mutual aid and sends visitors to the two main actions.

## Sections (top to bottom)

1. **Hero** (`Shared/Header` with a `network.png` background): "Welcome To Communalists", the tagline "We give communities the tools they need to empower themselves through mutual aid", and two buttons: **Make A Request** (→ `/request-aid`) and **Become A Volunteer** (→ `/sign-up`).
2. **Building Stronger Communities**: the mission paragraph.
3. **From Surplus to Support**: the redistribution pitch (restaurants with surplus food, people with furniture they no longer need). This framing explains why the [donations](04-donations.md) feature exists.
4. **Frequently Asked Questions**: an accordion with 4 questions:
   - What is mutual aid?
   - How does it work? (sign up, join or create organizations, track tasks, fulfill requests)
   - Is it free to join? (yes)
   - How can I get involved?
5. **Events Today In San Jose**: the [events list](03-events-directory.md) for today, without filters.

## Notes

- All home page and FAQ copy is hard-coded English in `src/pages/HomePage.tsx` and `src/components/Home/FAQ/index.tsx`, so the language switcher doesn't affect it.
- The FAQ promises things the app doesn't do: users can't **create** organizations from the UI (`add-organization.ts` exists but nothing calls it), and there is no task tracking or resource management.
- The page `<title>` is "Communalists | Building Stronger Communities Together". There is no meta description or Open Graph image.
- The site footer (on every page) is translated and reads: "Developed by Volunteers · San Francisco Bay Area · Established 2022 · Open Source", linking to the GitHub repo.

## In the rebuild

This page is static and the best candidate for SSG. Move the copy into translations or content files, and make the FAQ match what the product actually does.

- **Title and preview (2026-11-27):** "Communalists: Tools for Mutual Aid Networks", a translated description, the banner photo as the share image, and `WebSite` / `Organization` structured data ([technical/seo.md](../technical/seo.md), [decision #64](../decisions/064-seo-titles-share-image-sitemap-and-structured-data.md)).
- **What is mutual aid? (2026-11-29, [#143](https://github.com/jadeallencook/communalists/issues/143)):** right under the banner, a heading, a short paragraph and three points (everyone gives and gets; run by the people in it; close to home), ending with **Read more about mutual aid** → `/dictionary/mutual-aid`. Static copy in `messages/*.json` (`Home.whatIs`), machine translated until fluent speakers check it. It answers "what is it?", so it doesn't repeat the banner subtitle ("why use this?", [#147](https://github.com/jadeallencook/communalists/issues/147)) or the focus areas ("what can I find?", [#144](https://github.com/jadeallencook/communalists/issues/144)). Its copy avoids "help", "charity" and "community" and speaks to the reader as an equal. Because this section explains mutual aid and links to it, "mutual aid" is no longer a marked word in the "Built for mutual aid" paragraph ([decision #77](../decisions/077-homepage-what-is-mutual-aid-section.md)).
