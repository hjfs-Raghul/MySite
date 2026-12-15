import { html, raw, asArray, formatDate, isoDate, readingMinutes } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, writingRow, typeLabel, breadcrumbLd } from './components.mjs';
import { byDateDesc } from '../lib/content.mjs';

export function writingIndex(ctx) {
  const { site } = ctx;
  const all = [...ctx.collections.writing].sort(byDateDesc);
  const articles = all.filter((w) => w.type === 'article');
  const lead = articles.find((a) => a.featured) || articles[0];
  const more = articles.filter((a) => a !== lead).slice(0, 4);

  const main = html`
  ${pageHead({ eyebrow: 'Writing', title: 'Articles, notes and quick thoughts', lede: 'Long reads, things I learned this week, and passing observations.' })}
  <div class="wrap writing-layout">
    <section class="editorial" aria-label="Editorial">
      ${lead
        ? html`<article class="lead-story">
            ${lead.cover ? html`<img src="${lead.cover}" alt="${lead.coverAlt || ''}" width="1280" height="800" loading="lazy" decoding="async">` : ''}
            <p class="eyebrow">${lead.category || 'Article'} · <time datetime="${isoDate(lead.date)}">${formatDate(lead.date)}</time></p>
            <h2><a href="/writing/${lead.slug}/">${lead.title}</a></h2>
            <p>${lead.summary}</p>
          </article>`
        : html`<p class="empty">No long-form articles yet. Notes and quick thoughts are in the feed.</p>`}
      ${more.length ? html`<ul class="story-list">${more.map((a) => html`<li><p class="eyebrow">${a.category || 'Article'} · ${formatDate(a.date)}</p><h3><a href="/writing/${a.slug}/">${a.title}</a></h3><p>${a.summary}</p></li>`)}</ul>` : ''}
    </section>

    <section class="feed-col" aria-label="Chronological feed">
      <h2 class="section-title">Feed</h2>
      <div class="filters" data-needs-js hidden data-type-filter>
        <button type="button" class="chip is-on" data-type="" aria-pressed="true">All</button>
        <button type="button" class="chip" data-type="article" aria-pressed="false">Articles</button>
        <button type="button" class="chip" data-type="note" aria-pressed="false">Notes</button>
        <button type="button" class="chip" data-type="thought" aria-pressed="false">Quick thoughts</button>
      </div>
      ${all.length ? html`<ul class="feed" data-feed>${all.map((w) => writingRow(w, ctx))}</ul>` : html`<p class="empty">Nothing published yet.</p>`}
    </section>
  </div>`;

  return layout(ctx, {
    title: 'Writing',
    description: `Articles, notes and quick thoughts by ${site.name}.`,
    path: '/writing/',
    pageId: 'writing',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['Writing', '/writing/']])],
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
      <p class="lede">${w.summary}</p>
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
    description: w.summary,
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
        description: w.summary,
        datePublished: isoDate(w.date),
        author: { '@type': 'Person', name: site.name },
        mainEntityOfPage: url,
        keywords: asArray(w.tags).join(', '),
      },
    ],
  });
}
