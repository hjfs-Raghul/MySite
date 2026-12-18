// Post-build checks on the generated site: broken internal links and draft leaks.
import fs from 'node:fs';
import path from 'node:path';

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const exists = (out, urlPath) => {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  const target = path.join(out, clean);
  if (!target.startsWith(out)) return false;
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  return fs.existsSync(path.join(target, 'index.html'));
};

const ROUTE_OF = { projects: 'projects', writing: 'writing', ideas: 'writing/ideas' };

export function validateOutput({ out, hiddenDrafts, includeDrafts }) {
  const problems = [];
  const files = [...walk(out)];
  const pages = files.filter((f) => f.endsWith('.html') && !f.includes(`${path.sep}legacy${path.sep}`));

  // 1) Broken internal links / assets
  for (const f of pages) {
    const src = fs.readFileSync(f, 'utf8');
    const rel = path.relative(out, f);
    for (const m of src.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
      const url = m[1].replace(/&amp;/g, '&');
      if (url.startsWith('//')) continue;
      if (!exists(out, url)) problems.push(`${rel}: broken internal link ${url}`);
    }
    if (!/<title>[^<]+<\/title>/.test(src)) problems.push(`${rel}: missing <title>`);
    if (!/<meta name="description" content="[^"]+"/.test(src)) problems.push(`${rel}: missing meta description`);
    if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(src)) problems.push(`${rel}: missing canonical URL`);
  }

  // 2) Draft leak check (public builds only)
  if (!includeDrafts) {
    const textFiles = files.filter((f) => /\.(html|xml|json|txt)$/.test(f) && !f.includes(`${path.sep}legacy${path.sep}`));
    const corpus = textFiles.map((f) => [path.relative(out, f), fs.readFileSync(f, 'utf8')]);
    for (const d of hiddenDrafts) {
      const route = ROUTE_OF[d.section];
      if (route && fs.existsSync(path.join(out, route, d.slug))) problems.push(`draft leaked: /${route}/${d.slug}/ exists in output`);
      for (const [rel, text] of corpus) {
        if (route && text.includes(`/${route}/${d.slug}/`)) problems.push(`draft leaked: ${rel} links to /${route}/${d.slug}/`);
        if (d.title && text.includes(d.title.replace(/&/g, '&amp;'))) problems.push(`draft leaked: title "${d.title}" appears in ${rel}`);
      }
    }
  }
  return problems;
}
