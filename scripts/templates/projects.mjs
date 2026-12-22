import { html, raw, asArray, formatDate, isoDate } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { layout } from './layout.mjs';
import { pageHead, projectCard, tagList, draftBadge, breadcrumbLd } from './components.mjs';

const unique = (arr) => [...new Set(arr.filter(Boolean))];

export function projectsIndex(ctx) {
  const { site, collections } = ctx;
  const projects = collections.projects;
  const cats = unique(projects.map((p) => p.category));
  const statuses = unique(projects.map((p) => p.status));
  const filterGroup = (group, label, values) =>
    values.length > 1
      ? html`<div class="filter-group" role="group" aria-label="${label}">
          <button type="button" class="chip is-on" data-filter="${group}" data-value="" aria-pressed="true">All ${label.toLowerCase()}</button>
          ${values.map((v) => html`<button type="button" class="chip" data-filter="${group}" data-value="${v}" aria-pressed="false">${v}</button>`)}
        </div>`
      : '';

  const main = html`
  ${pageHead({ eyebrow: 'Projects', title: 'Things I have built', lede: 'Real implementation work only. Ideas and concepts live in Writing until they become something.' })}
  <section class="wrap" aria-label="Project list">
    <div class="filters" data-needs-js hidden data-filters>
      ${filterGroup('status', 'Statuses', statuses)}
    </div>
    <p class="empty" data-empty hidden>No projects match these filters.</p>
    ${projects.length
      ? html`<div class="card-grid" data-filter-list>${projects.map((p) => projectCard(p, ctx))}</div>`
      : html`<p class="empty">Projects will appear here soon.</p>`}
  </section>

  <section class="wrap github" aria-labelledby="gh-title" data-github="${site.githubUser}" data-repos="${(site.githubRepoMatch || []).join(',')}">
    <h2 id="gh-title" class="section-title">From GitHub</h2>
    <p class="muted">The public repositories behind these projects, and my contributions over the last month. Loaded in your browser from public GitHub data. If it can't load, the profile link below always works.</p>
    <div class="gh-block" data-gh-repos aria-live="polite"><p class="muted">Loading repositories…</p></div>
    <h3>Last 30 days</h3>
    <div class="gh-block gh-heat" data-gh-heat aria-live="polite"><p class="muted">Loading heatmap…</p></div>
    <p class="more"><a href="https://github.com/${site.githubUser}" target="_blank" rel="noopener noreferrer">${site.githubUser} on GitHub</a></p>
  </section>`;

  return layout(ctx, {
    title: 'Projects',
    description: `Apps and web projects built by ${site.name}, with case studies, tech stacks and status.`,
    path: '/projects/',
    pageId: 'projects',
    main,
    ld: [
      breadcrumbLd(ctx, [['Home', '/'], ['Projects', '/projects/']]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Projects by ${site.name}`,
        itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.siteUrl}/projects/${p.slug}/`, name: p.title })),
      },
    ],
  });
}

const section = (title, body) => (body ? html`<section class="case-section"><h2>${title}</h2>${body}</section>` : '');
const para = (text) => (text ? raw(renderMarkdown(String(text))) : '');

export function projectPage(ctx, p) {
  const { site } = ctx;
  const features = asArray(p.features);
  const shots = asArray(p.screenshots);
  const main = html`
  <article class="project">
    <div class="page-head wrap">
      <p class="eyebrow"><a href="/projects/">Projects</a> · ${p.category} ${draftBadge(p, ctx)}</p>
      <h1>${p.title}</h1>
      <p class="lede">${p.summary}</p>
      <ul class="meta-chips">
        <li><span>Status</span> ${p.status}</li>
        ${p.date ? html`<li><span>Started</span> <time datetime="${isoDate(p.date)}">${formatDate(p.date)}</time></li>` : ''}
        ${p.repo ? html`<li><a href="${p.repo}" target="_blank" rel="noopener noreferrer">GitHub repository</a></li>` : ''}
        ${p.apkUrl ? html`<li><a href="${p.apkUrl}" target="_blank" rel="noopener noreferrer">Download test APK (zip)</a></li>` : (p.apkNote ? html`<li>Test APK: ${p.apkNote}</li>` : '')}
        ${p.demo ? html`<li><a href="${p.demo}" target="_blank" rel="noopener noreferrer">Live demo</a></li>` : ''}
      </ul>
    </div>
    <div class="wrap case">
      <img class="case-cover" src="${p.cover || '/assets/images/cover-placeholder.png'}" alt="${p.coverAlt || `${p.title} cover image`}" width="${p.cover && p.cover.includes('/projects/') ? 1280 : 1024}" height="${p.cover && p.cover.includes('/projects/') ? 800 : 1536}" decoding="async" fetchpriority="high" style="view-transition-name:cover-${p.slug}">
      ${section('Overview', para(p.body))}
      ${section('Why I built it', para(p.problem))}
      ${section('Who it is for', para(p.audience))}
      ${features.length ? section('Features', html`<ul class="plain-list">${features.map((f) => html`<li>${f}</li>`)}</ul>`) : ''}
      ${shots.length
        ? section('Screenshots', html`<ul class="shots">${shots.map((s, i) => html`<li><img src="${s}" alt="${p.title} screenshot ${i + 1}" loading="lazy" decoding="async" width="600" height="1200"></li>`)}</ul>`)
        : ''}
      ${asArray(p.tech).length ? section('Technology stack', tagList(p.tech)) : ''}
      ${section('Development journey', para(p.journey))}
      ${section('Technical challenges', para(p.challenges))}
      ${section('Lessons learned', para(p.lessons))}
    </div>
  </article>`;

  return layout(ctx, {
    title: p.title,
    description: p.summary,
    path: `/projects/${p.slug}/`,
    pageId: 'project',
    main,
    ogImage: [p.og, p.cover].find((u) => u && String(u).startsWith('/')),
    ogImageAlt: p.coverAlt,
    ld: [
      breadcrumbLd(ctx, [['Home', '/'], ['Projects', '/projects/'], [p.title, `/projects/${p.slug}/`]]),
      {
        '@context': 'https://schema.org',
        '@type': p.appCategory ? 'SoftwareApplication' : 'CreativeWork',
        name: p.title,
        description: p.summary,
        url: `${site.siteUrl}/projects/${p.slug}/`,
        image: `${site.siteUrl}${[p.og, p.cover].find((u) => u && String(u).startsWith('/')) || site.ogImage}`,
        author: { '@type': 'Person', name: site.name, url: site.siteUrl },
        ...(p.appCategory ? { applicationCategory: p.appCategory, operatingSystem: 'Android' } : {}),
        ...(asArray(p.tech).length ? { keywords: asArray(p.tech).join(', ') } : {}),
        ...(p.date && isoDate(p.date) ? { dateCreated: isoDate(p.date) } : {}),
        ...(p.repo ? { codeRepository: p.repo, sameAs: [p.repo] } : {}),
      },
    ],
  });
}
