import { html, raw, formatDate, isoDate } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, breadcrumbLd } from './components.mjs';

// The Idea Vault now lives inside Writing. Old URLs keep working through a small redirect page.
export function redirectPage(site, to) {
  const url = `${site.siteUrl}${to}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved · ${site.name}</title>
<meta name="description" content="This page has moved to ${url}.">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${to}">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><p>This page has moved. <a href="${to}">Continue to the new page</a>.</p></body></html>`;
}

export function ideaPage(ctx, i) {
  const main = html`
  <article class="article">
    <header class="page-head wrap narrow">
      <p class="eyebrow"><a href="/writing/">Writing</a> · <span class="type-badge">${i.kind}</span>${i.status ? html` <span>${i.status}</span>` : ''} ${draftBadge(i, ctx)}</p>
      <h1>${i.title}</h1>
      ${i.summary ? html`<p class="lede">${i.summary}</p>` : ''}
      <p class="byline"><time datetime="${isoDate(i.date)}">${formatDate(i.date)}</time></p>
    </header>
    <div class="wrap narrow"><div class="prose">${raw(renderMarkdown(i.body))}</div>${tagList(i.tags)}</div>
  </article>`;
  return layout(ctx, {
    title: i.title,
    description: i.summary || `An unfinished idea: ${i.title}`,
    path: `/writing/ideas/${i.slug}/`,
    pageId: 'idea',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['Writing', '/writing/'], [i.title, `/writing/ideas/${i.slug}/`]])],
  });
}
