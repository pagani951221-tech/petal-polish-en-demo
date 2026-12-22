// Phones: a tap on a set opens the pictures large. Swipe between them, pinch or double tap to zoom, swipe down or go back to close.
(() => {
  const figs = [...document.querySelectorAll('.wall figure')].sort((a, b) => getComputedStyle(a).order - getComputedStyle(b).order);
  const phone = matchMedia('(max-width:600px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const box = document.createElement('dialog');
  box.className = 'look';
  box.setAttribute('aria-label', 'Sets, large');
  box.innerHTML = '<header><span></span><button type="button">Close</button></header><div class="run"></div><p></p>';
  document.body.append(box);
  const [head, run, text] = box.children;
  let z = 1, now = 0;

  const label = () => {
    const [name, usd, time] = [...figs[now].querySelectorAll('figcaption > *')].map(e => e.firstChild.textContent);
    head.firstChild.textContent = `${now + 1} of ${figs.length}`;
    text.innerHTML = '<b></b><span></span><small></small>';
    [...text.children].forEach((e, i) => { e.textContent = [name, usd, time][i]; });
  };
  // the picture fills the space it has at 1; zooming makes it wider and the slide scrolls
  const size = (one, to, x, y) => {
    const img = one.firstChild, a = img.getBoundingClientRect(), fx = (x - a.left) / a.width, fy = (y - a.top) / a.height;
    const k = Math.min(one.clientWidth / img.naturalWidth, one.clientHeight / img.naturalHeight);
    z = Math.max(1, Math.min(4, to));
    img.style.width = img.naturalWidth * k * z + 'px';
    one.classList.toggle('big', z > 1.01);
    const b = img.getBoundingClientRect();
    one.scrollLeft += b.left + fx * b.width - x;
    one.scrollTop += b.top + fy * b.height - y;
    return [a, img.getBoundingClientRect()];
  };
  const reset = one => { const r = one.getBoundingClientRect(); size(one, 1, r.left, r.top); };

  const open = n => {
    if (!run.children.length) figs.forEach(f => {
      const one = document.createElement('div'), img = new Image();
      one.className = 'one';
      img.alt = f.querySelector('img').alt;
      img.onload = () => reset(one);
      img.src = f.querySelector('img').src;
      one.append(img);
      run.append(one);
      touch(one);
    });
    now = n;
    label();
    box.showModal();
    [...run.children].forEach(o => o.firstChild.naturalWidth && reset(o));
    run.scrollTo({ left: n * run.clientWidth, behavior: 'instant' });
    history.pushState({ look: 1 }, '');
  };
  const shut = () => { if (box.open) { box.close(); figs[now].scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' }); } };
  const leave = () => (history.state?.look ? history.back() : shut());
  addEventListener('popstate', shut);
  box.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  head.lastChild.addEventListener('click', leave);
  run.addEventListener('scroll', () => {
    const n = Math.round(run.scrollLeft / run.clientWidth);
    if (n === now || !figs[n]) return;
    reset(run.children[now]);
    now = n;
    label();
  }, { passive: true });

  const touch = one => {
    let far = 0, z0 = 1, start = null, down = 0, tap = 0;
    const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    one.addEventListener('touchstart', e => {
      const t = e.touches;
      if (t.length === 2) { e.preventDefault(); far = gap(t); z0 = z; start = null; } else start = { x: t[0].clientX, y: t[0].clientY, at: e.timeStamp };
      down = 0;
    }, { passive: false });
    one.addEventListener('touchmove', e => {
      const t = e.touches;
      if (t.length === 2 && far) {
        e.preventDefault();
        size(one, z0 * gap(t) / far, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
      } else if (start && z < 1.02) {
        const dx = t[0].clientX - start.x, dy = t[0].clientY - start.y;
        if (!down && dy > 8 && dy > Math.abs(dx) * 1.3) down = 1;
        if (down) { e.preventDefault(); down = Math.max(1, dy); box.style.transform = `translateY(${down}px)`; }
      }
    }, { passive: false });
    one.addEventListener('touchend', e => {
      if (e.touches.length) return;
      far = 0;
      if (down) {
        const fast = down / (e.timeStamp - start.at) > .5;
        box.style.transform = '';
        if (down > 110 || (down > 40 && fast)) return leave();
        if (!calm.matches) box.animate([{ transform: `translateY(${down}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' });
        return;
      }
      if (!start) return;
      const t = e.changedTouches[0];
      if (Math.hypot(t.clientX - start.x, t.clientY - start.y) > 12) return;
      if (e.timeStamp - tap > 300) { tap = e.timeStamp; return; }
      tap = 0;
      const [a, b] = size(one, z > 1.02 ? 1 : 2.5, t.clientX, t.clientY);
      if (!calm.matches) one.firstChild.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  };

  figs.forEach((f, n) => {
    const img = f.querySelector('img');
    const role = () => { if (phone.matches) { img.tabIndex = 0; img.setAttribute('role', 'button'); } else { img.removeAttribute('tabindex'); img.removeAttribute('role'); } };
    role();
    phone.addEventListener('change', role);
    img.addEventListener('click', () => phone.matches && open(n));
    img.addEventListener('keydown', e => { if (phone.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(n); } });
  });
})();
