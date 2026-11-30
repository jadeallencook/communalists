# Design System

shadcn/ui on Tailwind CSS 4, with the **monochrome** look from the 2025 attempt: black and white primaries, neutral greys, a crimson for destructive actions, light and dark modes, and the star logo. The prototype's red, Bootstrap-based system is in [prototype/design-system.md](prototype/design-system.md).

## Setup

| Setting       | Value                                                         |
| ------------- | ------------------------------------------------------------- |
| shadcn style  | `radix-nova` (Nova preset: Lucide icons, Geist font)          |
| Primitives    | Radix UI (`radix-ui` package)                                 |
| Base color    | `neutral`                                                     |
| Tokens        | CSS variables in `src/app/globals.css`, in OKLCH              |
| Dark mode     | `.dark` class via `next-themes` (light / dark / system)       |
| Icons         | `lucide-react`                                                |
| Class merging | `cn` package (shadcn's replacement for clsx + tailwind-merge) |
| Config        | `components.json`                                             |

Add components with `pnpm dlx shadcn@latest add <name>`. They're copied into `src/components/atoms/` (`components.json` → `aliases.ui`) and are ours to edit. Every one needs a story under `Components/Atoms`. Installed so far: button, card, command, dialog, dropdown-menu, field, input, input-group, label, popover, separator, sheet, textarea. When `shadcn add` asks to overwrite an existing atom (a dependency like `button`), overwriting is safe only if we haven't edited that file. Check `git diff` afterwards. **Edited so far:** `button` (text wraps: `min-h-*` instead of `h-*`, no `whitespace-nowrap`, `max-w-full`; see `accessibility.md`; and `capitalize`, so every button's words start with a capital letter, 2026-11-29, [decision #78](../decisions/078-buttons-capitalize-every-word.md)), so don't let `shadcn add` overwrite it (pipe `yes n |` into it to decline). `sheet` is edited too: a translatable `closeLabel` and no slide or fade with reduced motion.

## Tokens that differ from shadcn's defaults

| Token             | Value                                           | Why                                                                                                               |
| ----------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `--destructive`   | `oklch(0.475 0.171 19.96)` (light)              | The 2025 brand crimson `#a71d31`                                                                                  |
| `--font-sans`     | Geist, then CJK system fonts                    | Geist covers Latin and **Vietnamese**; Chinese falls back to PingFang SC / Noto Sans SC / Microsoft YaHei         |
| `--control` (new) | `oklch(0.58 0 0)` light, `oklch(0.62 0 0)` dark | Edges of interactive controls (`border-control`), ≥ 3:1 for WCAG 1.4.11. shadcn's `--input`/`--border` are ~1.3:1 |
| `--ring`          | `oklch(0.45 0 0)` light, `oklch(0.8 0 0)` dark  | A solid focus ring ≥ 3:1 (atoms use `ring-ring`, not `ring-ring/50`)                                              |

Everything else is shadcn's neutral palette, which already matches the 2025 monochrome direction. The outline button variant uses `border-control`, so outline buttons read as buttons without relying on colour ([accessibility](accessibility.md)).

## Typography and languages

- **Geist** is loaded with the `latin`, `latin-ext` and `vietnamese` subsets. The prototype's Albert Sans has **no Vietnamese subset**, so Vietnamese diacritics fell back to another font mid-word. Check any new font for Vietnamese support.
- Chinese uses system fonts. A webfont for CJK is several MB, so don't add one without measuring.
- `<html lang>` follows the locale, so browsers pick the right CJK glyph variants.

## Loading states

Anything that waits on the server (a whole signed-in page, or just the header's account links and the homepage banner's buttons, which wait on the session) shows a `Skeleton` (`atoms/skeleton.tsx`) shaped and sized like what's coming, never an empty gap or "Loading…" text. The skeleton is part of the static shell, so it paints at once, and matching the size keeps the layout from jumping when the real content arrives. On a photo, tint it (`bg-white/25`) instead of the default `bg-muted`. Each placeholder has a `Loading` story next to the component.

## Storybook

`pnpm storybook` shows every `*.stories.tsx`, grouped as Documentation · Components (Atoms, Molecules, Organisms) · Pages · Hooks (see `AGENTS.md` → "Components and Storybook"). Full-width stories set `layout: 'fullscreen'`, and the preview then drops its padding. The toolbar switches **Locale** (all four) and **Theme** (light/dark). The a11y addon reports accessibility violations in its panel. Tailwind reaches Storybook through `@tailwindcss/vite` (see `tooling-and-ci.md`). Geist is loaded in `.storybook/preview.tsx` because the app loads it in its layout, which Storybook doesn't render. Its CSS variables go on `<html>`, not on a story wrapper, because Radix portals dropdowns, dialogs and tooltips to `<body>`; on a wrapper they render in serif. Storybook's `next/font` shim injects it at runtime from Google Fonts. Async Server Components (header, footer) aren't rendered in Storybook; their client-side controls are.

## Documentation in Storybook

Everything in `documentation/` plus `AGENTS.md` also appears in Storybook under **Documentation** (Overview is the landing page), so it's browsable at storybook.communalists.com. The `.md` files stay the only source:

- `.storybook/docs/generate.ts` runs when Storybook starts or builds (called from `.storybook/main.ts`). It writes one MDX page per doc into `.storybook/docs/generated/` (gitignored) and a `doc-map.json` of file → Storybook id.
- Each page imports its Markdown with `?raw`, so **editing a doc updates Storybook live**. Adding, renaming or deleting a doc needs a Storybook restart.
- `.storybook/docs/DocPage.tsx` renders it with the docs addon's `Markdown` block and rewrites links: links to other docs open their Storybook page, and links to anything else in the repo (e.g. `data/*.json`) open on GitHub.
- Page titles come from each file's `# heading`. Storybook treats `/` in a title as nesting, so the generator turns it into `&`.

- **Dev-only console error: "Encountered a script tag while rendering React component."** `next-themes` 0.4.6 (latest, last published 2025-03) renders an inline `<script>` that React 19 warns about on client render. It's harmless: the script runs from the server HTML, so the theme still applies with no flash. Revisit if next-themes ships a fix, or replace it with a small in-house theme script.

## Open questions

- A refreshed logo / wordmark (currently the 2025 star favicon and a text wordmark).
- Whether to keep Geist for headings, or bring back a display font (it must support Vietnamese).
