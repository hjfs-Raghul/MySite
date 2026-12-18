---
title: Spinning gradient border
summary: A border of colour that rotates around a card, using @property to animate an angle.
tags:
  - css
  - @property
  - conic-gradient
order: 6
level: Intermediate
height: 280
usedOn: 
published: true
html: |-
  <div class="wrap"><div class="card"><h3>Always moving</h3><p>Only the border animates.</p></div></div>
css: |-
  @property --a{syntax:'<angle>';initial-value:0deg;inherits:false}
  .wrap{display:grid;place-items:center;min-height:250px}
  .card{--a:0deg;width:min(300px,86%);padding:26px;border-radius:16px;border:4px solid transparent;
    background:
      linear-gradient(#F5F0E5,#F5F0E5) padding-box,
      conic-gradient(from var(--a),#667363,#E0A458,#B3392F,#667363) border-box;
    animation:spin 4s linear infinite}
  @keyframes spin{to{--a:360deg}}
  .card h3{margin:0 0 4px;font:700 22px Georgia,serif}.card p{margin:0}
  @media (prefers-reduced-motion:reduce){.card{animation:none}}
---
- Normally CSS cannot animate a gradient. `@property` tells the browser `--a` is an angle, so it can be animated.
- Two backgrounds are stacked: a flat fill clipped to the padding box, and the conic gradient showing through the border box.
- Browsers without `@property` simply show a static gradient border.
