---
title: Card that grows into its detail page
summary: The hero animation on the project pages: click "View info" and the card picture does not vanish, it travels and grows into the big picture on the detail view. Built with the View Transitions API.
tags:
  - css
  - javascript
  - animation
  - view-transitions
order: 2
height: 470
usedOn: Project cards morphing into project pages (Projects and Home)
published: true
html: |-
  <main>
    <section id="list" class="grid" aria-label="Places">
      <article class="card" data-title="Trail map" data-text="A hand-drawn map of the hill trail, with water points and rest stops marked.">
        <div class="thumb" style="--c:#667363"></div>
        <h3>Trail map</h3>
        <button type="button" class="more">View info</button>
      </article>
      <article class="card" data-title="Tea garden" data-text="Terraced rows at sunrise. The picture you tapped is the same element as the big one.">
        <div class="thumb" style="--c:#8a6f4d"></div>
        <h3>Tea garden</h3>
        <button type="button" class="more">View info</button>
      </article>
      <article class="card" data-title="Night market" data-text="Lanterns, steam and noise. Press Back to watch it shrink into its card again.">
        <div class="thumb" style="--c:#4c5a49"></div>
        <h3>Night market</h3>
        <button type="button" class="more">View info</button>
      </article>
    </section>

    <section id="detail" hidden>
      <div class="thumb big"></div>
      <div class="info">
        <h2 id="d-title"></h2>
        <p id="d-text"></p>
        <button type="button" id="back">Back</button>
      </div>
    </section>
  </main>
css: |-
  main{padding:18px}
  [hidden]{display:none!important}   /* so display:grid below cannot override the hidden attribute */
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
  .card{background:#fff;border:1px solid #dcd5c3;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}
  .card h3{margin:0;font:700 16px Georgia,serif}
  .thumb{aspect-ratio:16/10;border-radius:8px;
    background:linear-gradient(150deg,var(--c),#333A32)}
  .thumb.big{aspect-ratio:16/9;border-radius:14px}
  button{font:600 14px system-ui;min-height:40px;padding:0 14px;border-radius:999px;
    border:2px solid #333A32;background:none;color:#333A32;cursor:pointer}
  button:hover{background:#333A32;color:#fff}
  #detail{max-width:560px;margin:0 auto}
  .info{padding-top:14px}
  .info h2{margin:0 0 6px;font:700 26px Georgia,serif}
  .info p{margin:0 0 14px}

  /* How the pieces move: the browser animates the "group" between old and new positions. */
  ::view-transition-group(hero){animation-duration:.55s;
    animation-timing-function:cubic-bezier(.2,.8,.2,1)}
  /* Show the new picture at its final shape instead of cross-fading two sizes. */
  ::view-transition-old(hero),::view-transition-new(hero){height:100%;object-fit:cover}
  @media (prefers-reduced-motion:reduce){::view-transition-group(*){animation:none}}
js: |-
  const list = document.getElementById('list');
  const detail = document.getElementById('detail');
  const big = detail.querySelector('.big');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Run a DOM change as a transition when the browser supports it, otherwise just do it.
  function morph(update) {
    if (!document.startViewTransition || reduce) return update();
    return document.startViewTransition(update);
  }

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.more');
    if (!btn) return;
    const card = btn.closest('.card');
    const thumb = card.querySelector('.thumb');

    // 1. Name the OLD element before the browser takes its snapshot.
    thumb.style.viewTransitionName = 'hero';

    morph(() => {
      // 2. Change the page. Move the name to the NEW element: same name = same "thing".
      thumb.style.viewTransitionName = '';
      big.style.setProperty('--c', getComputedStyle(thumb).getPropertyValue('--c'));
      big.style.viewTransitionName = 'hero';
      document.getElementById('d-title').textContent = card.dataset.title;
      document.getElementById('d-text').textContent = card.dataset.text;
      list.hidden = true;
      detail.hidden = false;
      detail.dataset.from = [...list.children].indexOf(card);
    });
  });

  document.getElementById('back').addEventListener('click', () => {
    const card = list.children[detail.dataset.from];
    const thumb = card.querySelector('.thumb');
    big.style.viewTransitionName = 'hero';          // old = the big picture
    morph(() => {
      big.style.viewTransitionName = '';
      thumb.style.viewTransitionName = 'hero';       // new = the small picture
      detail.hidden = true;
      list.hidden = false;
    })?.finished?.then(() => (thumb.style.viewTransitionName = ''));
  });
---
The idea is simple: give the picture on the first screen and the picture on the second screen **the same `view-transition-name`**. The browser takes a snapshot of each, then animates one into the other (position, size and shape), so it feels like one object travelling instead of two pages swapping.

There are two flavours:

- **Same page** (this demo): call `document.startViewTransition(() => { ...change the DOM... })`. The name must be on the old element before the call and on the new element inside the callback. Names must be unique on screen at any moment, which is why the card's name is removed when the big picture takes it.
- **Across real pages** (what the Projects and Home cards do): add `@view-transition { navigation: auto; }` to the CSS, then give the card image `style="view-transition-name: cover-kappu-suppu"` and the big image on the project page the same name. No JavaScript at all. Pressing the browser's Back button plays it in reverse.

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  ::view-transition-group(*) { animation-duration: .55s; }
}
```

Good to know: browsers without the API simply swap instantly, so it is a safe upgrade. Names have to be unique per page, so on a list each card gets its own (here, one per project slug). Keep the animated elements simple, because the browser animates a picture of them, and respect `prefers-reduced-motion` by wrapping the CSS as above.
