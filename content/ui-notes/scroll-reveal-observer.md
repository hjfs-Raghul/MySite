---
title: Scroll reveal without scroll events
summary: Cards fade and slide in as they enter the screen, using IntersectionObserver instead of a scroll listener, and only for cards that start below the fold.
tags:
  - javascript
  - css
  - performance
  - animation
order: 4
height: 340
usedOn: Section titles and cards across the site
published: true
html: |-
  <div class="scroller" id="scroller">
    <h2>Scroll down</h2>
    <ul class="list">
      <li class="card">First card</li>
      <li class="card">Second card</li>
      <li class="card">Third card</li>
      <li class="card">Fourth card</li>
      <li class="card">Fifth card</li>
      <li class="card">Sixth card</li>
    </ul>
  </div>
css: |-
  .scroller{height:100vh;overflow-y:auto;padding:0 20px}
  h2{font:700 24px Georgia,serif;margin:18px 0}
  .list{list-style:none;margin:0;padding:0;display:grid;gap:16px}
  .card{padding:34px 20px;border-radius:12px;background:#fff;border:1px solid #333A3226;
    font:600 18px Georgia,serif}

  /* Only cards that JavaScript marks get hidden, so nothing is hidden without JS. */
  .reveal{opacity:0;transform:translateY(24px);
    transition:opacity .6s ease,transform .6s ease}
  .reveal.in{opacity:1;transform:none}
  @media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}}
js: |-
  const root = document.getElementById('scroller');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);          // reveal once, then stop watching
      });
    }, { root, rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('.card').forEach((el) => {
      // Cards already on screen stay visible: no flash, no layout shift.
      if (el.getBoundingClientRect().top > root.clientHeight) {
        el.classList.add('reveal');
        io.observe(el);
      }
    });
  }
---
Listening to every `scroll` event to check where elements are is wasteful. `IntersectionObserver` lets the browser tell you when an element enters the view, and it handles the maths off the main thread.

Two details make this production-friendly. First, only elements that start below the fold get the hidden `.reveal` state, so the first screen never flashes or jumps. Second, each element is unobserved after it appears, so the observer's work shrinks as the page is read.

The `rootMargin` of `-8%` waits until a card is slightly inside the screen before animating, which looks more natural than triggering at the very edge. In your own page, remove `root` so it watches the browser window.
