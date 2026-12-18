// Explore: UI code notes. Each note shows its code (HTML / CSS / JS) next to the live result.
// Self-contained on purpose: replace this file (plus explore.css and uinotes.js) to redesign the section
// without touching the rest of the site.
import { html, raw, asArray } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { highlight } from '../lib/highlight.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, breadcrumbLd } from './components.mjs';

const lower = (t) => asArray(t).map((x) => String(x).toLowerCase());
const LANGS = [
  ['html', 'HTML'],
  ['css', 'CSS'],
  ['js', 'JavaScript'],
];

// The demo runs in a sandboxed iframe (scripts allowed, no same-origin access, no network used by the demos).
function srcdoc(n) {
  const safe = (s, tag) => String(s || '').replace(new RegExp(`</(${tag})`, 'gi'), '<\\/$1');
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>*{box-sizing:border-box}html,body{margin:0}body{font:16px/1.5 system-ui,sans-serif;background:#F5F0E5;color:#333A32}</style>' +
    `<style>${safe(n.css, 'style')}</style><body>${n.html || ''}<script>${safe(n.js, 'script')}</script></body></html>`
  );
}

function note(n, ctx) {
  const langs = LANGS.filter(([k]) => n[k]);
  const height = Math.min(520, Math.max(200, Number(n.height) || 320));
  return html`<li class="ui-note" id="${n.slug}" data-tags="${lower(n.tags).join(' ')}" data-note>
    <header class="note-head">
      <h2>${n.title} ${draftBadge(n, ctx)}</h2>
      <p class="note-sum">${n.summary}</p>
      ${n.usedOn ? html`<p class="used-on"><span>Used for</span> ${n.usedOn}</p>` : ''}
      ${tagList(n.tags)}
    </header>
    <div class="note-grid">
      <div class="code-col" data-tabs>
        <div class="tabbar">
          <div role="tablist" aria-label="Code for ${n.title}" class="tablist" data-needs-js hidden>
            ${langs.map(([k, label], i) => html`<button type="button" role="tab" id="${n.slug}-tab-${k}" aria-controls="${n.slug}-${k}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}" data-tab="${k}">${label}</button>`)}
          </div>
          <button type="button" class="btn btn-small" data-copy data-needs-js hidden>Copy</button>
        </div>
        ${langs.map(
          ([k, label], i) => html`<div class="panel" id="${n.slug}-${k}" role="tabpanel" aria-labelledby="${n.slug}-tab-${k}" data-panel="${k}"${i === 0 ? '' : raw(' data-later')}>
            <h3 class="panel-title">${label}</h3>
            <pre class="code" data-lang="${k}" tabindex="0"><code>${raw(highlight(n[k], k))}</code></pre>
          </div>`,
        )}
      </div>
      <div class="demo-col">
        <div class="demo-bar"><span>Live output</span><button type="button" class="btn btn-small" data-replay data-needs-js hidden>Replay</button></div>
        <iframe class="demo" title="Live output: ${n.title}" sandbox="allow-scripts" loading="lazy" style="height:${height}px" srcdoc="${srcdoc(n)}"></iframe>
      </div>
    </div>
    ${n.body ? html`<details class="note-more">
      <summary>View details</summary>
      <div class="note-text prose">${raw(renderMarkdown(n.body))}</div>
    </details>` : ''}
  </li>`;
}

export function exploreIndex(ctx) {
  const { site, collections } = ctx;
  const notes = collections['ui-notes'];
  const allTags = [...new Set(notes.flatMap((i) => lower(i.tags)))].sort();

  const main = html`
  ${pageHead({ eyebrow: 'Explore', title: 'UI code notes', lede: 'Notes to myself on interface code I use, with the running result right beside the code. Carousels, animations and the trickier CSS from this site.' })}
  <div class="wrap explore">
    ${notes.length
      ? html`<nav class="note-index" aria-label="Notes on this page"><ul>${notes.map((n) => html`<li><a href="#${n.slug}">${n.title}</a></li>`)}</ul></nav>
      ${allTags.length
        ? html`<div class="filters" data-needs-js hidden data-tag-filter>
            <button type="button" class="chip is-on" data-tag="" aria-pressed="true">All topics</button>
            ${allTags.map((t) => html`<button type="button" class="chip" data-tag="${t}" aria-pressed="false">${t}</button>`)}
          </div>`
        : ''}
      <p class="muted">Each demo runs in an isolated sandbox. The code shown is exactly the code that runs, wrapped in a tiny reset (box-sizing, zero margin, base font and colours).</p>
      <ul class="note-list">${notes.map((n) => note(n, ctx))}</ul>`
      : html`<p class="empty">UI notes will be added here soon.</p>`}
  </div>`;

  const ld = [
    breadcrumbLd(ctx, [['Home', '/'], ['Explore', '/explore/']]),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'UI code notes',
      itemListElement: notes.map((n, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'SoftwareSourceCode',
          name: n.title,
          description: n.summary,
          url: `${site.siteUrl}/explore/#${n.slug}`,
          programmingLanguage: LANGS.filter(([k]) => n[k]).map(([, label]) => label),
          keywords: asArray(n.tags).join(', '),
          author: { '@type': 'Person', name: site.name },
        },
      })),
    },
  ];

  return layout(ctx, {
    title: 'UI code notes',
    description: `UI code notes by ${site.name}: a scroll-snap carousel, a card-to-page hero transition, scroll-drawn SVG road and other CSS and JavaScript patterns, each with a live demo beside the code.`,
    path: '/explore/',
    pageId: 'explore',
    main,
    ld,
  });
}
