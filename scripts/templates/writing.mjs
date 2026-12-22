import { html, raw, asArray, formatDate, isoDate, readingMinutes } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, writingRow, typeLabel, breadcrumbLd } from './components.mjs';
import { byDateDesc } from '../lib/content.mjs';

const CATS = [
  ['article', 'Articles'],
  ['note', 'Notes'],
  ['thought', 'Quick thoughts'],
  ['quote', 'Quotes'],
  ['idea', 'Ideas'],
];
const TILTS = [-2.2, 1.6, -1, 2.4, -1.8, 0.9, -2.6, 1.3];
const DX = [0, 14, -10, 18, -14, 8, -6, 16];
const DY = [0, 26, 8, -6, 30, 12, 22, -10];
const WAVE = [6, 7.5, 5.5, 8, 6.5, 7, 5, 8.5];

// Everything that can be pinned on the board: writing items plus ideas (the former Idea Vault).
export function boardItems(ctx) {
  const w = ctx.collections.writing.map((x) => ({ ...x, cat: x.type, href: `/writing/${x.slug}/` }));
  const i = ctx.collections.ideas.map((x) => ({ ...x, cat: 'idea', href: `/writing/ideas/${x.slug}/` }));
  return [...w, ...i].sort(byDateDesc);
}

function sticky(it, n, ctx) {
  const tilt = TILTS[n % TILTS.length];
  const quote = it.cat === 'quote';
  const label = typeLabel(it.cat);
  const full = it.cat === 'article'
    ? html`<p class="lede">${it.summary}</p>`
    : html`${quote && it.author ? html`<p class="q-by">— ${it.author}</p>` : ''}<div class="prose">${raw(renderMarkdown(it.body || ''))}</div>`;
  return html`<li class="sticky cat-${it.cat}" data-cat="${it.cat}" style="--tilt:${tilt}deg;--dx:${DX[n % DX.length]}px;--dy:${DY[n % DY.length]}px;--w:${WAVE[n % WAVE.length]}s;--d:-${(n * 1.3).toFixed(1)}s">
    <span class="pin" aria-hidden="true"></span>
    <a class="sticky-link" href="${it.href}" data-open="${it.slug}" data-title="${it.title}" data-label="${label}" data-date="${it.date ? formatDate(it.date) : ''}">
      <span class="s-cat">${label}${it.cat === 'idea' && it.status ? html` · ${it.status}` : ''} ${draftBadge(it, ctx)}</span>
      ${quote
        ? html`<span class="s-quote">“${it.title}”</span>${it.author ? html`<span class="s-by">— ${it.author}</span>` : ''}`
        : html`<span class="s-title">${it.title}</span>${it.summary ? html`<span class="s-sum">${it.summary}</span>` : ''}`}
      ${!quote && it.date ? html`<span class="s-date"><time datetime="${isoDate(it.date)}">${formatDate(it.date)}</time></span>` : ''}
    </a>
    <template data-body>${full}</template>
  </li>`;
}

export function writingIndex(ctx) {
  const { site } = ctx;
  const items = boardItems(ctx);
  const present = CATS.filter(([k]) => items.some((i) => i.cat === k));

  const main = html`
  ${pageHead({ eyebrow: 'Writing', title: 'The sticky note board', lede: 'Articles, notes, quick thoughts, quotes and half-baked ideas, pinned up by colour. Click a note to open it.' })}
  <div class="wrap">
    <div class="legend" role="group" aria-label="Filter by category" data-needs-js hidden data-legend>
      <button type="button" class="chip is-on" data-cat="" aria-pressed="true">All</button>
      ${present.map(([k, l]) => html`<button type="button" class="chip cat-${k}" data-cat="${k}" aria-pressed="false"><span class="swatch" aria-hidden="true"></span>${l}</button>`)}
    </div>
    <ul class="legend-static" aria-label="Colour key">${present.map(([k, l]) => html`<li class="cat-${k}"><span class="swatch" aria-hidden="true"></span>${l}</li>`)}</ul>
    ${items.length
      ? html`<ul class="sticky-board" data-board>${items.map((it, n) => sticky(it, n, ctx))}</ul>`
      : html`<p class="empty">The board is empty. New notes will be pinned here soon.</p>`}
  </div>
  <dialog class="note-dialog" data-dialog aria-labelledby="nd-title">
    <div class="nd-head"><p class="nd-meta"><span data-nd-label></span> <span data-nd-date></span></p><button type="button" class="nd-close" data-nd-close aria-label="Close note">×</button></div>
    <h2 id="nd-title" data-nd-title></h2>
    <div class="nd-body" data-nd-body></div>
    <p class="nd-foot"><a class="btn" href="/writing/" data-nd-link>Open full page</a></p>
  </dialog>`;

  return layout(ctx, {
    title: 'Writing',
    description: `Articles, notes, quick thoughts, quotes and unfinished ideas by ${site.name}, pinned up like sticky notes.`,
    path: '/writing/',
    pageId: 'writing',
    main,
    ld: [
      breadcrumbLd(ctx, [['Home', '/'], ['Writing', '/writing/']]),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Writing',
        url: `${site.siteUrl}/writing/`,
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.siteUrl}${it.href}`, name: it.title })) },
      },
    ],
  });
}

function related(ctx, w) {
  const tags = new Set(asArray(w.tags).map((t) => String(t).toLowerCase()));
  return ctx.collections.writing
    .filter((o) => o.slug !== w.slug)
    .map((o) => ({ o, score: asArray(o.tags).filter((t) => tags.has(String(t).toLowerCase())).length + (o.category && o.category === w.category ? 1 : 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || byDateDesc(a.o, b.o))
    .slice(0, 3)
    .map((x) => x.o);
}

export function writingPage(ctx, w) {
  const { site } = ctx;
  const url = `${site.siteUrl}/writing/${w.slug}/`;
  const enc = encodeURIComponent;
  const rel = related(ctx, w);
  const main = html`
  <article class="article">
    <header class="page-head wrap narrow">
      <p class="eyebrow"><a href="/writing/">Writing</a> · <span class="type-badge">${typeLabel(w.type)}</span> ${draftBadge(w, ctx)}</p>
      <h1>${w.title}</h1>
      ${w.summary ? html`<p class="lede">${w.summary}</p>` : ''}
      ${w.type === 'quote' && w.author ? html`<p class="lede">— ${w.author}</p>` : ''}
      <p class="byline"><time datetime="${isoDate(w.date)}">${formatDate(w.date)}</time> · ${readingMinutes(w.body)} min read${w.category ? html` · ${w.category}` : ''}</p>
    </header>
    <div class="wrap narrow">
      ${w.cover ? html`<img class="case-cover" src="${w.cover}" alt="${w.coverAlt || ''}" width="1280" height="800" decoding="async">` : ''}
      <div class="prose">${raw(renderMarkdown(w.body))}</div>
      ${tagList(w.tags)}
      <div class="share" role="group" aria-label="Share this post">
        <span>Share</span>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(w.title)}" target="_blank" rel="noopener noreferrer">X</a>
        <button type="button" class="linklike" data-copy-link data-url="${url}">Copy link</button>
      </div>
    </div>
    ${rel.length
      ? html`<aside class="wrap narrow related" aria-labelledby="rel-title"><h2 id="rel-title" class="section-title">Related</h2><ul class="feed">${rel.map((r) => writingRow(r, ctx))}</ul></aside>`
      : ''}
  </article>`;

  return layout(ctx, {
    title: w.title,
    description: w.summary || (w.author ? `${w.title} — ${w.author}` : w.title),
    path: `/writing/${w.slug}/`,
    pageId: 'article',
    main,
    ogType: 'article',
    ogImage: w.cover && w.cover.startsWith('/') ? w.cover : undefined,
    ld: [
      breadcrumbLd(ctx, [['Home', '/'], ['Writing', '/writing/'], [w.title, `/writing/${w.slug}/`]]),
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: w.title,
        description: w.summary || w.title,
        datePublished: isoDate(w.date),
        author: { '@type': 'Person', name: site.name },
        mainEntityOfPage: url,
        keywords: asArray(w.tags).join(', '),
      },
    ],
  });
}
