// Explore is intentionally self-contained: replacing this file (and the explore CSS/JS) redesigns the section
// without touching the rest of the site.
import { html, raw, asArray, formatDate, isoDate } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { highlight } from '../lib/highlight.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, breadcrumbLd } from './components.mjs';
import { byDateDesc } from '../lib/content.mjs';

const lower = (t) => asArray(t).map((x) => String(x).toLowerCase());

function labItem(l, ctx) {
  return html`<li class="lab-item" data-tags="${lower(l.tags).join(' ')}">
    <p class="eyebrow">${l.category} ${l.date ? html`· <time datetime="${isoDate(l.date)}">${formatDate(l.date)}</time>` : ''} ${draftBadge(l, ctx)}</p>
    <h3>${l.link ? html`<a href="${l.link}" target="_blank" rel="noopener noreferrer">${l.title}</a>` : l.title}</h3>
    <p>${l.summary}</p>
    ${l.body ? raw(renderMarkdown(l.body)) : ''}
    ${tagList(l.tags)}
  </li>`;
}

function resourceItem(r) {
  return html`<li class="res-item" data-tags="${lower(r.tags).join(' ')}">
    <h4><a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.title}</a></h4>
    ${r.description ? html`<p>${r.description}</p>` : ''}
    ${tagList(r.tags)}
  </li>`;
}

function snippetItem(s, ctx) {
  const lang = String(s.language || '').toLowerCase();
  const runnable = s.runnable === true && ['js', 'javascript'].includes(lang);
  return html`<li class="snippet" id="snippet-${s.slug}" data-tags="${lower(s.tags).join(' ')}" data-snippet>
    <div class="snippet-head">
      <h3>${s.title} ${draftBadge(s, ctx)}</h3>
      <span class="lang-badge">${s.language}</span>
    </div>
    ${s.summary ? html`<p>${s.summary}</p>` : ''}
    <div class="code-wrap">
      <pre class="code" data-lang="${s.language}"><code data-snippet-code>${raw(highlight(s.code, s.language))}</code></pre>
      <div class="code-actions">
        <button type="button" class="btn btn-small" data-copy>Copy</button>
        ${runnable ? html`<button type="button" class="btn btn-small" data-run>Run in sandbox</button>` : ''}
      </div>
    </div>
    ${s.output
      ? html`<div class="snippet-out"><p class="out-label">${runnable ? 'Output (precomputed, press Run to execute)' : 'Output (precomputed, not run in the browser)'}</p><pre class="out" data-output aria-live="polite"><code>${s.output}</code></pre></div>`
      : ''}
    ${s.body ? html`<div class="snippet-note">${raw(renderMarkdown(s.body))}</div>` : ''}
    ${tagList(s.tags)}
  </li>`;
}

export function exploreIndex(ctx) {
  const { site, collections } = ctx;
  const lab = [...collections.lab].sort(byDateDesc);
  const resources = collections.resources;
  const snippets = collections.snippets;
  const allTags = [...new Set([...lab, ...resources, ...snippets].flatMap((i) => lower(i.tags)))].sort();
  const groups = {};
  for (const r of resources) (groups[r.category] ||= []).push(r);

  const main = html`
  ${pageHead({ eyebrow: 'Explore', title: 'Inside the lab', lede: 'Experiments, a shelf of useful resources and a snippet playground. Code here is read-only and written by me.' })}
  <div class="wrap explore">
    <nav class="subnav" aria-label="Explore sections"><a href="#lab">Lab</a><a href="#resources">Resources</a><a href="#snippets">Snippets</a></nav>
    ${allTags.length
      ? html`<div class="filters" data-needs-js hidden data-tag-filter>
          <button type="button" class="chip is-on" data-tag="" aria-pressed="true">All tags</button>
          ${allTags.map((t) => html`<button type="button" class="chip" data-tag="${t}" aria-pressed="false">${t}</button>`)}
        </div>`
      : ''}

    <section id="lab" aria-labelledby="lab-title">
      <h2 id="lab-title" class="section-title"><span class="prompt" aria-hidden="true">&gt;_</span> Lab</h2>
      ${lab.length ? html`<ul class="lab-list">${lab.map((l) => labItem(l, ctx))}</ul>` : html`<p class="empty">Experiments and prototypes will be posted here.</p>`}
    </section>

    <section id="resources" aria-labelledby="res-title">
      <h2 id="res-title" class="section-title"><span class="prompt" aria-hidden="true">&gt;_</span> Resources</h2>
      ${Object.keys(groups).length
        ? Object.entries(groups).map(([cat, items]) => html`<h3>${cat}</h3><ul class="res-list">${items.map(resourceItem)}</ul>`)
        : html`<p class="empty">Useful links will be collected here.</p>`}
    </section>

    <section id="snippets" aria-labelledby="snip-title">
      <h2 id="snip-title" class="section-title"><span class="prompt" aria-hidden="true">&gt;_</span> Snippet lab</h2>
      <p class="muted">Where a safe runtime exists (JavaScript, in an isolated sandbox with no access to this page), you can run the snippet. Other languages show precomputed output.</p>
      ${snippets.length ? html`<ul class="snippet-list">${snippets.map((s) => snippetItem(s, ctx))}</ul>` : html`<p class="empty">Snippets will be added here.</p>`}
    </section>
  </div>`;

  return layout(ctx, {
    title: 'Explore',
    description: `Experiments, developer resources and a code snippet lab from ${site.name}.`,
    path: '/explore/',
    pageId: 'explore',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['Explore', '/explore/']])],
  });
}
