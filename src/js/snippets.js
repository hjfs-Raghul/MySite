// Snippet lab. Code is read-only and authored by the owner. Visitors cannot supply code.
// JavaScript snippets run inside a sandboxed iframe (no same-origin access, no top navigation, no forms/popups).
const TIMEOUT_MS = 3000;

function copy(btn, text) {
  const done = (label) => {
    const o = btn.textContent;
    btn.textContent = label;
    setTimeout(() => (btn.textContent = o), 1500);
  };
  (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(
    () => done('Copied'),
    () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        done('Copied');
      } catch {
        done('Copy failed');
      }
      ta.remove();
    },
  );
}

function runInSandbox(code, onLine, onDone) {
  const id = Math.random().toString(36).slice(2);
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts'); // deliberately NOT allow-same-origin
  frame.hidden = true;
  frame.title = 'Snippet sandbox';
  const safe = JSON.stringify(code).replace(/</g, '\\u003c');
  frame.srcdoc = `<!doctype html><script>
    const send=(t)=>parent.postMessage({id:${JSON.stringify(id)},t:String(t)},'*');
    const fmt=(v)=>{try{return typeof v==='string'?v:JSON.stringify(v,null,1)?.replace(/\\n\\s*/g,' ').replace(/\"(\\w+)\":/g,'$1:')??String(v)}catch{return String(v)}};
    console.log=(...a)=>send(a.map(fmt).join(' '));
    try{(0,eval)(${safe});send('\\u0000done')}catch(e){send('Error: '+e.message);send('\\u0000done')}
  <\/script>`;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.removeEventListener('message', onMsg);
    frame.remove();
    onDone();
  };
  function onMsg(e) {
    if (e.source !== frame.contentWindow || !e.data || e.data.id !== id) return;
    if (e.data.t === '\u0000done') finish();
    else onLine(e.data.t);
  }
  window.addEventListener('message', onMsg);
  document.body.appendChild(frame);
  setTimeout(() => {
    if (!finished) {
      onLine('Stopped: took longer than 3 seconds.');
      finish();
    }
  }, TIMEOUT_MS);
}

export function initSnippets() {
  document.querySelectorAll('[data-snippet]').forEach((root) => {
    const code = root.querySelector('[data-snippet-code]')?.textContent ?? '';
    const out = root.querySelector('[data-output] code');
    root.querySelector('[data-copy]')?.addEventListener('click', (e) => copy(e.currentTarget, code));
    const run = root.querySelector('[data-run]');
    if (!run || !out) return;
    run.addEventListener('click', () => {
      run.disabled = true;
      out.textContent = '';
      let delay = 0;
      runInSandbox(
        code,
        (line) => {
          const span = document.createElement('span');
          span.className = 'line';
          span.style.animationDelay = `${(delay += 120)}ms`;
          span.textContent = line;
          out.appendChild(span);
        },
        () => (run.disabled = false),
      );
    });
  });
}
