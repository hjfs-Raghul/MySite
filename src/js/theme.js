// Theme persistence. The initial theme is applied by an inline script in <head> to avoid a flash.
const KEY = 'theme';
const root = document.documentElement;

function apply(theme, { persist = true } = {}) {
  root.dataset.theme = theme;
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(theme === 'crazy')));
  if (persist) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* storage unavailable (private mode): theme still works for this page view */
    }
  }
}

export function initTheme() {
  apply(root.dataset.theme === 'crazy' ? 'crazy' : 'professional', { persist: false });
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      root.classList.add('theme-switching');
      setTimeout(() => root.classList.remove('theme-switching'), 650);
      apply(root.dataset.theme === 'crazy' ? 'professional' : 'crazy');
    }),
  );
  // keep other open tabs in sync
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) apply(e.newValue === 'crazy' ? 'crazy' : 'professional', { persist: false });
  });
}
