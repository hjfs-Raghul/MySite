import { html, raw } from '../lib/util.mjs';
import { layout, visibleSocials } from './layout.mjs';
import { tagList, pageHead, placeholder, breadcrumbLd } from './components.mjs';
import { asArray } from '../lib/util.mjs';

const TYPE_LABEL = { education: 'Education', work: 'Role', project: 'Project', leadership: 'Leadership', training: 'Training', future: 'Next' };

// A tiny person who walks (legs and arms swing) when the station is active.
const WALKER = raw('<svg class="walker" viewBox="0 0 16 24" aria-hidden="true" focusable="false"><circle class="head" cx="8" cy="4" r="3"/><path d="M8 8v7"/><path class="arm a" d="M8 9l-4 5"/><path class="arm b" d="M8 9l4 5"/><path class="leg a" d="M8 15l-4 8"/><path class="leg b" d="M8 15l4 8"/></svg>');

function milestone(m) {
  const details = asArray(m.details);
  return html`<li class="ms-item">
    <article class="ms" id="${m.id}" data-type="${m.type}" data-period="${m.period}"${m.current ? ' data-current="true"' : ''}>
      <p class="board">${WALKER}<span class="board-name">${m.org || TYPE_LABEL[m.type] || m.title}</span></p>
      <p class="ms-meta"><span class="ms-type">${TYPE_LABEL[m.type] || m.type}</span> <span class="ms-period">${m.period}</span>${m.current ? html` <span class="ms-now">Now</span>` : ''}</p>
      <h2>${m.title}</h2>
      <p class="ms-summary">${m.summary}</p>
      ${details.length || asArray(m.tags).length
        ? html`<details${m.open ? ' open' : ''}>
            <summary>More detail</summary>
            ${details.length ? html`<ul class="ms-details">${details.map((d) => html`<li>${d}</li>`)}</ul>` : ''}
            ${tagList(m.tags)}
          </details>`
        : ''}
    </article>
  </li>`;
}

export function portfolioPage(ctx) {
  const { site, career } = ctx;
  const linkedin = visibleSocials(site).find((s) => s.id === 'linkedin');
  const ms = asArray(career.milestones).map((m) => ({ ...m }));
  if (career.future) ms.push({ id: 'future', period: 'Next', type: 'future', title: 'Where I am heading', org: '', summary: career.future, details: [], tags: [] });
  const current = ms.filter((m) => m.current).pop();

  const main = html`
  ${pageHead({ eyebrow: 'Portfolio', title: `${site.name}`, lede: `${site.role}. ${career.intro || ''}` })}
  <div class="wrap portfolio-actions">
    ${current ? html`<a class="btn" href="#${current.id}">Jump to current role</a>` : ''}
    ${linkedin ? html`<a class="btn btn-ghost" href="${linkedin.url}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
  </div>

  <section class="wrap road" data-road aria-label="Career roadmap">
    <ol class="milestones">
      ${ms.map(milestone)}
    </ol>
  </section>

  <section class="wrap skills" aria-labelledby="skills-title">
    <h2 id="skills-title" class="section-title">Technologies and skills</h2>
    <div class="skill-groups">
      ${asArray(career.skills).map((g) => html`<div class="skill-group"><h3>${g.group}</h3>${tagList(g.items)}</div>`)}
    </div>
    ${placeholder(ctx, 'Add more skill groups in the CMS (career.json).')}
  </section>`;

  const ld = [
    breadcrumbLd(ctx, [['Home', '/'], ['Portfolio', '/portfolio/']]),
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: { '@type': 'Person', name: site.name, jobTitle: site.role, url: `${site.siteUrl}/portfolio/`, sameAs: visibleSocials(site).map((s) => s.url) },
    },
  ];
  return layout(ctx, {
    title: 'Portfolio',
    description: `${site.name}: ${site.role}. Career roadmap from school to current work in Java, Spring Boot and React.`,
    path: '/portfolio/',
    pageId: 'portfolio',
    main,
    ld,
  });
}
