# Brand guide: "Receipt"

Chosen 26 Nov 2026 from four directions (https://claude.ai/artifact/2PfGYJ5Q3EcUeRaDU93kjV).
Utilitarian and tactile, like POS terminals and printed receipts. Graphic, black and white, with one warm accent.

The tokens live at the top of `src/css/style.css`. Use the tokens in code, never raw hex values.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#141414` | Page background |
| `--ink` | `#141414` | `#F0F0EC` | Main text, icons, borders that need weight |
| `--muted` | `#5F5F5F` | `#A3A39E` | Secondary text, captions |
| `--line` | `#E6E6E3` | `#2A2A28` | Hairlines, dividers, quiet borders |
| `--accent` | `#F2A900` | `#FFC233` | Marigold. Fills, highlights, the loader caret, status dots |
| `--on-accent` | `#141414` | `#141414` | Text or icons sitting on marigold |
| `--tint` | `#FFF3D1` | `#3A2F12` | Soft marigold background for tags and highlights |
| `--term-bg` | `#0A0A0A` | `#0A0A0A` | Loader / terminal surfaces (terminal black, darker than `--ink` so the reveal to white is as strong as possible) |
| `--term-ink` | `#D6D6D2` | `#D6D6D2` | Terminal text |
| `--term-dim` | `#8A8A85` | `#8A8A85` | Terminal prompt `>` and percentages |

### Rules
- **Marigold is a fill, not a text colour on white.** On white it scores about 2:1, which fails for text. Put black (`--on-accent`) text on marigold instead (about 9:1). In dark mode, marigold text on `--bg` is fine (about 11:1).
- One accent only. No second brand colour; use black, white and greys for everything else.
- Status colours (success, error) are separate from the accent and get added only when a component needs them.

## Type

| Role | Typeface | Weights | Token |
|---|---|---|---|
| Headings | Funnel Display | 800 (display), 600–700 (smaller headings) | `--font-display` |
| Body and UI | Schibsted Grotesk | 400, 500, 600 | `--font-body` |
| Mono | Martian Mono | 400, 500 | `--font-mono` |

- Mono is for the loader, labels, metadata, numbers and anything "printed". Not for paragraphs. Martian Mono runs wide: it has a width axis (75–112.5%), and the loader uses 75% on every screen, so it looks the same on phones and desktop and long lines fit on 320px phones.
- Headings: tight tracking (about -0.035em), line height around 1.
- All three are free on Google Fonts (SIL Open Font License). They load from Google Fonts for now; self-host them from `src/fonts/` before launch (`vercel.json` already caches `/fonts/`).
- Type scale: to be set when the first page sections are designed.

### Why not Bricolage Grotesque or JetBrains Mono
jaykay.design uses exactly that pair, with the same title and Moniepoint/fintech work. Avoid both so the sites don't read alike (see CLAUDE.md). Changed on 26 Nov 2026; the loader originally used JetBrains Mono.
