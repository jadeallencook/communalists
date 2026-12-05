# 077 · Homepage: a "What is mutual aid?" section under the banner

**Date:** 2026-11-29
**Status:** Accepted
**Context:** The banner subtitle has a sentence or two, not enough for someone who has never heard of mutual aid ([#143](https://github.com/jadeallencook/communalists/issues/143)). Visitors should understand what they're joining before they search or sign up.
**Decision:** A section right after the banner: an `<h2>` "What is mutual aid?", one plain paragraph, three points as a list (everyone gives and gets; run by the people in it; close to home) and a **Read more about mutual aid** link to `/dictionary/mutual-aid`. The dictionary had already shipped ([features/19](../features/19-dictionary.md)), so the link went in now, at its real address (the issue predates the dictionary and said `/define/mutual-aid`). The copy is static in `messages/*.json` and follows the subtitle's word choices: no "help", "charity" or "community". It's a generic presentational `ExplainerSection` organism, so other pages can explain an idea the same way. "Mutual aid" is no longer a marked word in the "Built for mutual aid" paragraph below, since marks go on a word's first use and this section now explains it.
**Alternatives:**

- **A FAQ entry** (as in the prototype): hidden behind a click, and the prototype's FAQ drifted from what the product does.
- **Marking "mutual aid" in the banner** with a tooltip only: the short definition is one sentence, still not enough for a newcomer.
- **Waiting for the full homepage order** (#148 search banner, #144 focus areas): this section stands on its own and fits that order when they land.

**Consequences:** Homepage order is banner, this section, "Built for mutual aid" with the tool cards, join band. #144's focus areas go between this section and the tool cards. Translations are machine made and need a fluent check. `definitionPath()` was added to `src/lib/paths.ts`; older dictionary links are still spelled by hand. Docs updated: [features/06](../features/06-home-and-faq.md).
