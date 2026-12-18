// Career railway: a small train rides the track and pauses at the station (milestone) that is on screen.
// Progressive enhancement: without JS the track, platforms and name boards still show.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const TRAIN = `<svg viewBox="0 0 20 64" aria-hidden="true" focusable="false">
  <rect x="2" y="1" width="16" height="26" rx="3" fill="#667363"/><rect x="5" y="4" width="10" height="7" rx="1.5" fill="#E9F0E5"/><rect x="5" y="14" width="10" height="7" rx="1.5" fill="#E9F0E5"/>
  <rect x="8" y="27" width="4" height="5" fill="#333A32"/>
  <rect x="2" y="32" width="16" height="30" rx="5" fill="#333A32"/><circle cx="10" cy="42" r="4" fill="#B3392F"/><rect x="5" y="50" width="10" height="7" rx="1.5" fill="#E9F0E5"/>
  <circle class="lamp" cx="10" cy="62" r="3" fill="#FFE9A8"/>
</svg>`;

export function initRoad() {
  const road = document.querySelector('[data-road]');
  const list = road?.querySelector('.milestones');
  const items = [...(list?.querySelectorAll('.ms-item') ?? [])];
  if (!road || !list || !items.length) return;

  const train = document.createElement('div');
  train.className = 'train';
  train.setAttribute('aria-hidden', 'true');
  train.innerHTML = TRAIN;
  list.appendChild(train);

  const stopY = (item) => {
    const b = item.querySelector('.board').getBoundingClientRect();
    return b.top + b.height / 2 - list.getBoundingClientRect().top;
  };

  let active = -1;
  function go(i, instant) {
    active = i;
    items.forEach((it, k) => {
      it.classList.toggle('is-active', k === i);
      it.querySelector('.ms')?.classList.toggle('is-active', k === i);
    });
    const y = stopY(items[i]);
    if (instant || reduced) {
      train.style.transition = 'none';
      train.style.top = `${y}px`;
      void train.offsetWidth;
      train.style.transition = '';
      return;
    }
    if (parseFloat(train.style.top) !== y) train.classList.add('moving');
    train.style.top = `${y}px`;
  }
  train.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'top') train.classList.remove('moving');
  });

  function pick() {
    const focus = innerHeight * 0.55;
    let k = 0;
    items.forEach((it, i) => {
      if (it.getBoundingClientRect().top < focus) k = i;
    });
    return k;
  }

  go(0, true);
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const k = pick();
      if (k !== active) go(k, false);
    });
  }, { passive: true });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => go(pick(), true), 150);
  });
  document.fonts?.ready.then(() => go(active, true));
  road.setAttribute('data-road-ready', '');
}
