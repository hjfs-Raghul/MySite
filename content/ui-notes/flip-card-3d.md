---
title: 3D flip card
summary: A card with a front and a back that turns in 3D on hover, focus or tap.
tags:
  - css
  - 3d
  - hover
order: 3
level: Beginner
height: 300
usedOn: 
published: true
html: |-
  <div class="scene">
    <div class="flip" tabindex="0" role="button" aria-label="Flip the card">
      <div class="face front"><h3>Hover me</h3><p>or tap, or press Enter</p></div>
      <div class="face back"><h3>Surprise</h3><p>The back is a second element.</p></div>
    </div>
  </div>
css: |-
  .scene{perspective:900px;display:grid;place-items:center;min-height:270px}
  .flip{width:250px;height:170px;position:relative;cursor:pointer;
    transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1)}
  .flip:hover,.flip:focus-visible,.flip.on{transform:rotateY(180deg)}
  .face{position:absolute;inset:0;border-radius:14px;padding:22px;
    display:flex;flex-direction:column;justify-content:center;
    backface-visibility:hidden;-webkit-backface-visibility:hidden}
  .face h3{margin:0 0 4px;font:700 24px Georgia,serif}.face p{margin:0}
  .front{background:#333A32;color:#F5F0E5}
  .back{background:#8FB08A;color:#1f251f;transform:rotateY(180deg)}
  .flip:focus-visible{outline:3px solid #333A32;outline-offset:6px}
  @media (prefers-reduced-motion:reduce){.flip{transition:none}}
js: |-
  const flip = document.querySelector('.flip');
  flip.addEventListener('click', () => flip.classList.toggle('on'));
  flip.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip.classList.toggle('on'); }
  });
---
- `perspective` on the parent gives the 3D depth; `transform-style: preserve-3d` keeps the children in 3D space.
- The back face starts already turned 180 degrees, and `backface-visibility: hidden` hides whichever side faces away.
- Hover alone does nothing on touch screens, so a click toggles a class too.
