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

  const show = () => {
    const { shape, finish } = form, shade = form.querySelector('[name=shade]:checked');
    const [min, usd] = quote(shape.value, finish.value);
    $('paint').style.color = getComputedStyle(shade.closest('label')).color;
    form.classList.toggle('matte', finish.value === 'matte');
    form.classList.toggle('chrome', finish.value === 'chrome');
    $('tip-path').setAttribute('d', SHAPE[shape.value][0]);
    $('tip-shine').innerHTML = FINISH[finish.value][0];
    $('shade').textContent = `${shade.dataset.n} ${shade.value}`;
    $('sum').textContent = `$${usd}, 1 hour${min % 60 ? ` ${min % 60} minutes` : ''}`;
  };
  form.addEventListener('change', show);
  form.addEventListener('submit', e => e.preventDefault());
  show();
})();
