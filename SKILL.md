---
name: akademiya-theme
description: Use when applying the akademiya.ai look to any website, landing page, or app — asked to restyle/reskin/rebrand something "like akademiya", "in the akademiya theme", or to make a page feel premium in that Apple-tile, blur-rise, CSS-device-mockup style. Also use when re-huing that system to a different brand color.
---

# akademiya.ai Theme

## Overview

A light-first, Apple-derived product-marketing look: **one saturated accent, alternating full-bleed tiles, system type with negative tracking, a spring blur-rise reveal, and the product's own UI rebuilt in CSS inside a dark device frame.**

The theme is **hue-portable**. Every identity decision lives in a `:root` token block; swapping one accent hex re-brands the whole page. Applying it to a new site is: port the tokens → re-hue → restructure into tiles → wire the reveal → build the signature device mock.

**Core principle: the accent is scarce and the motion is expensive.** One hue on all chrome. Reveal choreography that costs a full second and blurs in. Anything cheaper reads as a template.

## When to Use

- Restyling a landing/marketing page in the akademiya look.
- Re-huing the system for a different brand.
- Building a *new* page that should feel like akademiya.

**When NOT to use the full system:**
- **Dense app UI** (dashboards, tables, modals, settings). Port the **token layer only** — surfaces, ink, radii, accent, hover physics. Do **not** port tiles, reveal-on-scroll, eased scroll, or ambient float. akademiya deliberately scopes Lenis and `.ak-rise` to the marketing route: inertia scroll fights tables and dropdowns, and reveal-on-scroll makes a data grid feel broken.
- Content/docs sites where reading speed beats theatre.

## The Seven Moves

Skip any one of these and it stops reading as akademiya.

| # | Move | The rule |
|---|------|----------|
| 1 | **One scarce accent** | A single saturated hue on ALL chrome (nav, buttons, links, focus). Feature areas may take a hue-per-family. **Never** framework-default indigo `#4F46E5` or teal `#0D9488` — the user calls these "AI slop" and rejects them on sight. |
| 2 | **Theme-independent light-first** | The page renders its own light look regardless of the app's dark mode. Scope everything under one root class; never inherit the app's theme tokens. |
| 3 | **Alternating full-bleed tiles** | Sections are edge-to-edge bands cycling light → parchment → dark. Dark tiles get an `.on-dark` variant for every text/accent token. |
| 4 | **System type, tight tracking** | Native system stack, `clamp()` sizes, **negative letter-spacing** (`-0.374px` body — the Apple SF trick), weights 600–750. No Google Fonts, no serif, no third font. |
| 5 | **Spring blur-rise reveal** | Elements enter with `translateY + scale + blur` on `cubic-bezier(.16,1,.3,1)` over ~1s. Containers stagger children. A plain opacity fade is the tell that you didn't do this. |
| 6 | **Signature: CSS product UI in a dark device frame** | The hero/showcase is the *real product* rebuilt in HTML/CSS inside a laptop or phone frame, sized in **container-query `cqw` units** so it scales at any frame size. Dark frames on a light page. **One frame is the requirement.** Use two (laptop = the buyer's dashboard, phone = the end-user's app) only when the product genuinely has two audiences and you're telling that story — otherwise it's scope creep. |
| 7 | **Ambient life** | Floating glass chips with scroll parallax, a radial accent glow behind the hero, hover physics (lift + growing colored shadow). |

## Applying It

1. **Audit.** Read the existing markup. Map its sections onto the tile rhythm. Note what the product actually *is* — move 6 needs real UI to rebuild.
2. **Drop in tokens.** Copy `references/theme.css` into the project. It carries tokens + tiles + type + buttons + reveal + glass chips + device frames. Put `.ak-root` on `<body>`.
3. **Re-hue.** Follow the recipe below. This is the only step that changes identity.
4. **Restructure into tiles.** Wrap each section in `.ak-tile ak-tile--light|--parch|--dark` + `.ak-in`. Add `.on-dark` to dark tiles.
5. **Wire the reveal.** Copy `references/reveal.js` (and its one-line `<head>` script). Add `.ak-rise` to each section. A grid whose children should stagger gets **both classes on the grid element itself**: `class="grid ak-rise ak-stagger"`. Never `ak-stagger` alone — see the gotcha table.
6. **Build the signature.** See `references/device-ui.md`. This is the highest-effort, highest-payoff step — it's what separates the theme from a color swap.
7. **Verify headlessly.** See Verification below. Non-negotiable.

### Tile cadence

Light is the default; the others are punctuation. Two rules:

- **Never repeat a tile type back-to-back** — adjacent tiles must differ, or the seam disappears and you've just made one long section.
- **Dark tiles are rationed: one, maybe two per page.** Dark is the emphasis; spend it on the single section that matters most (usually the product showcase, sometimes the final CTA). A page with four dark tiles has no emphasis at all.

A typical page: `light (hero) → parch (stats) → light (features) → dark (showcase) → parch (roles) → light (final CTA)`. The footer sits outside the rhythm — match it to the last tile or go dark.

### Re-hue recipe

Pick the brand hex, then derive the rest mechanically. All six values are the *same hue* at different lightness/alpha:

```css
--accent:         #632ac6;              /* saturated. Not a framework default. */
--accent-on-dark: #9e73e8;              /* same hue, lighter — for dark tiles */
--accent-hover:   #5022a0;              /* same hue, darker */
--accent-glow:  rgba(99,42,198,.12);    /* hero radial */
--accent-tint:  rgba(99,42,198,.10);    /* active pills, soft fills */
--accent-lift:  rgba(99,42,198,.24);    /* button shadow */
```

**The family hues (`--fam-1/2/3`) are not optional-by-default — they're either re-derived or removed.** They ship carrying akademiya's red/sky/emerald. Leaving them on a violet page means stray red chips floating in your hero. Either pick three hues that sit deliberately against your accent, or delete them and let every feature area use `--accent`. Do not leave them inherited.

Check `--accent-on-dark` against the dark tile and `--accent` against the light tile for contrast before moving on. A hue that reads beautifully on ivory can be invisible on `#1d1d1f`.

## Gotchas — every one of these was a real bug

These are the difference between a page that works and one that looks broken. They are not theoretical.

| Gotcha | Why |
|--------|-----|
| Settled reveal state must be `filter: none`, **not** `blur(0)` | A live `filter` (or lingering `will-change: filter`) makes the element a **backdrop root**, which silently kills `backdrop-filter` glass on every descendant. |
| Any entrance animation needs `backwards` fill **plus a standalone `opacity: 1`** | Two bugs, one rule. `forwards`/`both` keeps pinning `transform` after the animation ends, silently killing any later `:hover` lift ("the cards won't move on hover"). But `backwards` alone lets the element fall back to its `opacity: 0` base rule the instant it finishes — so it **animates in, then vanishes**, longest-delay elements first. You need both halves. This bites again every time you hand-roll a new animated element. |
| Never ship `opacity: 0` ungated — on **any** element you hide pending reveal, not just `.ak-rise` | If JS or the observer doesn't fire, it's **permanently invisible**. Gate the hidden state behind `html.js`, set by a one-line inline script in `<head>` (in `<head>`, so the gate lands before first paint), and add a timeout that force-reveals. Extend the existing gate selector; don't invent a second mechanism. |
| `.ak-stagger` **must sit on the same element as `.ak-rise`** | The observer only watches `.ak-rise`. A grid with `ak-stagger` alone is never observed, never gets `.in`, so `.ak-stagger.in > *` never matches — and its children sit at `opacity: 0` **forever**. Symptom: an entire section renders empty. Write `class="grid ak-rise ak-stagger"`. |
| Eased scroll (Lenis) needs `html.lenis { scroll-behavior: auto }` | Otherwise native smooth-behavior fights the JS scroll and anchor jumps double-ease. Also `html.lenis, html.lenis body { height: auto }`. |
| Gate eased scroll OFF under `prefers-reduced-motion` | Don't mount the wrapper at all; fall back to native scroll. |
| A scroll-linked ref (`useScroll({target})`) must be attached in **every** render branch | Attaching it only in the animated branch means the reduced-motion path never hydrates it → framer-motion throws and the page crashes. Reduced-motion paths are rarely exercised — this shipped broken for weeks. |
| Device UI in `cqw` requires `container-type: size` on the screen element | Without it `cqw` resolves against the wrong container and the fake UI is the wrong scale. |
| Don't `box-shadow`/`drop-shadow` an opaque JPEG | No alpha → the shadow just outlines the rectangle. Bake the subject's shadow into the art. |
| To float an image seamlessly, sample its flood color and set the **section** background to that exact hex | The image's own background then dissolves into the page and only the subject reads. Otherwise it's a pasted rectangle. |

## Verification

Headless-screenshot the result. **Render twice — once normally and once with `prefers-reduced-motion: reduce` emulated.**

Reduced-motion is not an accessibility afterthought here, it's the *only* way to screenshot below-fold content: without it every `.ak-rise` section is still `opacity: 0` and you will screenshot a blank page and think the theme failed. It also exercises the render branch that has historically crashed.

**Capture after the animations settle (~2s), not on load.** An element with a long `animation-delay` looks correct mid-flight and is invisible a second later — that's the fill-mode bug above, and an early screenshot hides it. Where it matters, read `opacity` back twice, a second apart.

Drive an installed browser (Playwright, or `puppeteer-core` pointed at installed Edge). Check:
- Below-fold sections are visible; no section renders empty.
- Dark tiles have light text; the accent is legible on both light and dark.
- Hover lift still works *after* the entrance animation has finished.
- At 390px: the device mock is legible (no rendered text under ~11px — measure it).
- With JS disabled: nothing is invisible.

## Common Mistakes

- **Inventing a new palette.** The look is the tokens. Port them, then re-hue one value.
- **Reaching for Google Fonts.** The tracking-tuned system stack *is* the typography. Adding Space Grotesk/Inter breaks it.
- **A plain fade reveal.** Without the blur + scale + spring it's a generic 2019 landing page.
- **Skipping move 6** because it's expensive. The CSS device mockup is the signature. A tokens-only pass is a recolor, not the theme.
- **Applying tiles + reveal + inertia scroll to a dashboard.** Token layer only. See "When NOT to use".
- **Using AI-generated imagery with invented product UI.** Generate the scene with a deliberately blank screen, then composite a real screenshot into it — see `references/device-ui.md`.

## Reference Files

- `references/theme.css` — the portable stylesheet: tokens, tiles, type, buttons, reveal, glass chips, device frames. Start here.
- `references/reveal.js` — IntersectionObserver reveal + parallax wiring, framework-agnostic, with the safety gates baked in.
- `references/device-ui.md` — the `cqw` container-query device-mockup technique, and the photoreal-scene + real-screenshot compositing pipeline.
