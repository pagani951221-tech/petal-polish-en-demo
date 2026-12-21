// Shared nail drawing: shape paths (viewBox x 40–160, y 12–294), colours, finishes.
// Used by the pinned scene (motion.js) and the "Design your set" hand (designer.js).
window.PP = (() => {
  const SHAPES = {
    almond: 'M40 270V140C40 70 82 20 100 12C118 20 160 70 160 140V270C160 302 40 302 40 270Z',
    square: 'M40 270V44Q40 30 54 30H146Q160 30 160 44V270C160 302 40 302 40 270Z',
    oval: 'M40 270V96C40 42 70 22 100 22C130 22 160 42 160 96V270C160 302 40 302 40 270Z',
    coffin: 'M40 270V128L72 20H128L160 128V270C160 302 40 302 40 270Z'
  };
  const COLOURS = {
    petal: { name: 'Petal', c: '#E7B2B8', dark: '#C98790', desc: 'a sheer blush pink' },
    berry: { name: 'Berry', c: '#7A1F48', dark: '#4E0F2C', desc: 'a deep plum berry' },
    latte: { name: 'Latte', c: '#D4AE96', dark: '#B08670', desc: 'a warm milky nude' },
    milk: { name: 'Milk', c: '#F4EEE8', dark: '#D9CFC6', desc: 'a soft milk white' },
    midnight: { name: 'Midnight', c: '#27304A', dark: '#121828', desc: 'an inky midnight blue' }
  };
  let uid = 0;
  // Returns SVG markup (no outer <svg>) for one nail in a 200×310 box.
  const nail = (shape, colour, finish) => {
    const d = SHAPES[shape], k = COLOURS[colour], id = 'n' + (++uid);
    let fill = k.c, defs = `<clipPath id="${id}c"><path d="${d}"/></clipPath>`, over = '';
    if (finish === 'chrome') {
      defs += `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="${k.dark}"/><stop offset=".38" stop-color="${k.c}"/><stop offset=".5" stop-color="#fff"/><stop offset=".62" stop-color="${k.c}"/><stop offset="1" stop-color="${k.dark}"/></linearGradient>`;
      fill = `url(#${id}g)`;
      over = `<rect x="58" y="0" width="12" height="320" fill="#fff" opacity=".7" transform="rotate(10 100 150)"/>`;
    } else if (finish === 'gloss') {
      over = `<path d="M62 250C56 190 58 110 86 50" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="128" cy="78" r="6" fill="#fff" opacity=".6"/>`;
    } else {
      over = `<rect width="200" height="310" fill="#fff" opacity=".1"/>`;
    }
    return `<defs>${defs}</defs><path d="${d}" fill="${fill}"/><g clip-path="url(#${id}c)">${over}<path d="M40 268C70 288 130 288 160 268" stroke="${k.dark}" stroke-opacity=".35" stroke-width="3" fill="none"/></g><path d="${d}" fill="none" stroke="#2B1A22" stroke-opacity=".14" stroke-width="2"/>`;
  };
  const NAMES = { almond: 'Almond', square: 'Square', oval: 'Oval', coffin: 'Coffin', gloss: 'Gloss', matte: 'Matte', chrome: 'Chrome' };
  return { SHAPES, COLOURS, NAMES, nail };
})();
