// "Design your set": shape + colour + finish → live hand preview, appointment length, sample price.
(() => {
  const { COLOURS, NAMES, nail } = window.PP;
  const BASE = { min: 60, usd: 48 }; // sample gel manicure
  const ADD = {
    almond: [10, 5], square: [0, 0], oval: [0, 0], coffin: [20, 12],
    gloss: [0, 0], matte: [5, 4], chrome: [15, 10]
  };
  const FIN = { gloss: 'sealed with a high-shine top coat', matte: 'finished with a velvet matte top coat', chrome: 'with chrome powder buffed in and sealed' };
  const calc = (shape, finish) => ({ min: BASE.min + ADD[shape][0] + ADD[finish][0], usd: BASE.usd + ADD[shape][1] + ADD[finish][1] });
  const fmt = m => (m >= 60 ? `${Math.floor(m / 60)} h` : '') + (m % 60 ? ` ${m % 60} min` : '');
  console.assert(calc('coffin', 'chrome').min === 95 && calc('coffin', 'chrome').usd === 70 && fmt(95) === '1 h 35 min' && fmt(60) === '1 h', 'designer pricing');

  // fingers: [x, y, rotate, length]; thumb drawn last, over the palm
  const FINGERS = [[156, 262, -12, 178], [210, 250, -3, 200], [262, 256, 6, 186], [310, 272, 15, 146]];
  const THUMB = [104, 318, -52, 124];
  const SKIN = 'fill="#EFCFBF" stroke="#D7AA97" stroke-width="1.5"';
  const finger = ([x, y, r, len], shape, colour, finish, w = 46) => {
    const s = .32;
    return `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w / 2}" y="${-len}" width="${w}" height="${len + 60}" rx="${w / 2}" ${SKIN}/>` +
      `<g class="hn" transform="translate(${-100 * s} ${-len - 20 - 12 * s}) scale(${s})">${nail(shape, colour, finish)}</g></g>`;
  };

  const hand = document.getElementById('hand');
  const out = { name: document.getElementById('ds-name'), desc: document.getElementById('ds-desc'), time: document.getElementById('ds-time'), price: document.getElementById('ds-price') };
  const state = { shape: 'almond', colour: 'petal', finish: 'gloss' };
  const groups = { shape: 'ds-shape', colour: 'ds-colour', finish: 'ds-finish' };

  const render = () => {
    const { shape, colour, finish } = state;
    hand.innerHTML = FINGERS.map(f => finger(f, shape, colour, finish)).join('') +
      `<path d="M96 380C86 330 104 284 134 262C180 240 292 244 334 272C348 306 344 348 332 380Z" ${SKIN}/>` +
      finger(THUMB, shape, colour, finish, 52);
    hand.setAttribute('aria-label', `Preview: ${NAMES[shape]} nails in ${COLOURS[colour].name}, ${NAMES[finish]} finish`);
    hand.classList.remove('pop'); void hand.getBoundingClientRect(); hand.classList.add('pop');
    const c = calc(shape, finish);
    out.name.textContent = `${NAMES[shape]} · ${COLOURS[colour].name} · ${NAMES[finish]}`;
    out.desc.textContent = `${NAMES[shape]} tips filed by hand, ${COLOURS[colour].desc} gel, ${FIN[finish]}.`;
    out.time.textContent = fmt(c.min).trim();
    out.price.textContent = `$${c.usd}`;
    for (const k in groups) document.querySelectorAll(`#${groups[k]} [data-v]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state[k]));
  };
  for (const k in groups) document.getElementById(groups[k]).addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b || state[k] === b.dataset.v) return;
    state[k] = b.dataset.v; render();
  });
  render();
})();
