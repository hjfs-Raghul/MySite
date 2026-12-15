// Hidden owner entry. This is ONLY a convenience: five quick taps on the portrait open a dialog that links to the CMS.
// It is not a security mechanism. Authorisation is enforced by GitHub (repository write access) in the CMS.
export function initAdmin() {
  const trigger = document.querySelector('[data-admin-trigger]');
  const dialog = document.querySelector('[data-admin-dialog]');
  if (!trigger || !dialog || typeof dialog.showModal !== 'function') return;
  let taps = 0;
  let timer;
  trigger.addEventListener('click', () => {
    taps += 1;
    clearTimeout(timer);
    timer = setTimeout(() => (taps = 0), 2500);
    if (taps >= 5) {
      taps = 0;
      dialog.showModal();
    }
  });
  trigger.addEventListener('dragstart', (e) => e.preventDefault());
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
  dialog.querySelector('[data-admin-continue]')?.addEventListener('click', () => setTimeout(() => dialog.close(), 100));
}
