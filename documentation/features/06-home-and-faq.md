# 06 · Home Page and FAQ

The landing page at `/`. It says what Communalists is, helps visitors find groups near them, and asks them to join. The page is static: only the banner's buttons and the closing band depend on the session, and they stream in behind `<Suspense>`.

## Sections (top to bottom)

1. **Banner** (`HeroBanner`, a photo of a community meal): "This is what community looks like", a subtitle with marked dictionary words, and two buttons: **Browse organizations** (the visitor's starting city on `/find/organizations`) and **Create account**, or **Go to your dashboard** when signed in.
2. **What is mutual aid?** (`ExplainerSection`, [decision #77](../decisions/077-homepage-what-is-mutual-aid-section.md)): see the note below.
3. **What groups work on** (`FocusAreaGuide`, 2026-11-28, [decision #77](../decisions/077-homepage-focus-area-section-with-descriptions.md)): each focus area's label, one sentence on what a visitor might find, and a **Find … organizations** link to `/find/organizations?focusAreas=…`. The 8 most common show first (`FOCUS_AREAS_BY_USE`, the same order as `/find`), then **Show all 19** reveals the rest in place and moves focus to the first new card. Other is left out. Each area has a lucide icon except Faith (no symbol fits every faith). The links carry no city, since `/find/organizations` redirects to the visitor's starting city with the filter kept, so the section needs no reads. No "12 near you" counts: they'd add reads, and a 0 can put people off.
4. **Built for mutual aid** (`FeatureGrid`): what the platform is, the languages it's in, and four tool cards (Organizations, Requests, Library, Calendars and documents), with a note that it's in early development.
5. **Ready to organize?** (`CallToAction`): Create account. Signed-out visitors only.

Planned (issues #143, #147, #148): a reworded subtitle, and a search with focus area pills in the banner. The pills and this section should agree on order and wording.

## Notes

- **Title and preview (2026-11-27):** "Communalists: Tools for Mutual Aid Networks", a translated description, the banner photo as the share image, and `WebSite` / `Organization` structured data ([technical/seo.md](../technical/seo.md), [decision #64](../decisions/064-seo-titles-share-image-sitemap-and-structured-data.md)).
- **What is mutual aid? (2026-11-29, [#143](https://github.com/jadeallencook/communalists/issues/143)):** right under the banner, a heading, a short paragraph and three points (everyone gives and gets; run by the people in it; close to home), ending with **Read more about mutual aid** → `/dictionary/mutual-aid`. Static copy in `messages/*.json` (`Home.whatIs`), machine translated until fluent speakers check it. It answers "what is it?", so it doesn't repeat the banner subtitle ("why use this?", [#147](https://github.com/jadeallencook/communalists/issues/147)) or the focus areas ("what can I find?", [#144](https://github.com/jadeallencook/communalists/issues/144)). Its copy avoids "help", "charity" and "community" and speaks to the reader as an equal. Because this section explains mutual aid and links to it, "mutual aid" is no longer a marked word in the "Built for mutual aid" paragraph ([decision #77](../decisions/077-homepage-what-is-mutual-aid-section.md)).
- **Focus area descriptions** live in `Organizations.focusAreaDescriptions.*`, next to the labels, so `/find` and the organization forms can reuse them ([features/16](16-organizations.md#focus-areas)). They avoid "help", "charity" and "community" (#147), and say what visitors **might** find. Spanish, Vietnamese and Chinese are machine-translated for now.
- **Accessibility:** the section has its own heading and a `<ul>`, so screen readers announce how many areas show. Each link's visible text says where it goes ("Find Clothing organizations"), the Show all button has `aria-expanded`, and cards wrap long translations (see the `FocusAreaGuide` stories in Vietnamese and Spanish).

## Prototype

The prototype's hero said "Welcome To Communalists" with **Make A Request** and **Become A Volunteer**, followed by a mission paragraph, a "From Surplus to Support" pitch for [donations](04-donations.md), a 4-question FAQ accordion (What is mutual aid? How does it work? Is it free? How can I get involved?) and today's [events](03-events-directory.md) in San Jose. All of it was hard-coded English, so the language switcher didn't change it, and the FAQ promised things the app didn't do (creating organizations, task tracking). Lesson kept: every word goes in `messages/*.json`, and the page only describes what the product does today. There's no FAQ yet.
