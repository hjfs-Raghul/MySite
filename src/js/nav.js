export function initNav() {
  const btn = document.querySelector('[data-menu-btn]');
  const nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  const set = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  nav.addEventListener('click', (e) => e.target.closest('a') && set(false));
}
