#!/usr/bin/env node
// Zero-dependency static site build.
//   node scripts/build.mjs                  -> public build into ./dist (drafts excluded)
//   INCLUDE_DRAFTS=1 node scripts/build.mjs -> private preview build into ./dist-preview (drafts included, noindex)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadAll } from './lib/content.mjs';
import { esc, isoDate } from './lib/util.mjs';
import { layout } from './templates/layout.mjs';
import { homePage } from './templates/home.mjs';
import { portfolioPage } from './templates/portfolio.mjs';
import { aboutPage } from './templates/about.mjs';
import { notFoundPage } from './templates/notfound.mjs';
import { projectsIndex, projectPage } from './templates/projects.mjs';
import { exploreIndex } from './templates/explore.mjs';
import { writingIndex, writingPage } from './templates/writing.mjs';
import { redirectPage, ideaPage } from './templates/ideas.mjs';
import { validateOutput } from './validate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const includeDrafts = process.env.INCLUDE_DRAFTS === '1';
const OUT = path.join(ROOT, includeDrafts ? 'dist-preview' : 'dist');

const fail = (msgs) => {
  console.error('\nBuild failed:\n' + msgs.map((m) => `  - ${m}`).join('\n'));
  process.exit(1);
};

const { site, career, collections, about, errors, warnings, hiddenDrafts } = loadAll(ROOT, { includeDrafts });
if (errors.length) fail(errors);
warnings.forEach((w) => console.warn(`warn: ${w}`));

// ---- output dir ----
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const copyDir = (from, to) => {
  if (!fs.existsSync(from)) return;
  fs.cpSync(from, to, { recursive: true, filter: (src) => !path.basename(src).startsWith('.git') });
};

// ---- assets: CSS bundle, JS modules, images/uploads ----
const cssOrder = ['base.css', 'components.css', 'transitions.css', 'portfolio.css', 'explore.css', 'writing.css', 'theme-professional.css', 'theme-crazy.css'];
const css = cssOrder.map((f) => fs.readFileSync(path.join(ROOT, 'src/css', f), 'utf8')).join('\n');
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/css/site.css'), css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n{2,}/g, '\n'));
copyDir(path.join(ROOT, 'src/js'), path.join(OUT, 'assets/js'));
copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
fs.rmSync(path.join(OUT, 'assets/uploads/.gitkeep'), { force: true });

const hash = crypto
  .createHash('sha1')
  .update(css)
  .update(fs.readdirSync(path.join(ROOT, 'src/js')).sort().map((f) => fs.readFileSync(path.join(ROOT, 'src/js', f))).join(''))
  .digest('hex')
  .slice(0, 8);

// Existing under-construction page is kept, but out of search results.
copyDir(path.join(ROOT, 'legacy'), path.join(OUT, 'legacy'));
fs.copyFileSync(path.join(ROOT, 'CNAME'), path.join(OUT, 'CNAME'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

const ctx = { site, career, collections, about, includeDrafts, hash, year: new Date().getFullYear() };

// ---- pages ----
const routes = []; // public, indexable routes for the sitemap
const write = (route, htmlText, { sitemap = true } = {}) => {
  const file = route.endsWith('.html') ? path.join(OUT, route) : path.join(OUT, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, htmlText);
  if (sitemap) routes.push(route);
};

write('/', homePage(ctx));
write('/portfolio/', portfolioPage(ctx));
write('/projects/', projectsIndex(ctx));
collections.projects.forEach((p) => write(`/projects/${p.slug}/`, projectPage(ctx, p)));
write('/explore/', exploreIndex(ctx));
write('/writing/', writingIndex(ctx));
collections.writing.forEach((w) => write(`/writing/${w.slug}/`, writingPage(ctx, w)));
const aboutHtml = aboutPage(ctx);
if (aboutHtml) write('/about/', aboutHtml);
collections.ideas.forEach((i) => write(`/writing/ideas/${i.slug}/`, ideaPage(ctx, i)));
// Old Idea Vault URLs redirect into Writing (not listed in the sitemap).
write('/idea-vault/', redirectPage(site, '/writing/'), { sitemap: false });
collections.ideas.forEach((i) => write(`/idea-vault/${i.slug}/`, redirectPage(site, `/writing/ideas/${i.slug}/`), { sitemap: false }));
write('/404.html', notFoundPage(ctx), { sitemap: false });

// ---- sitemap + robots (never list previews) ----
const today = isoDate(new Date());
const lastmodFor = (r) => {
  const m = r.match(/^\/writing\/([^/]+)\//);
  const item = m && collections.writing.find((w) => w.slug === m[1]);
  return item && isoDate(item.date) ? isoDate(item.date) : today;
};
if (!includeDrafts) {
  fs.writeFileSync(
    path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      routes.map((r) => `  <url><loc>${esc(site.siteUrl + r)}</loc><lastmod>${lastmodFor(r)}</lastmod></url>`).join('\n') +
      `\n</urlset>\n`,
  );
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /legacy/\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`);
} else {
  fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}

// ---- validation of the generated output ----
const problems = validateOutput({ out: OUT, hiddenDrafts, includeDrafts });
if (problems.length) fail(problems);

console.log(`Built ${routes.length} pages into ${path.relative(ROOT, OUT)}/ (${includeDrafts ? 'PREVIEW with drafts' : 'public, drafts excluded'}).`);
console.log(`Excluded drafts: ${hiddenDrafts.length}`);
