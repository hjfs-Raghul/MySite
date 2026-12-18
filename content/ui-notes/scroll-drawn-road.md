---
title: A road that draws as you scroll
summary: An SVG path is revealed in step with scrolling by animating stroke-dashoffset, and each junction lights up when the road reaches it.
tags:
  - svg
  - javascript
  - scroll
  - animation
order: 3
height: 360
usedOn: The career road on the Portfolio page
published: true
html: |-
  <div class="scroller" id="scroller">
    <div class="tall">
      <svg class="road" viewBox="0 0 80 900" preserveAspectRatio="none" aria-hidden="true">
        <path id="bed" d="M40 0 C 10 120, 70 200, 40 300 S 10 480, 40 600 S 70 780, 40 900"/>
        <path id="line" d="M40 0 C 10 120, 70 200, 40 300 S 10 480, 40 600 S 70 780, 40 900"/>
      </svg>
      <div class="stop" style="top:60px">School</div>
      <div class="stop" style="top:300px">College</div>
      <div class="stop" style="top:600px">First job</div>
      <div class="stop" style="top:820px">Today</div>
    </div>
  </div>
css: |-
  .scroller{height:100vh;overflow-y:auto}
  .tall{position:relative;height:900px}
  .road{position:absolute;left:16px;top:0;width:64px;height:900px;overflow:visible}
  #bed{fill:none;stroke:#333A32;stroke-width:16;stroke-linecap:round}
  #line{fill:none;stroke:#F5F0E5;stroke-width:2;stroke-dasharray:6 8}
  .stop{position:absolute;left:110px;padding:8px 16px;border:1px solid #333A3240;border-radius:10px;
    background:#fff;font:600 16px Georgia,serif;opacity:.25;transform:translateX(-10px);
    transition:opacity .4s,transform .4s,border-color .4s}
  .stop.on{opacity:1;transform:none;border-color:#667363}
  @media (prefers-reduced-motion:reduce){.stop{transition:none}}
js: |-
  const scroller = document.getElementById('scroller');
  const bed = document.getElementById('bed');
  const stops = [...document.querySelectorAll('.stop')];
  const total = bed.getTotalLength();

  // Hide the road: a dash as long as the path, pushed fully out of view.
  bed.style.strokeDasharray = total;
  bed.style.strokeDashoffset = total;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    const max = scroller.scrollHeight - scroller.clientHeight;
    const headlight = scroller.scrollTop + scroller.clientHeight * 0.6; // reveal a bit ahead of the top
    const frac = Math.min(1, headlight / scroller.scrollHeight);
    bed.style.strokeDashoffset = calm ? 0 : total * (1 - frac);
    stops.forEach((s) => s.classList.toggle('on', calm || s.offsetTop < headlight));
  }
  let queued = false;
  scroller.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { update(); queued = false; });
  }, { passive: true });
  update();
---
`stroke-dasharray` turns a line into one long dash, and `stroke-dashoffset` slides that dash along the path. Set both to the path's length (`getTotalLength()`) and the line is invisible. Reduce the offset and the line appears to be drawn from its start.

Tie the offset to scroll position and you have a road that follows the reader. The scroll handler only does a tiny calculation and is throttled with `requestAnimationFrame`, so it stays smooth on phones. Stops fade in when the "headlight" line, a little below the top of the view, passes them.

The real Portfolio page does the same with extra work: it measures the position of every milestone card, builds the curve through them, and redraws when the window resizes or a card is expanded. Scroll inside the box to try it.
