---
title: Scroll progress bar
summary: A reading-progress bar driven by the scroll position, with no JavaScript in modern browsers.
tags:
  - css
  - scroll-timeline
  - progressive-enhancement
order: 10
level: Intermediate
height: 320
usedOn: 
published: true
html: |-
  <div class="bar"></div>
  <article>
    <h3>Scroll this panel</h3>
    <p>The bar at the top fills as you scroll.</p>
    <p>It is tied to scrolling itself, not to time.</p>
    <p>That is what animation-timeline: scroll() does.</p>
    <p>Older browsers get a tiny JavaScript fallback.</p>
    <p>Keep going.</p>
    <p>Nearly there.</p>
    <p>The end.</p>
  </article>
css: |-
  article{padding:26px}
  article p{margin:0 0 70px;font-size:18px}
  .bar{position:fixed;top:0;left:0;width:100%;height:6px;background:#667363;
    transform-origin:0 50%;transform:scaleX(0);
    animation:grow linear both;animation-timeline:scroll(root)}
  @keyframes grow{to{transform:scaleX(1)}}
js: |-
  // Fallback for browsers without scroll-driven animations.
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const bar = document.querySelector('.bar');
    bar.style.animation = 'none';
    addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    }, { passive: true });
  }
---
- `animation-timeline: scroll(root)` replaces the clock with the scroll position: 0% at the top, 100% at the bottom.
- The same keyframes you would use for any animation work unchanged.
- `CSS.supports()` lets the JavaScript fallback run only where it is needed.
