// Colour chart: the shade goes on the nails in the photo, the shape and finish go on every tip in the chart.
(() => {
  const $ = id => document.getElementById(id), form = $('chart');
  const SHAPE = {
    almond: ['M40 270V140C40 70 82 20 100 12C118 20 160 70 160 140V270C160 302 40 302 40 270Z', 10, 5],
    square: ['M40 270V44Q40 30 54 30H146Q160 30 160 44V270C160 302 40 302 40 270Z', 0, 0],
    oval: ['M40 270V96C40 42 70 22 100 22C130 22 160 42 160 96V270C160 302 40 302 40 270Z', 0, 0],
    coffin: ['M40 270V128L72 20H128L160 128V270C160 302 40 302 40 270Z', 20, 12]
  };
  const streak = (x, w, o) => `<path d="M${x} 244V96Q${x} 62 ${x + 16} 56" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const FINISH = {
    gloss: [streak(64, 11, .6), 0, 0],
    matte: ['', 5, 4],
    chrome: [streak(64, 26, .55) + streak(134, 9, .45), 15, 10]
  };
  // a plain gel manicure is 60 minutes and $48; the rest are the extras in the price list
  const quote = (s, f) => [60 + SHAPE[s][1] + FINISH[f][1], 48 + SHAPE[s][2] + FINISH[f][2]];
  console.assert(quote('coffin', 'chrome').join() === '95,70', 'price adds up');

  const tips = [...form.querySelectorAll('.tips label')], row = form.querySelector('.tips'), bar = $('bar');
  const phone = matchMedia('(max-width:600px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  // on phones every shape and finish is drawn on a tip of its own, with what it adds to the price
  const drawn = [...form.querySelectorAll('.opts input')].map(i => {
    const add = (i.name === 'shape' ? SHAPE : FINISH)[i.value][2];
    i.parentNode.insertAdjacentHTML('beforeend', `<small>${add ? `+$${add}` : ''}</small>`);
    i.insertAdjacentHTML('afterend', '<svg viewBox="30 4 140 296" aria-hidden="true"></svg>');
    return i;
  });

  const paint = () => {
    const n = tips.findIndex(l => l.firstChild.checked), shade = tips[n].firstChild, color = tips[n].style.color;
    $('paint').style.color = $('paint-near').style.color = color;
    drawn.forEach(i => { i.nextSibling.style.color = color; });
    $('shade').textContent = `${shade.dataset.n} ${shade.value}`;
    bar.lastChild.style.transform = `translateX(${n * 100}%)`;
    return n;
  };
  const show = () => {
    const { shape, finish } = form;
    const [min, usd] = quote(shape.value, finish.value);
    form.classList.toggle('matte', finish.value === 'matte');
    form.classList.toggle('chrome', finish.value === 'chrome');
    $('tip-path').setAttribute('d', SHAPE[shape.value][0]);
    $('tip-shine').innerHTML = FINISH[finish.value][0];
    drawn.forEach(i => {
      const s = i.name === 'shape' ? i.value : shape.value, f = i.name === 'finish' ? i.value : finish.value;
      i.nextSibling.innerHTML = `<path d="${SHAPE[s][0]}" fill="currentColor" stroke="#1B1F24" stroke-opacity=".28" stroke-width="3"/>${FINISH[f][0]}`;
    });
    $('sum').innerHTML = `$${usd}<i>, </i><span>1 hour${min % 60 ? ` ${min % 60} minutes` : ''}</span>`;
  };

  // phones: the tips are a row you slide, the one in the middle is on the nails
  const step = () => tips[1].offsetLeft - tips[0].offsetLeft;
  const go = (n, behavior) => row.scrollTo({ left: n * step(), behavior: calm.matches ? 'instant' : behavior });
  let held = false, timer;
  const hold = () => { held = true; clearTimeout(timer); timer = setTimeout(() => { held = false; }, 700); };
  row.addEventListener('scroll', () => {
    if (!phone.matches || held) return;
    const tip = tips[Math.max(0, Math.min(59, Math.round(row.scrollLeft / step())))].firstChild;
    if (tip.checked) return;
    tip.checked = true;
    paint();
    form.classList.add('slid');
  }, { passive: true });

  // the strip of all 60 colours: run a finger along it
  bar.innerHTML = tips.map(l => `<b style="color:${l.style.color}"></b>`).join('') + '<i></i>';
  let from = null, last = 0;
  const at = e => {
    const r = bar.getBoundingClientRect(), n = Math.max(0, Math.min(59, Math.floor((e.clientX - r.left) / r.width * 60)));
    if (tips[n].firstChild.checked) return;
    tips[n].firstChild.checked = true;
    hold();
    paint();
    go(n, 'instant');
    form.classList.add('slid');
    if (!calm.matches && e.timeStamp - last > 70) { navigator.vibrate?.(8); last = e.timeStamp; }
  };
  bar.addEventListener('pointerdown', e => { from = e.clientX; });
  bar.addEventListener('pointermove', e => {
    if (from === null || Math.abs(e.clientX - from) < 5) return;
    from = 1e9;
    at(e);
  });
  bar.addEventListener('click', at);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => bar.addEventListener(t, () => { from = null; }));

  form.addEventListener('change', e => {
    if (e.target.name !== 'shade') return show();
    const n = paint();
    if (phone.matches) { hold(); go(n, 'smooth'); form.classList.add('slid'); }
  });
  form.addEventListener('submit', e => e.preventDefault());
  const fit = () => {
    if (phone.matches) return go(paint(), 'instant');
    form.querySelectorAll('[data-href]').forEach(i => { i.setAttribute('href', i.dataset.href); i.removeAttribute('data-href'); });
  };
  phone.addEventListener('change', fit);
  show();
  paint();
  fit();
})();
