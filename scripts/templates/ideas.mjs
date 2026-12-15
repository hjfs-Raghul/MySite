import { html, raw, formatDate, isoDate } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, tagList, draftBadge, breadcrumbLd } from './components.mjs';
import { byDateDesc } from '../lib/content.mjs';

export function ideasIndex(ctx) {
  const { site } = ctx;
  const ideas = [...ctx.collections.ideas].sort(byDateDesc);
  const main = html`
  ${pageHead({ eyebrow: 'Idea Vault', title: 'Unfinished on purpose', lede: 'A public notebook of rough ideas, problem statements, experiments, parked thoughts and rejected ideas with reasons. Raw, not polished.' })}
  <section class="wrap" aria-label="Ideas">
    ${ideas.length
      ? html`<ul class="idea-list">${ideas.map((i) => html`<li class="idea" data-kind="${i.kind}">
          <p class="eyebrow"><span class="type-badge">${i.kind}</span>${i.status ? html` <span>${i.status}</span>` : ''} · <time datetime="${isoDate(i.date)}">${formatDate(i.date)}</time> ${draftBadge(i, ctx)}</p>
          <h2><a href="/idea-vault/${i.slug}/">${i.title}</a></h2>
          ${i.summary ? html`<p>${i.summary}</p>` : ''}
          ${tagList(i.tags)}
        </li>`)}</ul>`
      : html`<p class="empty">The vault is empty for now. Ideas will land here when they are ready to be shown half-baked.</p>`}
  </section>`;
  return layout(ctx, {
    title: 'Idea Vault',
    description: `Unfinished ideas, problem statements and experiments from ${site.name}, kept raw on purpose.`,
    path: '/idea-vault/',
    pageId: 'ideas',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['Idea Vault', '/idea-vault/']])],
  });
}

export function ideaPage(ctx, i) {
  const main = html`
  <article class="article">
    <header class="page-head wrap narrow">
      <p class="eyebrow"><a href="/idea-vault/">Idea Vault</a> · <span class="type-badge">${i.kind}</span>${i.status ? html` <span>${i.status}</span>` : ''} ${draftBadge(i, ctx)}</p>
      <h1>${i.title}</h1>
      ${i.summary ? html`<p class="lede">${i.summary}</p>` : ''}
      <p class="byline"><time datetime="${isoDate(i.date)}">${formatDate(i.date)}</time></p>
    </header>
    <div class="wrap narrow"><div class="prose">${raw(renderMarkdown(i.body))}</div>${tagList(i.tags)}</div>
  </article>`;
  return layout(ctx, {
    title: i.title,
    description: i.summary || `An idea from the Idea Vault: ${i.title}`,
    path: `/idea-vault/${i.slug}/`,
    pageId: 'idea',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['Idea Vault', '/idea-vault/'], [i.title, `/idea-vault/${i.slug}/`]])],
  });
}
