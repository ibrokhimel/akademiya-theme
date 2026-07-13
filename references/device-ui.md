# The signature: product UI in a dark device frame

This is move 6 — the highest-effort, highest-payoff part of the theme. Everything else is a
recolor; this is what makes a page read as akademiya.

**The idea:** don't screenshot the product and drop in a PNG. **Rebuild the product's UI in
HTML/CSS**, inside a dark laptop or phone frame, sitting on the light page. It's crisp at every
DPI, it's animatable, it weighs nothing, and it can *do* things on scroll.

The dual-audience story that makes this land: **laptop = the buyer's dashboard, phone = the
end-user's app.** Two frames, two audiences, one product.

## The technique: container queries + `cqw`

The screen element is a container-query root. Every dimension inside — font sizes, padding,
radii, gaps, icon sizes, shadow offsets — is expressed in `cqw` (1% of the container's width).

The fake UI then **scales perfectly at any frame size**. Shrink the laptop for mobile and the
sidebar, the type, and the spacing all shrink together, in proportion. With `px` you would be
writing a media query for every breakpoint and it would still look wrong.

```css
/* The frame */
.ak-mac { border-radius: 12px; padding: 10px 10px 0;
          background: linear-gradient(160deg,#2b2f38,#14161c);
          box-shadow: 0 34px 70px rgba(0,0,0,.42), 0 0 0 1px rgba(255,255,255,.04); }

/* The screen — REQUIRED: without container-type, cqw resolves against the
   wrong container and the whole UI comes out the wrong scale. */
.ak-mac .scr { position: relative; aspect-ratio: 16/10; border-radius: 7px;
               overflow: hidden; background: #05060a;
               container-type: size; }

/* Everything inside is cqw. Nothing is px. */
.scr aside      { width: 26cqw; padding: 2.4cqw 1.8cqw; background: #0d1017;
                  border-right: 1px solid rgba(255,255,255,.07); }
.scr aside .hd  { font-size: 1.5cqw; letter-spacing: .12em; color: #8a93a6; }
.scr aside .it  { font-size: 2cqw; padding: 1.5cqw 1.8cqw; border-radius: 1.2cqw;
                  color: #aeb6c6; }
.scr aside .ok  { width: 1.1cqw; height: 1.1cqw; border-radius: 50%; background: #34c77b; }
.scr main       { flex: 1; padding: 3cqw; display: flex; flex-direction: column; gap: 2.2cqw; }
```

Phone is the same, with `aspect-ratio: 9/19.5` and a 38px-radius frame. A phone screen at
`container-type: size` lets you build a genuinely convincing iOS chrome — status bar, signal
triangle via `clip-path`, battery via `background-clip: content-box`, home indicator — all in `cqw`.

## What to put on the screen

Rebuild **real features**, and make them *move*. The screens in akademiya animate: chat bubbles
arrive, progress bars grow, rows slide in, a notification drops. Entrance keyframes are cheap and
they're what sells it as a live product rather than a drawing.

Trigger them off the section's reveal (`.in`), not on page load — a below-fold screen that plays
its animation before the user scrolls to it has wasted it.

**Copy this whole pattern. All three parts are load-bearing.**

```css
/* 1. Hidden by default, gated behind `html.js` so a JS failure can't leave the
      screen permanently blank. Same gate theme.css uses — extend it, don't
      invent a second mechanism. */
.tf-card { opacity: 0; }
html:not(.js) .tf-card { opacity: 1; }

/* 2. Fire on the section's reveal. `backwards` fill, NOT `both`, NOT `forwards`. */
.in .tf-card {
  animation: akPanelIn .6s var(--spring) backwards;
  opacity: 1;                    /* ← 3. REQUIRED, and easy to miss */
}

@keyframes akPanelIn { from { opacity: 0; transform: translateY(1.8cqw) scale(.95); } }
@keyframes akRowIn   { from { opacity: 0; transform: translateX(-1.8cqw); } }
```

**Why part 3 exists:** with `backwards` fill, the animation stops applying its own values the
moment it ends — so the element falls back to the base rule, which is `opacity: 0`, and it
vanishes. The standalone `opacity: 1` is what holds it visible afterwards. Cards with the longest
`animation-delay` disappear first, so a quick glance at the page looks fine and you ship it broken.

**Why not just use `forwards`/`both`?** A forwards-fill also keeps pinning `transform` forever,
which silently overrides any later `:hover` lift on the same element. You trade an invisibility
bug for a dead-hover bug. Use `backwards` + explicit `opacity: 1`.

Stagger with `animation-delay` (inline `style="animation-delay:.12s"` per card is fine).

## When you *do* need a real screenshot

Sometimes the ask is explicitly "show the real app." Two rules:

**1. Never let an image model draw your UI.** Text-to-image will invent plausible-looking fake
interfaces with garbled text. It looks like a lie, and users notice.

**2. Generate the scene with a blank screen, then composite the real screenshot in.**

Prompt the image model for a photoreal scene where the device screen is *"COMPLETELY BLANK, a
solid soft-white glowing panel, NO interface, NO text, NO icons"*, shot near-frontal with *"all
four corners visible and unobstructed."* Also state the device orientation explicitly (a phone
will come out landscape otherwise), and put the camera on the **same side as the subject's gaze**
or you get people staring at the back of the device.

Then composite (Pillow + numpy):
1. Flood-fill the white panel from a seed pixel.
2. Take the 4 extreme corners of that region (min/max of `x+y` and `x−y`) as the screen quad.
3. `Image.transform(..., Image.PERSPECTIVE, ...)` the real screenshot into that quad.
4. Polygon-mask and paste.

**Gotcha that will bite you:** crop the screenshot to the device's **true** aspect (16:10 laptop,
9:19.5 phone), **not** to the quad's *apparent* (foreshortened) aspect. The perspective warp
already applies the foreshortening — cropping to the apparent aspect applies it twice and slices
content off the sides.

## Placing images on the page

**Seamless flood.** To make an image float on the page instead of reading as a pasted rectangle:
sample the image's flat background color and set the **section's** background to that exact hex.
The image's own flood then dissolves into the page and only the subject reads.

**Never `box-shadow` or `drop-shadow` an opaque JPEG.** There's no alpha, so the shadow just
traces the rectangle's edge and announces the seam. Bake the subject's shadow into the art.

## Mobile: the frame gets small, and `cqw` shrinks *everything* with it

That proportional scaling is the whole point — and it's also the one place it turns on you. A
laptop frame inside a 390px viewport is a ~350px screen, and a sidebar item at `2cqw` is **7px
text**. Unreadable. Expect this; it is not a sign you did it wrong.

The fix is not to abandon `cqw`. It's to **show less, larger**:

1. **Bleed the frame to the tile edge.** Negative-margin it out of the container padding — buy
   back every pixel of width. `margin-inline: -22px` against the standard `.ak-tile` padding.
2. **Drop columns, don't shrink them.** A 4-column board becomes 2 columns. Hide the rest
   (`display: none`) rather than squeezing all four. Losing content is fine; the mock is a
   portrait of the product, not the product.
3. **Raise the `cqw` ratios for what survives.** Fewer elements means each can be proportionally
   bigger. Roughly double them, then check.

4. **Loosen the frame's aspect ratio if the survivors get clipped.** The screen has
   `overflow: hidden`, so bigger content in a fixed 16/10 box gets cut off. Relax it (16/13 or so)
   for mobile only — a slightly tall "laptop" reads fine; clipped content doesn't.
5. **Kill the sidebar rather than shrinking it.** A 26cqw sidebar on a ~350px screen is ~90px
   wide — too narrow to read, too wide to ignore. `display: none` it and give the width to the
   content that matters.

```css
@media (max-width: 760px) {
  .device-wrap { margin-inline: -22px; }      /* bleed past .ak-tile's padding */
  .ak-mac .scr { aspect-ratio: 16/13; }       /* taller box so nothing clips */
  .tf-side { display: none; }                 /* gone, not squeezed */
  .tf-col:nth-child(n+3) { display: none; }   /* 4 columns → 2 */
  .tf-card { font-size: 3.4cqw; }             /* was ~2cqw — roughly double */
}
```

**Watch absolutely-positioned overlays.** A pinned toast/notification that clears the content on
desktop will land on top of it once you've dropped rows and changed the content height. It won't
push anything — it just silently covers a row. After any mobile row/column cull, check the overlay
still has clearance, or cut one more row to make room.

**Floor: no rendered text below ~11px.** Measure it in the headless run at a 390px viewport —
and measure it *correctly*, or you'll chase a phantom:

```js
// Only elements with their own text, that are actually VISIBLE. Without the
// visibility filter you'll pick up text inside the display:none sidebar and
// "measure" a 5px font that no user will ever see.
const sizes = [...document.querySelectorAll('.scr *')]
  .filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
  .filter(el => el.getBoundingClientRect().width > 0)   // excludes hidden ancestors
  .map(el => parseFloat(getComputedStyle(el).fontSize));
console.log(Math.min(...sizes));
```

If the minimum is under 11px, cut another column — don't just bump the `cqw` and re-crowd it.

Alternative, if the UI simply won't survive the shrink: **swap the laptop for the phone frame on
mobile.** A phone mock at 390px is near life-size and needs no compromises at all.

## Verify

Headless-render at desktop **and** 390px mobile, **and with `prefers-reduced-motion: reduce`
emulated** — otherwise every `.ak-rise` section is still `opacity: 0` and you screenshot a blank
page and think the theme failed.

Also: **screenshot after the animations have settled**, not on load. A card with a `.5s`
`animation-delay` will look fine mid-flight and be invisible one second later — that's exactly the
fill-mode bug above, and an early screenshot hides it. Wait ~2s, then capture.

Check: below-fold sections visible, dark tiles have light text, no text under 11px in the device
UI at 390px, hover lift works, and nothing is invisible with JS disabled.
