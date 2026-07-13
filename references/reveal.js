/* ===========================================================================
   akademiya.ai theme — reveal + parallax wiring (framework-agnostic)
   ---------------------------------------------------------------------------
   TWO scripts. Both are required.

   1) In <head>, inline, one line — this arms the reveal before first paint:

        <script>document.documentElement.classList.add('js')</script>

      theme.css hides .ak-rise only under `html.js`. If that line never runs
      (script error, CSP, no-JS), the page renders fully visible instead of
      leaving everything below the fold permanently at opacity:0. It must be
      in <head>: at the end of <body> the content would flash visible and
      then hide.

   2) This file, at the end of <body> (or ported into your framework).

   The safety gates here are not optional — every one corresponds to a bug
   that actually shipped.
   =========================================================================== */

(function () {
  var root = document.querySelector('.ak-root');   /* put .ak-root on <body> */
  if (!root) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reduced motion: show everything immediately, wire nothing. */
  if (reduce) {
    revealAll();
    return;
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll.
     --------------------------------------------------------------------- */
  var els = Array.prototype.slice.call(root.querySelectorAll('.ak-rise:not(.in)'));

  if (!('IntersectionObserver' in window)) {
    revealAll();                       // GATE 2 — no IO support => just show it
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);        // one-shot; don't re-animate on scroll-back
      });
    }, {
      // Fire a little BEFORE the element reaches the viewport, so the ~1s
      // spring has time to settle by the time the user is looking at it.
      rootMargin: '0px 0px -12% 0px',
      threshold: 0.12
    });
    els.forEach(function (el) { io.observe(el); });

    /* GATE 3 — safety net. If the observer never fires for something (layout
       shift, display:none at observe-time, a browser quirk), force it visible
       rather than leaving a blank section on the page forever. */
    setTimeout(revealAll, 2500);
  }

  function revealAll() {
    root.querySelectorAll('.ak-rise:not(.in)').forEach(function (el) {
      el.classList.add('in');
    });
  }

  /* ---------------------------------------------------------------------
     Hero chip parallax — chips drift up at different rates as you scroll.
     Different rates is the whole point; equal rates read as a static image
     that happens to move.
     --------------------------------------------------------------------- */
  var chips = root.querySelectorAll('.ak-chip');
  if (chips.length) {
    var RATES = [-70, -130, -40];      // px of travel over the first 700px of scroll
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var p = Math.min(window.scrollY / 700, 1);
        chips.forEach(function (chip, i) {
          chip.style.transform = 'translateY(' + (RATES[i % RATES.length] * p) + 'px)';
        });
        ticking = false;
      });
    }, { passive: true });
  }
})();

/* ===========================================================================
   REACT / framer-motion notes
   ---------------------------------------------------------------------------
   Chip parallax:
     const { scrollY } = useScroll();
     const y1 = useTransform(scrollY, [0, 700], [0, -70]);
     const y2 = useTransform(scrollY, [0, 700], [0, -130]);
     const y3 = useTransform(scrollY, [0, 700], [0, -40]);
     <motion.span className="ak-chip ak-chip--1" style={{ y: reduce ? 0 : y1 }} />

   GOTCHA — scroll-linked refs and the reduced-motion branch:
     If you write `useScroll({ target: ref })` but only attach `ref` inside the
     animated branch, the reduced-motion branch never hydrates the target and
     framer-motion THROWS ("Target ref is defined but not hydrated"), crashing
     the whole page. Attach the ref in EVERY branch, including the static one.
     This shipped broken and went unnoticed because nobody browsed with
     reduced-motion on. Always render the reduced-motion path when you verify.

   Eased scroll (Lenis) — landing routes only:
     import { ReactLenis } from 'lenis/react';
     if (reduce) return page;                    // gate OFF; native scroll
     return <ReactLenis root options={{ lerp: 0.1 }}>{page}</ReactLenis>;

     CSS it needs (Lenis puts `.lenis` on <html>):
       html.lenis { scroll-behavior: auto; }     // else native smooth fights it
       html.lenis, html.lenis body { height: auto; }

     Anchor nav must route through lenis.scrollTo(el, { duration: 1.1 }),
     with scrollIntoView as a fallback.

     Do NOT mount this app-wide. Inertia scroll fights tables, dropdowns and
     modals. Mount it inside the marketing route so it auto-destroys on leave.
   =========================================================================== */
