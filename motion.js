// Petal & Polish motion: intro (once per session), reveals, pinned Shape·Colour·Finish scene,
// lightbox, desktop cursor + magnetic buttons. Scroll work writes only transform/opacity in one rAF.
(() => {
  const R = document.documentElement;
  R.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- lightbox (works with or without motion) ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img');
  $$('.zoomable').forEach(b => b.addEventListener('click', () => {
    lbImg.src = b.dataset.full; lbImg.alt = b.getAttribute('aria-label').replace('Enlarge photo: ', '');
    lb.showModal();
  }));
  $('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

  /* ---------- nail layers for the pinned scene: one SVG per state, cross-faded ---------- */
  const { nail, NAMES, COLOURS } = window.PP;
  const STATES = [
    ['almond', 'petal', 'gloss'], ['square', 'petal', 'gloss'], ['oval', 'petal', 'gloss'], ['coffin', 'petal', 'gloss'],
    ['coffin', 'berry', 'gloss'], ['coffin', 'latte', 'gloss'], ['coffin', 'milk', 'gloss'], ['coffin', 'midnight', 'gloss'],
    ['almond', 'berry', 'gloss'], ['almond', 'berry', 'matte'], ['almond', 'berry', 'chrome']
  ];
  const PHASE = i => (i < 4 ? 0 : i < 8 ? 1 : 2);
  const stack = $('#nl-stack'), label = $('#nl-label');
  stack.innerHTML = STATES.map(s => `<svg class="nl" viewBox="0 0 200 310">${nail(...s)}</svg>`).join('');
  const layers = $$('.nl', stack);
  const labelOf = ([s, c, f]) => `${NAMES[s]} · ${COLOURS[c].name} · ${NAMES[f]}`;

  const heroIn = () => $$('.hero .lines, .hero .reveal').forEach(e => e.classList.add('in'));
  const reveals = $$('.lines, .reveal');
  if (RM || !('IntersectionObserver' in window)) {
    reveals.forEach(e => e.classList.add('in')); R.classList.remove('pre');
    layers.forEach((l, i) => l.style.opacity = i === STATES.length - 1 ? 1 : 0);
    label.textContent = labelOf(STATES[STATES.length - 1]);
    return;
  }

  /* ---------- intro: only the first visit in this tab session ---------- */
  if (!R.classList.contains('seen')) {
    try { sessionStorage.setItem('pp-intro', '1'); } catch (e) {}
    setTimeout(() => {
      R.classList.add('go');
      setTimeout(heroIn, 380);
      setTimeout(() => R.classList.remove('pre', 'go'), 1000);
    }, 2150);
  } else { R.classList.remove('pre'); heroIn(); }

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.closest('.hero')) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  reveals.forEach(e => io.observe(e));

  /* ---------- scroll scenes ---------- */
  const bar = $('.progress i'), nav = $('.nav'), heroImg = $('.hero-img img');
  const craft = $('.craft'), words = $$('.craft-words .w'), steps = $$('.cs'), cps = $$('.cp');
  const N = STATES.length;
  const lastOp = new Array(N).fill(-1);
  let M = {}, lastIdx = -1, lastPhase = 0, queued = false;

  const measure = () => {
    const y = scrollY, vh = innerHeight;
    const r = craft.getBoundingClientRect();
    M = { vh, max: R.scrollHeight - vh, top: r.top + y, h: craft.offsetHeight };
    frame();
  };

  const frame = () => {
    queued = false;
    const y = scrollY, vh = M.vh;
    bar.style.transform = `scaleX(${clamp(y / M.max)})`;
    nav.classList.toggle('scrolled', y > 8);
    if (y < vh * 1.3) heroImg.style.transform = `translate3d(0,${y * .08}px,0) scale(${1.1 - clamp(y / vh) * .1})`;

    const t = y - M.top, len = M.h - vh;
    if (t > -vh && t < len + vh) {
      const p = clamp(t / len), f = Math.min(N - 1, p * (N - 1) * 1.08); // small hold on the last state
      for (let i = 0; i < N; i++) {
        const d = f - i, op = +clamp(1 - Math.abs(d) * 1.6).toFixed(3);
        if (op === lastOp[i] && (op === 0 || op === 1)) continue;
        lastOp[i] = op;
        const l = layers[i];
        l.style.opacity = op;
        // outgoing nail lifts and tilts away, incoming rises from below
        l.style.transform = op ? `translate3d(0,${(-d * 14).toFixed(1)}%,0) rotate(${(-d * 8).toFixed(1)}deg) scale(${(.86 + .14 * op).toFixed(3)})` : '';
      }
      const idx = Math.min(N - 1, Math.round(f));
      if (idx !== lastIdx) { label.textContent = labelOf(STATES[idx]); lastIdx = idx; }
      const ph = PHASE(idx);
      if (ph !== lastPhase) {
        words[lastPhase].classList.remove('on'); steps[lastPhase].classList.remove('on');
        words[ph].classList.add('on'); steps[ph].classList.add('on'); lastPhase = ph;
      }
      // photos: each phase pushes a new photo in from far away; the previous one sinks back
      cps.forEach((el, i) => {
        const a = i ? ease(clamp((p - i * .34 + .07) / .18)) : 1;
        const b = i < 2 ? ease(clamp((p - (i + 1) * .34 + .07) / .18)) : 0;
        el.style.opacity = a;
        el.style.transform = `translate3d(${(-b * 9).toFixed(2)}%,${((1 - a) * 18).toFixed(2)}%,0) rotate(${((1 - a) * 7 - b * 4).toFixed(2)}deg) scale(${(1.25 - .25 * a - .1 * b).toFixed(3)})`;
      });
    }
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(measure));
  addEventListener('load', measure);
  measure();

  /* ---------- desktop only: cursor + magnetic buttons ---------- */
  if (!FINE) return;
  const cur = $('.cursor'), dot = $('.c-dot'), ring = $('.c-ring');
  let mx = -100, my = -100, rx = -100, ry = -100, running = false;
  const loop = () => {
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(loop); else running = false;
  };
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    cur.classList.remove('hide');
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  $$('.zoomable').forEach(el => {
    el.addEventListener('pointerenter', () => cur.classList.add('big'));
    el.addEventListener('pointerleave', () => cur.classList.remove('big'));
  });
  $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transition = 'background-color .3s, transform .2s';
      b.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px,0)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'background-color .3s, transform .7s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; });
  });
})();
