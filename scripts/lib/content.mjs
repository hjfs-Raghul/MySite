// Loads content from /content, validates it, and applies the publish gate.
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontMatter } from './yaml.mjs';
import { parseDate, asArray } from './util.mjs';

// Notes and quotes live only in the board's pop-up; blog posts, thoughts and ideas also get their own page.
export const hasPage = (type) => type !== 'note' && type !== 'quote';

export const ENUMS = {
  projectCategory: ['Android Apps', 'Mobile Apps', 'Web Applications', 'Experiments', 'Prototypes'],
  projectStatus: ['Planned', 'In development', 'Live', 'Maintained', 'Paused', 'Archived'],
  writingType: ['blog', 'note', 'thought', 'quote', 'idea'],
  ideaKind: ['Idea', 'Problem', 'Observation', 'Research', 'Experiment', 'Parked', 'Rejected'],
  ideaStatus: ['Raw', 'Exploring', 'Parked', 'Rejected', 'Became a project'],
};

// Required fields are only enforced for PUBLISHED items; drafts may be incomplete.
const SCHEMAS = {
  projects: { required: ['title', 'summary', 'category', 'status'], enums: { category: 'projectCategory', status: 'projectStatus' } },
  writing: { required: ['title', 'type', 'date'], enums: { type: 'writingType' } },
  'ui-notes': { required: ['title', 'summary'], enums: {} },
};

export function loadAll(root, { includeDrafts = false } = {}) {
  const errors = [];
  const warnings = [];
  const readJson = (rel) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
    } catch (e) {
      errors.push(`${rel}: ${e.message}`);
      return {};
    }
  };

  const site = readJson('content/site.json');
  const career = readJson('content/career.json');

  for (const k of ['name', 'siteUrl', 'tagline', 'githubUser', 'description']) {
    if (!site[k]) errors.push(`content/site.json: missing required field "${k}"`);
  }
  if (site.siteUrl && !/^https:\/\/[^/]+$/.test(site.siteUrl)) errors.push('content/site.json: siteUrl must look like https://example.com (no trailing slash)');
  for (const s of asArray(site.socials)) {
    if (!s.url) warnings.push(`social link "${s.label}" has no URL yet, so it is hidden`);
  }
  if (!site.email) warnings.push('content/site.json: email is empty, so no email link is shown');

  const ids = new Set();
  for (const m of asArray(career.milestones)) {
    for (const k of ['id', 'period', 'type', 'title', 'summary']) if (!m[k]) errors.push(`content/career.json: milestone ${m.id || m.title || '?'} missing "${k}"`);
    if (m.id && ids.has(m.id)) errors.push(`content/career.json: duplicate milestone id "${m.id}"`);
    ids.add(m.id);
    if (!['education', 'work', 'project', 'leadership', 'training', 'future'].includes(m.type)) errors.push(`content/career.json: milestone ${m.id} has unknown type "${m.type}"`);
  }

  const collections = {};
  const hiddenDrafts = []; // { section, slug, title } for leak checks
  for (const [name, schema] of Object.entries(SCHEMAS)) {
    const dir = path.join(root, 'content', name);
    const items = [];
    const slugs = new Set();
    if (fs.existsSync(dir)) {
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
        const rel = `content/${name}/${file}`;
        let parsed;
        try {
          parsed = parseFrontMatter(fs.readFileSync(path.join(dir, file), 'utf8'));
        } catch (e) {
          errors.push(`${rel}: ${e.message}`);
          continue;
        }
        const slug = file.replace(/\.md$/, '');
        const item = { ...parsed.data, body: parsed.body.trim(), slug, _file: rel };
        item.published = item.published === true; // strict: anything else is a draft
        if (name === 'writing' && item.type === 'article') item.type = 'blog'; // older name
        if (slugs.has(slug)) errors.push(`${rel}: duplicate slug`);
        slugs.add(slug);

        if (item.published) {
          for (const f of schema.required) if (item[f] === undefined || item[f] === '') errors.push(`${rel}: missing required field "${f}"`);
          if (name === 'writing') {
            // Blog, thought and idea need a description; note and quote need their content.
            if (hasPage(item.type) && !item.summary) errors.push(`${rel}: missing required field "summary" (Description)`);
            if (!hasPage(item.type) && !item.body) errors.push(`${rel}: a ${item.type} needs its content (the Body field)`);
          }
          for (const [f, enumKey] of Object.entries(schema.enums)) {
            if (item[f] && !ENUMS[enumKey].includes(item[f])) errors.push(`${rel}: "${f}" must be one of: ${ENUMS[enumKey].join(', ')} (got "${item[f]}")`);
          }
          if (item.date && !parseDate(item.date)) errors.push(`${rel}: "date" is not a valid date`);
          if (name === 'ui-notes' && !item.html && !item.css && !item.js) errors.push(`${rel}: a UI note needs at least one of html, css or js`);
          if (item.order !== undefined && item.order !== '' && !Number.isFinite(Number(item.order))) errors.push(`${rel}: "order" must be a number`);
          if (/^TODO\b/i.test(item.body)) errors.push(`${rel}: published item still contains TODO placeholder text`);
        }
        if (!item.published && !includeDrafts) {
          hiddenDrafts.push({ section: name, slug, title: item.title });
          continue; // the publish gate: drafts never leave this function in a public build
        }
        items.push(item);
      }
    }
    // Optional manual order (lower first); items without one keep file-name order after the ordered ones.
    items.sort((a, b) => {
      const ao = a.order === undefined || a.order === '' ? 1e9 : Number(a.order);
      const bo = b.order === undefined || b.order === '' ? 1e9 : Number(b.order);
      return ao - bo;
    });
    collections[name] = items;
  }

  // About page: single file with the same publish gate.
  let about = null;
  const aboutPath = path.join(root, 'content/about.md');
  if (fs.existsSync(aboutPath)) {
    const p = parseFrontMatter(fs.readFileSync(aboutPath, 'utf8'));
    about = { ...p.data, body: p.body.trim(), published: p.data.published === true };
    if (!about.published && !includeDrafts) about = null;
  }

  return { site, career, collections, about, errors, warnings, hiddenDrafts };
}

export const byDateDesc = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));
