---
title: A grid that fits any width, no media queries
summary: One line of CSS, repeat(auto-fill, minmax(min(100%, 9rem), 1fr)), makes a card grid that picks its own number of columns. Drag the corner to resize.
tags:
  - css
  - grid
  - responsive
order: 6
height: 360
usedOn: Project cards, section tiles and skill groups
published: true
html: |-
  <p class="hint">Drag the bottom-right corner of the dashed box to resize it.</p>
  <div class="frame">
    <ul class="grid">
      <li>One</li><li>Two</li><li>Three</li><li>Four</li><li>Five</li><li>Six</li>
    </ul>
  </div>
  <p class="out">Columns: <b id="cols">?</b></p>
css: |-
  .hint{margin:12px 14px 6px;font:13px system-ui;color:#667363}
  .frame{margin:0 14px;padding:12px;border:2px dashed #667363;border-radius:10px;
    resize:horizontal;overflow:auto;width:92%;min-width:140px;max-width:100%}
  .grid{list-style:none;margin:0;padding:0;display:grid;gap:12px;
    grid-template-columns:repeat(auto-fill,minmax(min(100%,9rem),1fr))}
  .grid li{padding:26px 10px;background:#fff;border:1px solid #333A3230;border-radius:10px;
    text-align:center;font:600 16px Georgia,serif}
  .out{margin:10px 14px;font:14px system-ui}
js: |-
  // Only for the readout: count the columns the browser chose.
  const grid = document.querySelector('.grid');
  const out = document.getElementById('cols');
  const count = () => {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    out.textContent = cols;
  };
  new ResizeObserver(count).observe(grid);
  count();
---
`auto-fill` tells the grid to create as many columns as fit. `minmax(9rem, 1fr)` says each column is at least 9rem wide and shares leftover space equally. Wrapping the minimum in `min(100%, 9rem)` stops a column from being wider than its container on very small screens, which would otherwise cause sideways scrolling.

The result needs no breakpoints: the same rule gives one column on a phone, three on a tablet and four on a desktop, and it works inside any container, not just the window.

The JavaScript is only here for the readout. It counts the tracks in `gridTemplateColumns`, which the browser reports as the real, computed list.
