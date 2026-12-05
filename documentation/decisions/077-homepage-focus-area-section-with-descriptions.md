# 077 · Homepage section explaining each focus area

**Date:** 2026-11-28
**Status:** Accepted
**Context:** Focus area labels are short on purpose ("Clothing", "Lending", "General") so filters and cards scan quickly, but a new visitor can't tell what each one covers, and may never search for something they don't know is there. Issue #144.
**Decision:**

- **A homepage section, "What groups work on"**, right below the banner for now (once #143 "What is mutual aid?" lands, it goes after that and before the tool cards). Each focus area shows its label, one sentence on what a visitor **might** find (each group decides what it does), and a link to `/find/organizations` filtered by it.
- **The 8 most common first**, in `FOCUS_AREAS_BY_USE` order, then **Show all 19** reveals the rest in place and moves focus to the first new one. **Other** is left out (`UNDESCRIBED_FOCUS_AREAS`).
- **Descriptions are stored by key** in `Organizations.focusAreaDescriptions.*`, next to the labels, so `/find` and the create and edit forms can reuse them later. Like labels, they can be reworded any time. The type system and a test make sure every described area has a sentence in all four languages.
- **Links carry no city** (`/find/organizations?focusAreas=clothing`). `/find/organizations` already redirects to the visitor's starting city with the filters kept (decision #52), so the section needs no session or profile read and the homepage stays static.
- **No counts** ("12 near you"): they'd add reads to a static page, and a 0 can put people off where there are few groups.
- **Icons** (lucide), one per area, except **Faith**: any symbol would pick one religion. Stories show the section with and without icons, so they can be dropped if they don't look right.
- A `browse-focus-area` analytics event (`area`) on each link.

**Alternatives:**

- **Linking to the visitor's starting city directly** (`/find/organizations/us/ca/oakland?focusAreas=…`), as the issue first described: the same destination, but it would make the section depend on the session and a profile read. The redirect gets there in one extra hop.
- **Descriptions as tooltips on the filter chips:** hidden behind hover or focus, and no help to someone who hasn't reached `/find` yet. Later, alongside this.
- **Making each card one big link:** its accessible name would be the whole description. A separate link named "Find Clothing organizations" says where it goes.

**Consequences:** Copy is machine-translated for now and should be checked by fluent speakers. A follow-up uses the descriptions on `/find` and in the organization forms. Docs updated: [features/06](../features/06-home-and-faq.md), [features/16](../features/16-organizations.md#focus-areas), [technical/analytics.md](../technical/analytics.md).
