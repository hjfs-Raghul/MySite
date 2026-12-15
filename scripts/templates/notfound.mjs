import { html } from '../lib/util.mjs';
import { layout, NAV } from './layout.mjs';

export function notFoundPage(ctx) {
  const main = html`
  <section class="wrap nf">
    <div class="nf-art" aria-hidden="true">
      <svg viewBox="0 0 420 260" role="img" focusable="false">
        <rect x="10" y="10" width="400" height="240" rx="12" class="nf-win"/>
        <rect x="10" y="10" width="400" height="30" rx="12" class="nf-bar"/>
        <circle cx="32" cy="25" r="5" class="nf-dot"/><circle cx="50" cy="25" r="5" class="nf-dot"/><circle cx="68" cy="25" r="5" class="nf-dot"/>
        <g class="nf-code">
          <text x="28" y="76">if (page.exists) {</text>
          <text x="48" y="104">return page;</text>
          <text x="28" y="132">} else {</text>
          <text x="48" y="160" class="nf-bug">throw new LostDeveloper();</text>
          <text x="28" y="188">}</text>
        </g>
        <rect x="28" y="206" width="9" height="16" class="nf-cursor"/>
        <g class="nf-dev">
          <circle cx="0" cy="0" r="9"/><rect x="-8" y="10" width="16" height="22" rx="4"/>
          <rect x="-8" y="32" width="6" height="14" rx="2" class="nf-leg1"/><rect x="2" y="32" width="6" height="14" rx="2" class="nf-leg2"/>
          <text x="14" y="-12" class="nf-q">?</text>
        </g>
      </svg>
    </div>
    <div class="nf-copy">
      <p class="eyebrow">Error 404</p>
      <h1>404: Developer lost in the codebase!</h1>
      <p class="lede">We searched every file, grepped the whole repo and even looked inside node_modules. The page you wanted is not here. It might have moved, or the link might have a typo.</p>
      <pre class="code nf-term"><code>$ git blame this-url
fatal: no such page in this repository</code></pre>
      <p><a class="btn" href="/">Back to Home</a></p>
      <ul class="nf-links" aria-label="Pages">${NAV.slice(1).map(([l, h]) => html`<li><a href="${h}">${l}</a></li>`)}</ul>
    </div>
  </section>`;
  return layout(ctx, { title: 'Page not found', description: 'This page could not be found.', path: '/404.html', pageId: '404', main, noindex: true });
}
