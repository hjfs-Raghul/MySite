import { html } from '../lib/util.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { raw } from '../lib/util.mjs';
import { layout } from './layout.mjs';
import { pageHead, placeholder, breadcrumbLd } from './components.mjs';

const SECTIONS = [
  ['background', 'Background'],
  ['current_focus', 'Right now'],
  ['tech_interests', 'Technical interests'],
  ['learning_interests', 'Learning'],
  ['personal_interests', 'Outside the code'],
];

export function aboutPage(ctx) {
  const { site, about } = ctx;
  if (!about) return null;
  const main = html`
  ${pageHead({ eyebrow: 'About', title: about.headline || 'The person behind the code' })}
  <div class="wrap prose">
    ${about.intro ? html`<p class="lede">${about.intro}</p>` : placeholder(ctx, 'Add an introduction.')}
    ${SECTIONS.map(([key, label]) => (about[key] ? html`<section><h2>${label}</h2>${raw(renderMarkdown(String(about[key])))}</section>` : ''))}
    ${about.body ? raw(renderMarkdown(about.body)) : ''}
  </div>`;
  return layout(ctx, {
    title: 'About',
    description: `About ${site.name}: a curious software developer working with Java, Spring Boot and React, who likes building things and learning by doing.`,
    path: '/about/',
    pageId: 'about',
    main,
    ld: [breadcrumbLd(ctx, [['Home', '/'], ['About', '/about/']])],
  });
}
