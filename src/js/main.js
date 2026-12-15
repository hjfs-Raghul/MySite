// Entry point: shared behaviour first, page-specific modules loaded on demand.
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initReveal } from './reveal.js';

const page = document.documentElement.dataset.page;

initTheme();
initNav();
initReveal();
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

const load = (path, fn) =>
  import(path)
    .then((m) => m[fn]())
    .catch((err) => console.warn(`[site] ${path} failed:`, err));

if (page === 'home') load('./admin.js', 'initAdmin');
if (page === 'portfolio') load('./road.js', 'initRoad');
if (page === 'projects') {
  load('./filters.js', 'initProjectFilters');
  load('./github.js', 'initGithub');
}
if (page === 'writing') load('./filters.js', 'initFeedFilter');
if (page === 'explore') {
  load('./filters.js', 'initTagFilter');
  load('./snippets.js', 'initSnippets');
}
if (page === 'article') load('./share.js', 'initShare');
