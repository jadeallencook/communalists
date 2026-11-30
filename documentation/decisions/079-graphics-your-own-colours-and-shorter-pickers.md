# 079 · Graphics: your own colours (checked for contrast), and shorter pickers

**Date:** 2026-11-29
**Status:** Accepted
**Context:** The graphics tool ([#75](075-graphics-tool-templates-drawn-in-the-browser.md), [#76](076-graphics-steps-and-layout-specs.md)) offered only fixed colour sets. That was on purpose: "people pick a set, never single colours", so every graphic passes contrast. The user asked for custom colours, so groups can match their own branding. They also said the Look step showed too many choices (5 sizes, 7 layouts, 12 colour sets) and asked for a few, with a way to see more.
**Decision:**

- **Your own colours** is one more choice in the colour picker. People pick a background, a text colour and an accent with colour inputs. It starts from the set showing when they open it. Text on accent bands isn't asked for: it's the background or text colour if either reads on the accent, otherwise black or white (one of them always passes).
- **Contrast is still checked, and saving waits for a fix.** Layouts only put words on three pairs: text and background, accent and background, and band text on the accent (a test now fails if a layout uses any other pair). If text or accent falls under 4.5:1 on the background, a plain-words warning names the colour, with a **Fix** button. Fix moves the colour to the closest readable shade, same hue, lighter or darker, and focus goes back to that colour's input. Until the colours are fixed, Save and Share stay dimmed, and the step's footer and the preview say why.
- **Shorter pickers.** Sizes show the three social sizes, with Letter and A4 behind **Show more sizes**. Layouts and colours show the template's suggestions, with the rest behind **Show more layouts / colors**. "Your own colors" always shows. A choice from further down stays showing when the list is folded. Each toggle is a button with `aria-expanded`.

**Alternatives:**

- **Warn but let people save** a hard-to-read graphic. Rejected: accessibility is the top priority, and a flyer people can't read fails everyone who sees it, not just the maker.
- **Pick one brand colour and work out the rest.** Always readable and simplest, but too little control. The user chose check-and-fix.
- **Free colours with no check.** Rejected for the same reason as the first.
- For the pickers: a `<details>` for "more". Rejected because it would split one radio group across a disclosure. A plain button that shows more radios keeps one group.

**Consequences:** Nothing is saved, so custom colours last only while the page is open, like everything else in the tool. Built-in sets still have to pass the same test to be added. New layouts must stick to the three checked pairs (`.claude/skills/add-graphic-layout`). Docs updated: [features/23-graphics.md](../features/23-graphics.md).
