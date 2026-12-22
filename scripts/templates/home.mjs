import { html } from '../lib/util.mjs';
import { layout, visibleSocials } from './layout.mjs';
import { projectCard, writingRow } from './components.mjs';
import { socialIcon, hasIcon } from './icons.mjs';
import { raw } from '../lib/util.mjs';
import { byDateDesc, hasPage } from '../lib/content.mjs';

export function homePage(ctx) {
  const { site, collections } = ctx;
  const featuredProjects = collections.projects.filter((p) => p.featured).slice(0, 4);
  const featuredWriting = [...collections.writing].filter((w) => w.featured && hasPage(w.type)).sort(byDateDesc).slice(0, 2);
  const socials = visibleSocials(site);

  const main = html`
  <section class="hero wrap">
    <div class="hero-portrait">
      <img src="${site.portrait}" alt="${site.portraitAlt}" width="1024" height="1536" fetchpriority="high" data-admin-trigger>
    </div>
    <div class="hero-copy">
      <p class="eyebrow">${site.role}</p>
      <h1><span class="h1-line">Raghulkumar</span> <span class="h1-line">Arumugam</span></h1>
      <p class="tagline">${site.tagline}</p>
      <p class="lede">${site.intro}</p>
      <ul class="hero-links" aria-label="Social profiles">
        ${socials.map((s) => html`<li><a${hasIcon(s.id) ? raw(' class="icon-link"') : ''} href="${s.url}" rel="me noopener noreferrer" target="_blank">${socialIcon(s)}</a></li>`)}
      </ul>
    </div>
  </section>

  <section class="wrap home-sections" aria-labelledby="ecosystem">
    <h2 id="ecosystem" class="section-title">Around the site</h2>
    <ul class="section-grid">
      ${site.homeSections.map((s, i) => html`<li><a class="section-tile" href="${s.href}"><span class="tile-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><strong>${s.label}</strong><span>${s.text}</span></a></li>`)}
    </ul>
  </section>

  ${featuredProjects.length
    ? html`<section class="wrap" aria-labelledby="featured-projects">
        <h2 id="featured-projects" class="section-title">Featured projects</h2>
        <div class="card-grid">${featuredProjects.map((p) => projectCard(p, ctx))}</div>
        <p class="more"><a href="/projects/">All projects</a></p>
      </section>`
    : ''}

  ${featuredWriting.length
    ? html`<section class="wrap" aria-labelledby="featured-writing">
        <h2 id="featured-writing" class="section-title">Selected writing</h2>
        <ul class="feed">${featuredWriting.map((w) => writingRow(w, ctx))}</ul>
        <p class="more"><a href="/writing/">All writing</a></p>
      </section>`
    : ''}

  <dialog class="admin-dialog" data-admin-dialog data-cms-url="${site.cmsUrl}" aria-labelledby="admin-title">
    <form method="dialog">
      <h2 id="admin-title">Owner sign-in</h2>
      <p>Editing is only available to the site owner's GitHub account. Sign-in happens on GitHub and in the CMS, not on this page, and it opens in a new tab.</p>
      <p class="dialog-actions">
        <a class="btn" href="${site.cmsUrl}" target="_blank" rel="noopener noreferrer" data-admin-continue>Continue with GitHub</a>
        <button class="btn btn-ghost" value="cancel">Close</button>
      </p>
    </form>
  </dialog>`;

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.name,
      url: site.siteUrl,
      jobTitle: site.role,
      image: `${site.siteUrl}${site.portrait}`,
      sameAs: socials.map((s) => s.url),
    },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.siteUrl },
  ];
  return layout(ctx, { title: 'Home', description: site.description, path: '/', pageId: 'home', main, ld, ogImage: site.ogImage });
}
