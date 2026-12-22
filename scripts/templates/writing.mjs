import { html, raw, asArray, formatDate, isoDate, readingMinutes } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, writingRow, typeLabel, breadcrumbLd } from './components.mjs';
import { byDateDesc, hasPage } from '../lib/content.mjs';

const CATS = [
  ['quote', 'Quotes'],
  ['blog', 'Blogs'],
  ['note', 'Notes'],
  ['thought', 'Thoughts'],
  ['idea', 'Ideas'],
];
const TILTS = [-2.4, 1.8, -1.2, 2.6, -2, 1, -2.8, 1.4];
const DX = [0, 10, -8, 14, -10, 6, -4, 12];
const DY = [0, 22, 6, -4, 26, 10, 18, -8];
const WAVE = [6, 7.5, 5.5, 8, 6.5, 7, 5, 8.5];

// Plain text from Markdown, for the small face of a sticky note.
const plain = (md = '') => String(md)
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/^\s*[-+*]\s+/gm, '')
  .replace(/[*_`#>]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

// Everything pinned on the board: one collection, five categories (type).
export function boardItems(ctx) {
  return ctx.collections.writing.map((x) => ({ ...x, cat: x.type, href: hasPage(x.type) ? `/writing/${x.slug}/` : '' })).sort(byDateDesc);
}

function sticky(it, n, ctx) {
  const { site } = ctx;
  const label = typeLabel(it.cat);
  const page = hasPage(it.cat);
  // Face text: description for blog / thought / idea, content for note / quote.
  const face = page ? it.summary : plain(it.body);
  const author = it.author || (it.cat === 'quote' ? '' : site.name);
  const full = html`${page ? html`<p class="lede">${it.summary}</p>` : html`<div class="prose">${raw(renderMarkdown(it.body || ''))}</div>`}${author ? html`<p class="q-by">— ${author}</p>` : ''}`;
  const attrs = html`class="sticky-link" data-open="${it.slug}" data-title="${it.title}" data-label="${label}" data-date="${it.date ? formatDate(it.date) : ''}" data-href="${it.href}"`;
  const inner = html`<span class="s-cat">${label} ${draftBadge(it, ctx)}</span>
      <span class="s-title">${it.title}</span>
      ${face ? html`<span class="s-sum">${face}</span>` : ''}
      ${author ? html`<span class="s-by">— ${author}</span>` : ''}`;
  return html`<li class="sticky cat-${it.cat}" data-cat="${it.cat}" style="--tilt:${TILTS[n % TILTS.length]}deg;--dx:${DX[n % DX.length]}px;--dy:${DY[n % DY.length]}px;--w:${WAVE[n % WAVE.length]}s;--d:-${(n * 1.3).toFixed(1)}s;--z:${(n * 7) % 5}">
    <span class="pin" aria-hidden="true"></span>
    ${page ? html`<a ${attrs} href="${it.href}">${inner}</a>` : html`<button type="button" ${attrs}>${inner}</button>`}
    <div class="sticky-full" hidden>${full}</div>
  </li>`;
}

export function writingIndex(ctx) {
  const { site } = ctx;
  const items = boardItems(ctx);
  const present = CATS.filter(([k]) => items.some((i) => i.cat === k));

  const main = html`
  ${pageHead({ eyebrow: 'Writing', title: 'The sticky note board', lede: 'Quotes, blogs, notes, thoughts and ideas, stuck on the wall by colour. Click a note to read it.' })}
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
    description: `Quotes, blogs, notes, thoughts and ideas by ${site.name}, stuck on a wall like sticky notes.`,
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
        mainEntity: { '@type': 'ItemList', itemListElement: items.filter((it) => it.href).map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.siteUrl}${it.href}`, name: it.title })) },
      },
    ],
  });
}

function related(ctx, w) {
  const tags = new Set(asArray(w.tags).map((t) => String(t).toLowerCase()));
  return ctx.collections.writing
    .filter((o) => o.slug !== w.slug && hasPage(o.type))
    .map((o) => ({ o, score: asArray(o.tags).filter((t) => tags.has(String(t).toLowerCase())).length }))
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
      <p class="byline"><time datetime="${isoDate(w.date)}">${formatDate(w.date)}</time> · ${readingMinutes(w.body)} min read${w.author ? html` · ${w.author}` : ''}</p>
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
