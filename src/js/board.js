// Writing board: filter sticky notes by colour/category, and open a note in a dialog.
// Without JS every note is a normal link to its own page.
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function initBoard() {
  const legend = document.querySelector('[data-legend]');
  const board = document.querySelector('[data-board]');
  const dlg = document.querySelector('[data-dialog]');
  if (!board) return;

  if (legend) {
    legend.removeAttribute('hidden');
    document.querySelector('.legend-static')?.setAttribute('hidden', '');
    legend.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      $$('[data-cat]', legend).forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', String(x === b));
      });
      $$('.sticky', board).forEach((n) => (n.hidden = !!b.dataset.cat && n.dataset.cat !== b.dataset.cat));
    });
  }

  if (!dlg || typeof dlg.showModal !== 'function') return;
  const $ = (s) => dlg.querySelector(s);
  let lastFocus = null;
  let viaKeyboard = false;

  function open(link, push) {
    const li = link.closest('.sticky');
    lastFocus = viaKeyboard ? link : null;
    dlg.className = `note-dialog ${[...li.classList].find((c) => c.startsWith('cat-')) || ''}`;
    $('[data-nd-label]').textContent = link.dataset.label;
    $('[data-nd-date]').textContent = link.dataset.date ? `· ${link.dataset.date}` : '';
    $('[data-nd-title]').textContent = link.dataset.title;
    const body = $('[data-nd-body]');
    body.replaceChildren(...li.querySelector('.sticky-full').cloneNode(true).childNodes);
    // Notes and quotes live only in this pop-up; blog posts, thoughts and ideas also have a page.
    const a = $('[data-nd-link]');
    const href = link.dataset.href;
    a.hidden = !href;
    if (href) {
      a.href = href;
      a.textContent = li.dataset.cat === 'blog' ? 'Read the full post' : 'Open full page';
    }
    if (!dlg.open) dlg.showModal();
    if (push) history.replaceState(null, '', `#${link.dataset.open}`);
  }

  board.addEventListener('click', (e) => {
    const link = e.target.closest('.sticky-link');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    viaKeyboard = e.detail === 0; // Enter / Space on the keyboard, not a mouse or touch click
    open(link, true);
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-nd-close]')) dlg.close();
  });
  dlg.addEventListener('close', () => {
    history.replaceState(null, '', location.pathname + location.search);
    lastFocus?.focus();
  });

  // Deep link: /writing/#slug opens that note.
  const id = location.hash.slice(1);
  if (id) {
    const link = $$('.sticky-link', board).find((l) => l.dataset.open === id);
    if (link) open(link, false);
  }
}
