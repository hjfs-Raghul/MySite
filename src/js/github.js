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

async function repos(box, user, keys) {
  const data = await cached(`gh:repos:${user}`, `${API}/users/${user}/repos?sort=pushed&per_page=100&type=owner`);
  const norm = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  // Only the project repositories (matched by name keywords from the site config), in the same order as the keywords.
  const list = keys
    .map((k) => data.find((r) => !r.fork && norm(r.name).includes(norm(k))))
    .filter((r, i, a) => r && a.indexOf(r) === i);
  if (!list.length) return box.replaceChildren(h('p', { class: 'gh-note', text: 'Project repositories are not available to list right now.' }));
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

// Recent activity: the last 30 days as a daily bar chart plus a few headline numbers.
// Data comes from a community API that reads GitHub's public contribution calendar (optional, may be unavailable).
async function heat(box, user) {
  const data = await cached(`gh:heat:${user}`, `https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
  const all = data.contributions;
  if (!Array.isArray(all) || !all.length) throw new Error('empty');
  const days = all.slice(-30);
  const total = days.reduce((a, d) => a + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  const best = days.reduce((m, d) => (d.count > m.count ? d : m), days[0]);
  // Current streak: consecutive active days ending today (or yesterday, if today has no commits yet).
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) streak++;
    else if (i === days.length - 1) continue;
    else break;
  }
  const max = Math.max(1, best.count);
  const fmt = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const stat = (n, label) => h('li', {}, h('strong', { text: String(n) }), h('span', { text: label }));
  const bars = h('ol', { class: 'bars', role: 'img', 'aria-label': `Daily contributions for the last 30 days, ${total} in total, busiest day ${best.count} on ${fmt(best.date)}` });
  days.forEach((d, i) => {
    const bar = h('li', { class: 'bar' + (d.count ? '' : ' is-zero') + (i === days.length - 1 ? ' is-today' : ''), 'data-l': String(Math.min(4, d.level ?? 0)), style: `--h:${d.count ? Math.max(8, Math.round((d.count / max) * 100)) : 3}%`, tabindex: '0', title: `${d.count} contribution${d.count === 1 ? '' : 's'} on ${fmt(d.date)}` }, h('span', { class: 'bar-n', text: String(d.count) }));
    bars.append(bar);
  });
  box.replaceChildren(
    h('ul', { class: 'heat-stats' }, stat(total, 'contributions'), stat(active, `active day${active === 1 ? '' : 's'}`), stat(streak, `day streak`), stat(best.count, `best day (${fmt(best.date)})`)),
    h('div', { class: 'bars-wrap' }, bars, h('div', { class: 'bars-axis', 'aria-hidden': 'true' }, h('span', { text: fmt(days[0].date) }), h('span', { text: fmt(days[Math.floor(days.length / 2)].date) }), h('span', { text: 'Today' }))),
    h('p', { class: 'gh-note', text: 'Last 30 days of public contributions, one bar per day. Hover or tap a bar for its count. Data from a community API that reads GitHub\'s public contribution calendar.' }),
  );
}

export function initGithub() {
  const root = document.querySelector('[data-github]');
  if (!root) return;
  const user = root.dataset.github;
  const keys = (root.dataset.repos || '').split(',').filter(Boolean);
  const run = (sel, fn, what) => {
    const box = root.querySelector(sel);
    if (box) fn(box, user, keys).catch(() => fail(box, user, what));
  };
  run('[data-gh-repos]', repos, 'Repositories');
  run('[data-gh-heat]', heat, 'The heatmap');
}
