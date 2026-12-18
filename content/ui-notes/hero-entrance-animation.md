---
title: Staggered hero entrance
summary: A hero that builds itself: the picture is revealed with a clip-path, the headline lines rise one after another, and each delay comes from one CSS variable.
tags:
  - css
  - animation
  - hero
order: 2
height: 360
usedOn: A reusable pattern for hero sections
published: true
html: |-
  <section class="hero" id="hero">
    <div class="photo" aria-hidden="true"></div>
    <div class="copy">
      <p class="eyebrow" style="--i:2">Java full stack developer</p>
      <h1><span class="line"><span style="--i:3">Building things,</span></span>
          <span class="line"><span style="--i:4">exploring ideas.</span></span></h1>
      <p class="tag" style="--i:5">and learning along the way</p>
    </div>
  </section>
css: |-
  .hero{display:grid;grid-template-columns:1fr 1.3fr;gap:22px;align-items:center;
    padding:28px 22px;min-height:100vh}
  .photo{aspect-ratio:4/5;border-radius:10px;
    background:linear-gradient(160deg,#667363,#333A32);
    clip-path:inset(0 100% 0 0);}
  .eyebrow{margin:0 0 8px;font:600 12px system-ui;letter-spacing:.1em;text-transform:uppercase;color:#667363}
  h1{margin:0;font:700 clamp(26px,6vw,40px)/1.05 Georgia,serif}
  .line{display:block;overflow:hidden}   /* the slot the text slides out of */
  .line>span{display:block}
  .tag{margin:12px 0 0;font:italic 18px Georgia,serif;color:#667363;
    background:linear-gradient(#667363,#667363) 0 100%/0 2px no-repeat}

  /* Everything starts hidden; the .play class runs the animations. */
  .eyebrow,.line>span,.tag{opacity:0;transform:translateY(100%)}
  .play .photo{animation:reveal .9s cubic-bezier(.7,0,.2,1) forwards}
  .play .eyebrow,.play .line>span,.play .tag{
    animation:rise .7s cubic-bezier(.2,.8,.2,1) forwards;
    animation-delay:calc(var(--i) * 140ms)}
  .play .tag{animation-name:rise,underline;animation-duration:.7s,.8s;
    animation-delay:calc(var(--i) * 140ms),calc(var(--i) * 140ms + 500ms)}
  @keyframes reveal{to{clip-path:inset(0 0 0 0)}}
  @keyframes rise{to{opacity:1;transform:none}}
  @keyframes underline{to{background-size:100% 2px}}
  @media (prefers-reduced-motion:reduce){
    .photo{clip-path:none}.eyebrow,.line>span,.tag{opacity:1;transform:none}
    .play *{animation:none!important}}
js: |-
  const hero = document.getElementById('hero');

  // Start the animations once the page is ready.
  requestAnimationFrame(() => hero.classList.add('play'));

  // To restart it later from JavaScript:
  //   hero.classList.remove('play');
  //   void hero.offsetWidth;   // force a reflow so the browser forgets the old run
  //   hero.classList.add('play');
---
The trick is to give every piece a number with a CSS custom property (`--i`) and turn that number into a delay with `calc(var(--i) * 140ms)`. Changing the order or adding a line needs no new CSS.

The photo uses `clip-path: inset(...)` animating from fully clipped to fully visible, which is cheap because it does not change layout. The headline lines sit in `overflow: hidden` blocks and slide up from below, so each line looks like it is being pulled out of a slot.

Only `opacity`, `transform` and `clip-path` are animated, which the browser can run without re-laying the page out. To restart an animation from JavaScript, remove the class, force a reflow by reading `offsetWidth`, then add the class again (the Replay button above the demo simply reloads the sandbox). Under `prefers-reduced-motion` everything simply appears.
