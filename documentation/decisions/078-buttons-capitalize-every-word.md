# 078 · Buttons: every word starts with a capital letter

**Date:** 2026-11-29
**Status:** Accepted
**Context:** Button labels were in sentence case ("Find organizations", "Create account"). The user asked for every word in every button to start with a capital letter.
**Decision:** The shared `Button` atom (`src/components/atoms/button.tsx`) adds Tailwind's `capitalize` (`text-transform: capitalize`), so every `Button`, and every link drawn with `buttonVariants` or `asChild`, shows "Find Organizations", "Create Account". The translations stay in sentence case: the same strings are used outside buttons (headings, `aria-label`s), and screen readers read the text, not the transform. It applies in every language. Chinese has no letter case, so nothing changes there; Spanish and Vietnamese get capitalized words too, which is less usual in those languages. Buttons that show a value (the city picker's "San Francisco, California") are already capitalized, so they look the same.
**Alternatives:** editing every button label in `messages/*.json` (four languages to keep in step, and the same strings are reused outside buttons); English only (`:lang(en)`; considered, but the request was every button).
**Consequences:** One class covers every current and future `Button`. Plain `<button>` elements that don't use the atom aren't affected. `capitalize` only raises the first letter of each word; it never lowers the others. Docs updated: [design-system](../technical/design-system.md).
