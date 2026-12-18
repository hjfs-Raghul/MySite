---
title: Scroll-snap carousel
summary: A carousel with no library: CSS scroll-snap does the sliding, and a few lines of JavaScript add buttons, dots and a gentle autoplay.
tags:
  - css
  - javascript
  - carousel
  - accessibility
order: 1
height: 340
usedOn: A reusable pattern for card rows
published: true
html: |-
  <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Featured cards">
    <div class="track" tabindex="0">
      <article class="slide" style="--c:#667363"><h3>Plan</h3><p>Sketch the idea first.</p></article>
      <article class="slide" style="--c:#8a6f4d"><h3>Build</h3><p>Small steps, tested often.</p></article>
      <article class="slide" style="--c:#4c5a49"><h3>Ship</h3><p>Release, then listen.</p></article>
      <article class="slide" style="--c:#7a5c61"><h3>Learn</h3><p>Write down what changed.</p></article>
    </div>
    <button class="nav prev" aria-label="Previous card">&lsaquo;</button>
    <button class="nav next" aria-label="Next card">&rsaquo;</button>
    <div class="dots" aria-hidden="true"></div>
  </div>
css: |-
  .carousel{position:relative;padding:20px 0 8px}
  .track{display:flex;gap:16px;overflow-x:auto;padding:8px 14%;
    scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none}
  .track::-webkit-scrollbar{display:none}
  .slide{flex:0 0 72%;scroll-snap-align:center;background:var(--c);color:#fff;
    border-radius:14px;padding:28px 22px;min-height:150px;
    opacity:.55;transform:scale(.94);transition:opacity .35s,transform .35s}
  .slide.is-active{opacity:1;transform:none}
  .slide h3{margin:0 0 6px;font:700 24px Georgia,serif}
  .slide p{margin:0}
  .nav{position:absolute;top:50%;translate:0 -50%;width:40px;height:40px;border-radius:50%;
    border:0;background:#fff;color:#333A32;font-size:24px;cursor:pointer;box-shadow:0 2px 8px #0003}
  .prev{left:6px}.next{right:6px}
  .nav:focus-visible,.track:focus-visible{outline:3px solid #333A32;outline-offset:3px}
  .dots{display:flex;justify-content:center;gap:8px;margin-top:14px}
  .dots i{width:9px;height:9px;border-radius:50%;background:#333A3233;transition:.3s}
  .dots i.on{background:#333A32;width:24px;border-radius:5px}
js: |-
  const track = document.querySelector('.track');
  const slides = [...track.children];
  const dots = document.querySelector('.dots');
  slides.forEach(() => dots.append(document.createElement('i')));

  // The slide that is most visible inside the track is the active one.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = slides.indexOf(e.target);
      slides.forEach((s, n) => s.classList.toggle('is-active', n === i));
      [...dots.children].forEach((d, n) => d.classList.toggle('on', n === i));
    });
  }, { root: track, threshold: 0.7 });
  slides.forEach((s) => io.observe(s));

  const step = (dir) => {
    const w = slides[0].getBoundingClientRect().width + 16;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0 });
    else track.scrollBy({ left: dir * w });
  };
  document.querySelector('.prev').onclick = () => step(-1);
  document.querySelector('.next').onclick = () => step(1);

  // Autoplay: off for reduced motion, paused on hover and keyboard focus.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;
  ['pointerenter', 'focusin'].forEach((t) => track.parentElement.addEventListener(t, () => (paused = true)));
  ['pointerleave', 'focusout'].forEach((t) => track.parentElement.addEventListener(t, () => (paused = false)));
  if (!calm) setInterval(() => !paused && step(1), 2800);
---
A carousel is mostly a scrolling row. `scroll-snap-type: x mandatory` on the track and `scroll-snap-align: center` on each slide make the browser snap cards into place, including on touch, with momentum and keyboard arrows, for free.

The JavaScript only decorates that. An `IntersectionObserver` with the track as its `root` finds the slide that is mostly in view and marks it active, which drives the dots and the scale effect. The buttons call `scrollBy`, so they use the same snapping.

For accessibility the track is focusable so arrow keys work, buttons have labels, and autoplay is switched off for people who prefer reduced motion and paused while hovering or focusing.
