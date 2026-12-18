// UI notes: code tabs, copy, and replay. Without JS all code panels are visible and the demos still run.
function flash(btn, text) {
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = text;
  setTimeout(() => (btn.textContent = old), 1500);
}

async function copyText(btn, text) {
  try {
    await navigator.clipboard.writeText(text);
    flash(btn, 'Copied');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      flash(btn, 'Copied');
    } catch {
      flash(btn, 'Copy failed');
    }
    ta.remove();
  }
}

export function initUiNotes() {
  document.querySelectorAll('[data-note]').forEach((root) => {
    const tabsRoot = root.querySelector('[data-tabs]');
    const tabs = [...root.querySelectorAll('[role=tab]')];
    const panels = [...root.querySelectorAll('[data-panel]')];
    root.querySelectorAll('[data-needs-js]').forEach((el) => el.removeAttribute('hidden'));

    const select = (key, focus = false) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === key;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach((p) => (p.hidden = p.dataset.panel !== key));
    };
    if (tabs.length) {
      tabsRoot.classList.add('tabs-on');
      select(tabs[0].dataset.tab);
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => select(t.dataset.tab));
        t.addEventListener('keydown', (e) => {
          const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (move) {
            e.preventDefault();
            select(tabs[(i + move + tabs.length) % tabs.length].dataset.tab, true);
          }
        });
      });
    }

    root.querySelector('[data-copy]')?.addEventListener('click', (e) => {
      const visible = panels.find((p) => !p.hidden) || panels[0];
      copyText(e.currentTarget, visible?.querySelector('code')?.textContent ?? '');
    });

    root.querySelector('[data-replay]')?.addEventListener('click', () => {
      const frame = root.querySelector('iframe.demo');
      if (frame) frame.srcdoc = frame.srcdoc; // reloading the sandbox restarts the demo from scratch
    });
  });
}
