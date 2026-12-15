// Career road: an SVG path is drawn down the left side, with a junction + signboard per milestone.
// Progressive enhancement: without JS (or on failure) the page falls back to a simple timeline.
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initRoad() {
  const road = document.querySelector('[data-road]');
  const svg = road?.querySelector('.road-svg');
  const items = [...(road?.querySelectorAll('.ms') ?? [])];
  if (!road || !svg || !items.length) return;

  let junctions = [];
  let bed, edge, line, total = 0;

  function build() {
    svg.replaceChildren();
    const w = svg.clientWidth || 72;
    const h = road.clientHeight;
    const rbox = road.getBoundingClientRect();
    const amp = Math.max(8, w * 0.28);
    const mid = w / 2;
    const ys = items.map((m) => m.getBoundingClientRect().top - rbox.top + 24);

    // Smooth S-curve through each junction (alternating left/right of centre).
    let d = `M ${mid} 0`;
    let prev = { x: mid, y: 0 };
    const pts = ys.map((y, i) => ({ x: mid + (i % 2 ? amp : -amp), y }));
    pts.forEach((p) => {
      const cy = (prev.y + p.y) / 2;
      d += ` C ${prev.x} ${cy}, ${p.x} ${cy}, ${p.x} ${p.y}`;
      prev = p;
    });
    d += ` C ${prev.x} ${prev.y + 60}, ${mid} ${prev.y + 40}, ${mid} ${Math.max(h, prev.y + 120)}`;

    svg.setAttribute('viewBox', `0 0 ${w} ${Math.max(h, prev.y + 120)}`);
    svg.appendChild(el('path', { d, class: 'road-ghost' }));
    edge = el('path', { d, class: 'road-edge' });
    bed = el('path', { d, class: 'road-bed' });
    line = el('path', { d, class: 'road-line' });
    [edge, bed, line].forEach((p) => svg.appendChild(p));
    total = bed.getTotalLength();
    [edge, bed].forEach((p) => {
      p.style.strokeDasharray = total;
      p.style.strokeDashoffset = reduced ? 0 : total;
    });

    junctions = pts.map((p, i) => {
      const g = el('g', { class: 'junction', transform: `translate(${p.x} ${p.y})` });
      const side = i % 2 ? -1 : 1; // signboard on the open side
      const sign = el('g', { class: 'sign' });
      const label = (items[i].dataset.period || '').replace(/ – .*$/, '').slice(0, 12);
      const bw = Math.min(70, Math.max(34, label.length * 6.4 + 12));
      const bx = side * (18 + bw / 2);
      sign.appendChild(el('line', { x1: side * 13, y1: 0, x2: side * 18, y2: 0 }));
      sign.appendChild(el('rect', { x: bx - bw / 2, y: -10, width: bw, height: 20, rx: 3 }));
      const t = el('text', { x: bx, y: 4 });
      t.textContent = label;
      sign.appendChild(t);
      g.appendChild(sign);
      g.appendChild(el('circle', { class: 'ring', r: 10 }));
      g.appendChild(el('circle', { class: 'core', r: 4 }));
      g.style.opacity = reduced ? 1 : 0;
      svg.appendChild(g);
      return { g, y: p.y };
    });
    road.setAttribute('data-road-ready', '');
    update();
  }

  function update() {
    const rbox = road.getBoundingClientRect();
    const vh = innerHeight;
    const focus = vh * 0.55; // the "headlight" line
    const drawnTo = Math.min(road.clientHeight, Math.max(0, focus - rbox.top) + 60);
    const frac = Math.min(1, drawnTo / Math.max(1, road.clientHeight));
    if (!reduced) [edge, bed].forEach((p) => (p.style.strokeDashoffset = total * (1 - frac)));

    let active = -1;
    items.forEach((m, i) => {
      const r = m.getBoundingClientRect();
      const reached = r.top < focus + 40;
      if (reached) m.classList.remove('pre');
      if (!reduced) junctions[i].g.style.opacity = reached ? 1 : 0.0;
      if (r.top < focus && r.bottom > focus * 0.7) active = i;
    });
    if (active === -1) active = items.reduce((acc, m, i) => (m.getBoundingClientRect().top < focus ? i : acc), 0);
    items.forEach((m, i) => m.classList.toggle('is-active', i === active));
    junctions.forEach((j, i) => j.g.classList.toggle('is-active', i === active));
  }

  if (!reduced) items.forEach((m) => m.classList.add('pre'));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });

  let rt;
  const rebuild = () => {
    clearTimeout(rt);
    rt = setTimeout(build, 150);
  };
  addEventListener('resize', rebuild);
  // Expanding a milestone changes layout height, so redraw the road to follow it.
  road.addEventListener('toggle', rebuild, true);
  document.fonts?.ready.then(build);
  build();
}
