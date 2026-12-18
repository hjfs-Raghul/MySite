// Explore: UI code notes. Each note shows its code (HTML / CSS / JS) next to the live result.
// Self-contained on purpose: replace this file (plus explore.css and uinotes.js) to redesign the section
// without touching the rest of the site.
import { html, raw, asArray } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { highlight } from '../lib/highlight.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, breadcrumbLd } from './components.mjs';

const pad = (n) => String(n).padStart(2, '0');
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

function note(n, ctx, i, all) {
  const langs = LANGS.filter(([k]) => n[k]);
  const height = Math.min(520, Math.max(200, Number(n.height) || 320));
  const next = all[i + 1];
  return html`<li class="ui-note" id="${n.slug}" data-note>
    <header class="note-head">
      <p class="lesson-eyebrow"><span class="lesson-num">Lesson ${pad(i + 1)}</span>${n.level ? html`<span class="level lv-${String(n.level).toLowerCase()}">${n.level}</span>` : ''} ${draftBadge(n, ctx)}</p>
      <h2>${n.title}</h2>
      <p class="note-sum">${n.summary}</p>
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
    ${next ? html`<p class="next-lesson"><a href="#${next.slug}">Next lesson: ${next.title} <span aria-hidden="true">→</span></a></p>` : ''}
  </li>`;
}

export function exploreIndex(ctx) {
  const { site, collections } = ctx;
  const notes = collections['ui-notes'];
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
  const groups = LEVELS.map((lv) => [lv, notes.map((n, i) => [n, i]).filter(([n]) => n.level === lv)]).filter(([, g]) => g.length);
  const ungrouped = notes.map((n, i) => [n, i]).filter(([n]) => !LEVELS.includes(n.level));
  if (ungrouped.length) groups.push(['More', ungrouped]);

  const main = html`
  ${pageHead({ eyebrow: 'Explore', title: 'Learn UI code', lede: 'Short lessons on interface code. See it run, read the code, copy it.' })}
  <div class="wrap explore lessons">
    ${notes.length
      ? html`<nav class="lesson-nav" aria-label="Lessons" data-lesson-nav>
        ${groups.map(([lv, g]) => html`<div class="ln-group"><h2 class="ln-level">${lv}</h2><ol>${g.map(([n, i]) => html`<li><a href="#${n.slug}" data-lesson-link><span class="num">${pad(i + 1)}</span><span>${n.title}</span></a></li>`)}</ol></div>`)}
      </nav>
      <ol class="note-list">${notes.map((n, i) => note(n, ctx, i, notes))}</ol>`
      : html`<p class="empty">Lessons will be added here soon.</p>`}
  </div>`;

  const ld = [
    breadcrumbLd(ctx, [['Home', '/'], ['Explore', '/explore/']]),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Learn UI code',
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
    title: 'Learn UI code',
    description: `Short UI code lessons by ${site.name}: flip cards, glass effects, scroll-snap carousel, card-to-page transitions and more CSS and JavaScript, each with a live demo beside the code.`,
    path: '/explore/',
    pageId: 'explore',
    main,
    ld,
  });
}
