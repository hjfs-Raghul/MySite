---
title: Cursor spotlight
summary: A soft glow that follows the pointer across a card.
tags:
  - css
  - javascript
  - pointer
order: 7
level: Intermediate
height: 300
usedOn: 
published: true
html: |-
  <div class="tiles">
    <div class="tile"><h3>Move</h3><p>your pointer</p></div>
    <div class="tile"><h3>Over</h3><p>these cards</p></div>
    <div class="tile"><h3>Glow</h3><p>follows you</p></div>
  </div>
css: |-
  .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:14px;padding:22px}
  .tile{position:relative;overflow:hidden;background:#fff;border:1px solid #dcd5c3;border-radius:14px;padding:20px;min-height:120px}
  .tile::before{content:"";position:absolute;inset:0;opacity:0;transition:opacity .25s;
    background:radial-gradient(180px circle at var(--x,50%) var(--y,50%),rgba(143,176,138,.6),transparent 70%)}
  .tile:hover::before{opacity:1}
  .tile>*{position:relative}
  .tile h3{margin:0 0 2px;font:700 20px Georgia,serif}.tile p{margin:0}
js: |-
  document.querySelectorAll('.tile').forEach((tile) => {
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--x', e.clientX - r.left + 'px');
      tile.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });
---
- JavaScript only writes two numbers (`--x`, `--y`). CSS does all the drawing with a `radial-gradient` centred there.
- The glow lives on a `::before` layer so the text stays on top and nothing needs to be re-rendered.
