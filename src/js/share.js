export function initShare() {
  document.querySelectorAll('[data-copy-link]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const url = btn.dataset.url || location.href;
      const original = btn.textContent;
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ url });
        else {
          await navigator.clipboard.writeText(url);
          btn.textContent = 'Link copied';
        }
      } catch {
        // Clipboard can be blocked; fall back to a prompt so the link is still copyable.
        window.prompt('Copy this link', url);
      }
      setTimeout(() => (btn.textContent = original), 1800);
    }),
  );
}
