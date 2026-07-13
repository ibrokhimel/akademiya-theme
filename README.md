# akademiya-theme

A [Claude Code](https://claude.com/claude-code) skill that applies the **akademiya.ai** design
system to any website or app — and re-hues it to any brand color.

It's a light-first, Apple-derived product-marketing look: one scarce saturated accent, alternating
full-bleed tiles, system type with negative tracking, a spring blur-rise reveal, and — the actual
signature — **the product's own UI rebuilt in CSS inside a dark device frame**, sized in
container-query `cqw` units so it scales at any size.

The system is hue-portable. Swapping one `--accent` hex rebrands the whole page.

## Install

Clone into your Claude Code skills directory:

```bash
# personal (all projects)
git clone https://github.com/ibrokhimel/akademiya-theme.git ~/.claude/skills/akademiya-theme

# or per-project
git clone https://github.com/ibrokhimel/akademiya-theme.git .claude/skills/akademiya-theme
```

Then just ask Claude to restyle something "in the akademiya theme", or invoke `/akademiya-theme`.

## What's in it

| File | What it is |
|------|------------|
| `SKILL.md` | The seven moves, the tile cadence, the re-hue recipe, and the gotcha table. |
| `references/theme.css` | Portable stylesheet — tokens, tiles, type, buttons, reveal, glass chips, device frames. Drop it in and re-hue. |
| `references/reveal.js` | IntersectionObserver reveal + scroll parallax, framework-agnostic, with the safety gates baked in. |
| `references/device-ui.md` | The `cqw` device-mockup technique, the mobile survival recipe, and the photoreal-scene + real-screenshot compositing pipeline. |

## Why the gotchas matter

Most of the value here isn't the colors — it's the handful of non-obvious CSS/motion traps that
cost real debugging to find, and that are invisible in a finished stylesheet:

- A settled `filter: blur(0)` makes an element a **backdrop root** and silently kills
  `backdrop-filter` glass on every descendant. It must be `filter: none`.
- Entrance animations need `backwards` fill **plus** a standalone `opacity: 1`. `forwards`/`both`
  pins `transform` and kills later `:hover` lifts; `backwards` alone lets the element animate in
  and then *vanish*.
- Any `opacity: 0` held pending a reveal must be gated behind `html.js` — or a JS hiccup leaves
  everything below the fold permanently invisible.
- `cqw` units need `container-type: size` on the screen element, or the fake UI comes out the
  wrong scale.

Each one shipped as a real bug at least once.

## Provenance

Extracted from the production akademiya.ai landing page and test-driven against a baseline: an
agent restyling a page *without* the skill invented its own palette, pulled three Google fonts,
shipped a plain fade, and hit the invisible-below-fold bug. The skill was then verified on two
unrelated products (project management, invoicing) in two unrelated hues to confirm it transfers
beyond the original domain.
