const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function reveal(container) {
  container?.removeAttribute('hidden');
}

// Projects: category + status
export function initProjectFilters() {
  const box = document.querySelector('[data-filters]');
  const list = document.querySelector('[data-filter-list]');
  if (!box || !list) return;
  reveal(box);
  const state = { category: '', status: '' };
  const cards = $$('.project-card', list);
  const empty = document.querySelector('[data-empty]');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    state[b.dataset.filter] = b.dataset.value;
    $$(`[data-filter="${b.dataset.filter}"]`, box).forEach((x) => {
      const on = x === b;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-pressed', String(on));
    });
    let shown = 0;
    cards.forEach((c) => {
      const ok = (!state.category || c.dataset.category === state.category) && (!state.status || c.dataset.status === state.status);
      c.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  });
}

// Writing: filter feed by type
export function initFeedFilter() {
  const box = document.querySelector('[data-type-filter]');
  const feed = document.querySelector('[data-feed]');
  if (!box || !feed) return;
  reveal(box);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    $$('[data-type]', box).forEach((x) => {
      x.classList.toggle('is-on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    $$('.feed-item', feed).forEach((i) => (i.hidden = !!b.dataset.type && i.dataset.type !== b.dataset.type));
  });
}

// Explore: filter lab items, resources and snippets by tag
export function initTagFilter() {
  const box = document.querySelector('[data-tag-filter]');
  if (!box) return;
  reveal(box);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tag]');
    if (!b) return;
    $$('[data-tag]', box).forEach((x) => {
      x.classList.toggle('is-on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    $$('.lab-item, .res-item, .snippet').forEach((i) => {
      const tags = (i.dataset.tags || '').split(' ');
      i.hidden = !!b.dataset.tag && !tags.includes(b.dataset.tag);
    });
  });
}
