---
title: A walking character with pure CSS
summary: The animated developer on the 404 page: an SVG figure whose legs swing and whose question mark bobs, all driven by CSS keyframes and transform-box.
tags:
  - svg
  - css
  - animation
  - 404
order: 7
height: 260
usedOn: The custom 404 page
published: true
html: |-
  <svg viewBox="0 0 420 200" role="img" aria-label="A developer walking back and forth with a question mark">
    <line x1="10" y1="170" x2="410" y2="170" class="ground"/>
    <g class="dev">
      <circle cx="0" cy="0" r="10"/>
      <rect x="-9" y="12" width="18" height="26" rx="5"/>
      <rect class="leg l1" x="-9" y="38" width="7" height="22" rx="3"/>
      <rect class="leg l2" x="2" y="38" width="7" height="22" rx="3"/>
      <text class="q" x="14" y="-12">?</text>
    </g>
  </svg>
css: |-
  svg{width:100%;max-width:520px;display:block;margin:18px auto}
  .ground{stroke:#333A32;stroke-width:3;stroke-dasharray:2 10;stroke-linecap:round}
  .dev{fill:#667363;transform:translate(60px,110px);animation:walk 6s ease-in-out infinite alternate}
  .dev circle,.dev rect{fill:#667363}
  .leg{transform-box:fill-box;transform-origin:50% 0;animation:swing .5s ease-in-out infinite alternate}
  .l2{animation-direction:alternate-reverse}
  .q{font:700 24px Georgia,serif;fill:#333A32;animation:bob 1.6s ease-in-out infinite}
  @keyframes walk{from{transform:translate(60px,110px)}to{transform:translate(360px,110px)}}
  @keyframes swing{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
  @keyframes bob{50%{transform:translateY(-6px)}}
  @media (prefers-reduced-motion:reduce){.dev,.leg,.q{animation:none}}
---
Two properties make SVG animation with CSS practical. `transform-box: fill-box` makes `transform-origin` relative to each shape's own box instead of the whole drawing, so a leg rotates around its own top (`50% 0`) rather than around the corner of the picture. And animating the group's `transform` moves the whole figure at once.

The legs share one `swing` keyframe. The second leg uses `animation-direction: alternate-reverse` so it swings opposite to the first, which is all a walk cycle needs at this size. The question mark has its own slower `bob`.

No JavaScript is involved, so it costs almost nothing, and `prefers-reduced-motion` stops all of it.
