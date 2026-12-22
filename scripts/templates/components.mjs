import { html, raw, formatDate, isoDate, asArray } from '../lib/util.mjs';

export const tagList = (tags) => {
  const list = asArray(tags).filter(Boolean);
  return list.length ? html`<ul class="tags" aria-label="Tags">${list.map((t) => html`<li>${t}</li>`)}</ul>` : '';
};

export const draftBadge = (item, ctx) => (ctx.includeDrafts && !item.published ? html`<span class="badge-draft">Draft</span>` : '');

/** Shown only in preview builds, so empty sections are visible to the owner but never to visitors. */
export const placeholder = (ctx, text) => (ctx.includeDrafts ? html`<p class="ph">Placeholder: ${text}</p>` : '');

export const pageHead = ({ eyebrow, title, lede }) => html`<div class="page-head wrap">
  ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
  <h1>${title}</h1>
  ${lede ? html`<p class="lede">${lede}</p>` : ''}
</div>`;

export const projectCard = (p, ctx) => html`<article class="card project-card" data-category="${p.category}" data-status="${p.status}">
  <a class="card-media" href="/projects/${p.slug}/" tabindex="-1" aria-hidden="true">
    <img src="${p.cover || '/assets/images/cover-placeholder.png'}" alt="" width="1280" height="800" loading="lazy" decoding="async" style="view-transition-name:cover-${p.slug}">
  </a>
  <div class="card-body">
    <p class="eyebrow">${p.status} ${draftBadge(p, ctx)}</p>
    <h3><a href="/projects/${p.slug}/">${p.title}</a></h3>
    <p>${p.summary}</p>
    ${tagList(asArray(p.tech).slice(0, 4))}
    <div class="card-actions">
      <a class="card-more" href="/projects/${p.slug}/">View details<span class="sr-only"> of ${p.title}</span> →</a>
      ${apkLink(p)}
    </div>
  </div>
</article>`;

const TYPE_LABEL = { blog: 'Blog', article: 'Blog', note: 'Note', thought: 'Thought', quote: 'Quote', idea: 'Idea' };
// Test build: a download link when there is one, otherwise a short status (e.g. "In progress").
export const apkLink = (p) => p.apkUrl
  ? html`<a class="card-apk" href="${p.apkUrl}" target="_blank" rel="noopener noreferrer">Download test APK<span class="sr-only"> for ${p.title} (zip with a debug build)</span></a>`
  : (p.apkNote ? html`<span class="card-apk is-pending">${p.apkNote}</span>` : '');

export const typeLabel = (t) => TYPE_LABEL[t] || t;

export const writingRow = (w, ctx) => html`<li class="feed-item" data-type="${w.type}">
  <p class="eyebrow"><span class="type-badge">${typeLabel(w.type)}</span> <time datetime="${isoDate(w.date)}">${formatDate(w.date)}</time> ${draftBadge(w, ctx)}</p>
  <h3><a href="/writing/${w.slug}/">${w.title}</a></h3>
  ${w.summary ? html`<p>${w.summary}</p>` : (w.author ? html`<p>— ${w.author}</p>` : '')}
</li>`;

export const breadcrumbLd = (ctx, trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ctx.site.siteUrl}${path}` })),
});

export const rawHtml = raw;
