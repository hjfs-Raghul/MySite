---
title: Tilted cards with hard shadows
summary: The look of the experimental theme: offset solid shadows, alternating tilt, and a hover that straightens a card and presses it down.
tags:
  - css
  - design
  - hover
order: 5
height: 320
usedOn: The Crazy theme cards
published: true
html: |-
  <ul class="stack">
    <li class="tile">Portfolio</li>
    <li class="tile">Projects</li>
    <li class="tile">Explore</li>
    <li class="tile">Writing</li>
  </ul>
css: |-
  .stack{list-style:none;margin:0;padding:26px 22px;display:grid;
    grid-template-columns:repeat(2,1fr);gap:22px}
  .tile{--shadow:#333A32;padding:34px 16px;background:#fff;border:2px solid #333A32;
    box-shadow:6px 6px 0 var(--shadow);font:800 20px "Arial Black",system-ui,sans-serif;
    text-transform:uppercase;letter-spacing:-.02em;cursor:pointer;
    transition:transform .25s cubic-bezier(.2,1.6,.4,1),box-shadow .25s}
  .tile:nth-child(odd){transform:rotate(-2deg)}
  .tile:nth-child(even){transform:rotate(1.6deg) translateY(12px)}
  .tile:hover,.tile:focus-visible{transform:rotate(0) translate(3px,3px);
    box-shadow:2px 2px 0 #667363;background:#E9F0E5}
  @media (prefers-reduced-motion:reduce){.tile{transition:none}}
js: |-
  const tiles = document.querySelectorAll('.tile');
  // Make the cards keyboard-reachable so focus gets the same effect as hover.
  tiles.forEach((t) => t.setAttribute('tabindex', '0'));
---
A hard shadow is a `box-shadow` with zero blur: `6px 6px 0 colour`. Together with a thick border it reads as a printed sticker. On hover the card moves toward its shadow by the difference between the old and new offsets, so it looks pressed into the page.

`rotate()` on odd and even children breaks the grid's regularity, and `translateY` on the even ones staggers the rows. The overshoot easing `cubic-bezier(.2, 1.6, .4, 1)` gives a small springy settle.

Focus uses the same style as hover, so keyboard users get the effect too. Tilted text still has to stay readable: keep rotations under about 3 degrees and keep contrast high.
