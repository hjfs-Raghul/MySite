// Public GitHub data only, fetched client-side with no token. Every block fails independently and quietly.
// Caches in localStorage for 30 minutes to stay well under the unauthenticated rate limit (60 requests/hour/IP).
const TTL = 30 * 60 * 1000;
const API = 'https://api.github.com';

async function cached(key, url) {
  try {
    const hit = JSON.parse(localStorage.getItem(key) || 'null');
    if (hit && Date.now() - hit.t < TTL) return hit.d;
  } catch {}
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: data }));
    } catch {}
    return data;
  } catch (err) {
    // Serve stale data if we have it
    try {
      const stale = JSON.parse(localStorage.getItem(key) || 'null');
      if (stale) return stale.d;
    } catch {}
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

const h = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};
const ago = (iso) => {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};
const fail = (box, user, what) => box.replaceChildren(h('p', { class: 'gh-note' }, `${what} couldn't be loaded right now. `, h('a', { href: `https://github.com/${user}`, target: '_blank', rel: 'noopener noreferrer', text: 'See it on GitHub' }), '.'));

async function repos(box, user) {
  const data = await cached(`gh:repos:${user}`, `${API}/users/${user}/repos?sort=pushed&per_page=100&type=owner`);
  const list = data.filter((r) => !r.fork && !r.archived).slice(0, 8);
  if (!list.length) return box.replaceChildren(h('p', { class: 'gh-note', text: 'No public repositories to show yet.' }));
  box.replaceChildren(
    h(
      'ul',
      { class: 'gh-repos' },
      list.map((r) =>
        h(
          'li',
          {},
          h('h4', {}, h('a', { href: r.html_url, target: '_blank', rel: 'noopener noreferrer', text: r.name })),
          r.description ? h('p', { text: r.description }) : null,
          h('p', { class: 'gh-meta' }, r.language ? h('span', { text: r.language }) : null, h('span', { text: `★ ${r.stargazers_count}` }), h('span', { text: `⑂ ${r.forks_count}` }), h('span', { text: `updated ${ago(r.pushed_at)}` })),
        ),
      ),
    ),
  );
}

function describe(e) {
  const repo = e.repo?.name?.replace(/^[^/]+\//, '') ?? '';
  const p = e.payload || {};
  switch (e.type) {
    case 'PushEvent': {
      const n = p.size ?? p.commits?.length ?? 0;
      return `Pushed ${n || ''} commit${n === 1 ? '' : 's'} to ${repo}`.replace('  ', ' ');
    }
    case 'PullRequestEvent': return `${p.action === 'closed' && p.pull_request?.merged ? 'Merged' : cap(p.action)} a pull request in ${repo}`;
    case 'IssuesEvent': return `${cap(p.action)} an issue in ${repo}`;
    case 'CreateEvent': return `Created ${p.ref_type}${p.ref ? ` ${p.ref}` : ''} in ${repo}`;
    case 'DeleteEvent': return `Deleted ${p.ref_type} in ${repo}`;
    case 'WatchEvent': return `Starred ${repo}`;
    case 'ForkEvent': return `Forked ${repo}`;
    case 'ReleaseEvent': return `Published a release in ${repo}`;
    default: return `${e.type.replace(/Event$/, '')} in ${repo}`;
  }
}
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

async function events(box, user) {
  const data = await cached(`gh:events:${user}`, `${API}/users/${user}/events/public?per_page=30`);
  const list = data.slice(0, 10);
  if (!list.length) return box.replaceChildren(h('p', { class: 'gh-note', text: 'No recent public activity.' }));
  box.replaceChildren(
    h('ul', { class: 'gh-events' }, list.map((e) => h('li', {}, h('span', { text: describe(e) }), h('time', { datetime: e.created_at, text: ago(e.created_at) })))),
    h('p', { class: 'gh-note', text: 'GitHub only exposes roughly the last 90 days or 300 public events, and events can be delayed. This is recent activity, not a lifetime history.' }),
  );
}

// Heatmap: third-party aggregator of the public contribution calendar. Optional and may be unavailable.
async function heat(box, user) {
  const data = await cached(`gh:heat:${user}`, `https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
  const days = data.contributions;
  if (!Array.isArray(days) || !days.length) throw new Error('empty');
  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const grid = h('div', { class: 'heat', role: 'img', 'aria-label': `Contribution heatmap, ${days.reduce((a, d) => a + d.count, 0)} contributions in the last year` });
  for (let i = 0; i < first; i++) grid.append(h('i', { style: 'visibility:hidden' }));
  days.forEach((d) => grid.append(h('i', { 'data-l': String(Math.min(4, d.level ?? 0)), title: `${d.count} on ${d.date}` })));
  const total = days.reduce((a, d) => a + d.count, 0);
  box.replaceChildren(h('div', { class: 'heat-scroll' }, grid), h('p', { class: 'gh-note', text: `${total} public contributions in the last year, via a community API that reads GitHub's public contribution calendar.` }));
}

export function initGithub() {
  const root = document.querySelector('[data-github]');
  if (!root) return;
  const user = root.dataset.github;
  const run = (sel, fn, what) => {
    const box = root.querySelector(sel);
    if (box) fn(box, user).catch(() => fail(box, user, what));
  };
  run('[data-gh-repos]', repos, 'Repositories');
  run('[data-gh-events]', events, 'Activity');
  run('[data-gh-heat]', heat, 'The heatmap');
}
