import { html, raw, esc } from '../lib/util.mjs';
import { socialIcon, hasIcon } from './icons.mjs';

export const NAV = [
  ['Home', '/'],
  ['Portfolio', '/portfolio/'],
  ['Projects', '/projects/'],
  ['Explore', '/explore/'],
  ['Writing', '/writing/'],
  ['About', '/about/'],
];

export const visibleSocials = (site) => (site.socials || []).filter((s) => s.url);

const isCurrent = (href, path) => (href === '/' ? path === '/' : path.startsWith(href));

function header(ctx, path) {
  return html`<header class="site-header">
    <div class="wrap bar">
      <a class="brand" href="/" aria-label="${ctx.site.name}, home"><img src="/assets/images/logo.svg" alt="" width="40" height="40"><span class="sr-only">${ctx.site.name}</span></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-btn>Menu</button>
      <nav id="site-nav" class="site-nav" aria-label="Main">
        <ul>
          ${NAV.map(([label, href]) => html`<li><a href="${href}"${isCurrent(href, path) ? raw(' aria-current="page"') : ''}>${label}</a></li>`)}
        </ul>
      </nav>
      <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Switch visual theme">
        <span class="tt-pro">Try crazy mode</span><span class="tt-crazy">Go professional</span>
      </button>
    </div>
  </header>`;
}

function footer(ctx) {
  const socials = visibleSocials(ctx.site);
  return html`<footer class="site-footer">
    <div class="wrap">
      <ul class="social-links" aria-label="Social links">
        ${socials.map((s) => html`<li><a${hasIcon(s.id) ? raw(' class="icon-link"') : ''} href="${s.url}" rel="me noopener noreferrer" target="_blank">${socialIcon(s)}</a></li>`)}
        ${ctx.site.email ? html`<li><a href="mailto:${ctx.site.email}">Email</a></li>` : ''}
      </ul>
      <p class="foot-line">
        &copy; <span data-year>${ctx.year}</span> ${ctx.site.name}. <span class="foot-note">${ctx.site.footerNote}</span>
        <span class="foot-crazy" aria-hidden="true"> No cookies, just crumbs.</span>
      </p>
    </div>
  </footer>`;
}

export function layout(ctx, { title, description, path, pageId, main, ld = [], ogImage, ogImageAlt, ogType = 'website', noindex = false }) {
  const site = ctx.site;
  const fullTitle = pageId === 'home' ? `${site.name}: ${site.role}` : `${title} · ${site.name}`;
  const canonical = `${site.siteUrl}${path}`;
  const img = `${site.siteUrl}${ogImage || site.ogImage}`;
  const desc = description || site.description;
  const robots = noindex || ctx.includeDrafts ? 'noindex, nofollow' : 'index, follow';
  const ldJson = ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');

  return `<!doctype html>
<html lang="en" data-theme="professional" data-page="${esc(pageId)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#F5F0E5">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:alt" content="${esc(ogImageAlt || fullTitle)}">
<meta property="og:locale" content="en_IN">
<meta name="author" content="${esc(site.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<meta name="twitter:image:alt" content="${esc(ogImageAlt || fullTitle)}">
<link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
<script>(function(){try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='crazy'?'crazy':'professional'}catch(e){}document.documentElement.classList.add('js')})()</script>
<link rel="stylesheet" href="/assets/css/site.css?v=${ctx.hash}">
<script type="module" src="/assets/js/main.js?v=${ctx.hash}"></script>
<noscript><style>.menu-btn{display:none}.site-nav{display:block!important}[data-needs-js]{display:none!important}.sticky-full[hidden]{display:block!important;font-size:.9rem}</style></noscript>
${ldJson}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${ctx.includeDrafts ? '<p class="preview-banner" role="status">Preview build: unpublished drafts are included. Do not deploy this.</p>' : ''}
${header(ctx, path).s}
<main id="main" tabindex="-1">
${main.s}
</main>
${footer(ctx).s}
</body>
</html>
`;
}
