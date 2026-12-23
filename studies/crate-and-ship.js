const txt = (g, t, x, y, size = 24, a = 'left', c = '#221509', _w = 600) => {
  g.fillStyle = c;
  g.font = `${size}px "Saira Stencil One", sans-serif`;
  g.textAlign = a;
  g.fillText(t, x, y);
};
const { Ship } = Models;
Study({
  title: 'You are paying to ship air',
  look: 'crate',
  width: 1300,
  height: 760,
  lede: 'Carriers bill by weight or by space, whichever is more. A framed work is light and flat, so the packing around it often costs more to move than the art.',
  controls: [
    { key: 'w', label: 'Framed width (inches)', type: 'number', min: 1, max: 400, value: 30 },
    { key: 'h', label: 'Framed height (inches)', type: 'number', min: 1, max: 400, value: 40 },
    { key: 'd', label: 'Framed depth (inches)', type: 'number', min: 0.5, max: 100, value: 2 },
    { key: 'weight', label: 'Weight of each, packed (pounds)', type: 'number', min: 1, max: 5000, value: 45 },
    {
      key: 'pad',
      label: 'Padding on every side',
      min: 1,
      max: 6,
      step: 0.5,
      value: 3,
      show: (v) => `${v} in`,
    },
    { key: 'count', label: 'Works in the crate', min: 1, max: 6, value: 1 },
    {
      key: 'rate',
      label: 'UPS rate',
      options: [
        ['139', 'Daily rate (139)'],
        ['166', 'Retail rate (166)'],
      ],
      value: '139',
    },
  ],
  scenes: [
    { name: 'Small print', set: { w: 16, h: 20, d: 1, weight: 8, count: 1 } },
    { name: 'Set of four', set: { count: 4, weight: 30 } },
    { name: 'Six foot canvas', set: { w: 72, h: 60, d: 2, weight: 60, count: 1 } },
  ],
  model(s) {
    const D = Number(s.rate),
      box = (pad, count) => Ship.stack({ ...s, pad, count, wall: 1 }),
      size = box(s.pad, s.count),
      bill = Ship.billed(size, s.weight * s.count, D),
      one = Ship.billed(box(s.pad, 1), s.weight, D);
    return {
      size,
      bill,
      apart: one.billed * s.count,
      slim: Ship.billed(box(Math.max(1, s.pad - 1), s.count), s.weight * s.count, D),
      girth: Ship.girth(size),
      art: (s.w * s.h * s.d * s.count) / size.reduce((a, b) => a * b, 1),
    };
  },
  headline: (_s, r) =>
    r.bill.billed > r.bill.weight
      ? `It weighs ${r.bill.weight.toLocaleString('en-US')} pounds. You pay for ${r.bill.billed.toLocaleString('en-US')}.`
      : `Weight sets the price: ${r.bill.billed.toLocaleString('en-US')} pounds`,
  facts(s, r) {
    const over = r.girth > 165 || Math.max(...r.size) > 108 || s.weight * s.count > 150;
    return [
      ['Outside of the crate', `${r.size.join(' x ')} in`],
      ['Art as a share of the crate', `${Math.round(r.art * 100)}%`],
      ['With an inch less padding', `${r.slim.billed} pounds`],
      ...(s.count > 1 ? [['Shipped in separate crates', `${r.apart} pounds`]] : []),
      ['Large Package fee', over ? 'Goes by freight instead' : r.bill.why ? `Yes, ${r.bill.why}` : 'No'],
      ['Fits package limits', over ? 'No, it needs freight' : 'Yes'],
    ];
  },
  buttons: [
    {
      text: 'Copy the crate order',
      run(s, r, page) {
        page.copy(
          `Crate for ${s.count} framed ${s.count === 1 ? 'work' : 'works'}, ${s.w} x ${s.h} x ${s.d} in each\nPadding: ${s.pad} in on every side${s.count > 1 ? ', 1 in between works' : ''}\nOutside: ${r.size.join(' x ')} in\nWeight: ${s.weight * s.count} lb, billed as ${r.bill.billed} lb${r.bill.why ? `, plus the UPS Large Package fee (${r.bill.why})` : ''}`,
        );
      },
    },
  ],
  draw(g, w, h, s, r) {
    g.fillStyle = '#ecd2a4';
    g.fillRect(0, 0, w, h);
    const [W, HH, DD] = r.size,
      ax = 0.5,
      ay = 0.26,
      k = Math.min(620 / (W + DD * ax * 2), 620 / (HH + DD * ay * 2)),
      gap = 46,
      X = 60,
      Y = 70 + DD * ay * 2 * k,
      sx = DD * ax * 2 * k,
      sy = DD * ay * 2 * k,
      F = (x, y, z) => [X + x * k + z * (sx / DD), Y + y * k - z * (sy / DD)],
      poly = (p, c, st = '#6b4419') => {
        g.beginPath();
        p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q));
        g.closePath();
        g.fillStyle = c;
        g.fill();
        g.strokeStyle = st;
        g.lineWidth = 2;
        g.stroke();
      };
    // The crate with its front off, so the padding shows.
    poly([F(0, 0, 0), F(0, 0, DD), F(W, 0, DD), F(W, 0, 0)], '#c99a5c');
    poly([F(W, 0, 0), F(W, 0, DD), F(W, HH, DD), F(W, HH, 0)], '#a97b42');
    poly([F(0, 0, 0), F(W, 0, 0), F(W, HH, 0), F(0, HH, 0)], '#b98a4e');
    poly([F(1, 1, 0), F(W - 1, 1, 0), F(W - 1, HH - 1, 0), F(1, HH - 1, 0)], '#f4efe4', '#8d6a3c');
    g.save();
    g.beginPath();
    [F(1, 1, 0), F(W - 1, 1, 0), F(W - 1, HH - 1, 0), F(1, HH - 1, 0)].forEach((q, i) =>
      g[i ? 'lineTo' : 'moveTo'](...q),
    );
    g.clip();
    g.strokeStyle = '#dcd3c0';
    g.lineWidth = 2;
    for (let a = -h; a < w; a += 18) {
      g.beginPath();
      g.moveTo(a, 0);
      g.lineTo(a + h, h);
      g.stroke();
    }
    g.restore();
    const p = (W - s.w) / 2,
      q = (HH - s.h) / 2;
    poly([F(p, q, 0), F(W - p, q, 0), F(W - p, HH - q, 0), F(p, HH - q, 0)], '#2b2018', '#160f0a');
    const f = Math.min(s.w, s.h) * 0.08;
    poly(
      [F(p + f, q + f, 0), F(W - p - f, q + f, 0), F(W - p - f, HH - q - f, 0), F(p + f, HH - q - f, 0)],
      '#a3170f',
      '#160f0a',
    );
    // Two scales: what it weighs and what is billed.
    const bx = 860,
      top = Math.max(r.bill.billed, r.bill.weight),
      H = 440,
      base = 620;
    txt(g, 'Weighs', bx + 80, base + 48, 34, 'center');
    txt(g, 'Billed as', bx + 290, base + 48, 34, 'center');
    [
      [r.bill.weight, '#221509', bx],
      [r.bill.billed, '#a3170f', bx + 210],
    ].forEach(([v, c, x]) => {
      const y = (v / top) * H;
      g.fillStyle = c;
      g.fillRect(x, base - y, 160, y);
      txt(g, `${v.toLocaleString('en-US')} lb`, x + 80, base - y - 20, 42, 'center', c);
    });
    void gap;
  },
  caption:
    'The crate with its lid off. Red is the framed work, the hatched area is padding and tan is the crate.',
  note: 'UPS divides cubic inches by 139 for daily rates and 166 for retail rates in the US. The crate wall is an inch thick. Package limits are 150 pounds, 108 inches long and 165 inches in length plus girth. UPS adds a Large Package fee and bills at least 90 pounds when a box is over 17,280 cubic inches, 110 pounds, 96 inches long or 130 inches in length plus girth. Other fees can apply. Reduce padding only if the shipper and a conservator agree. Rules checked December 2026.',
});
