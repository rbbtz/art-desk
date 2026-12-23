const txt = (g, t, x, y, size = 24, a = 'left', c = '#2a1a0e', _w = 600) => {
  g.fillStyle = c;
  g.font = `${size}px "Special Elite", sans-serif`;
  g.textAlign = a;
  g.fillText(t, x, y);
};
const { Provenance } = Models;
const parse = (t) =>
  t
    .split('\n')
    .map((l) => {
      const y = l.match(/\b(1[0-9]{3}|20[0-9]{2})\b/g) || [];
      return {
        who: l.replace(/[,;:]?\s*\b(1[0-9]{3}|20[0-9]{2})\b.*$/, '').trim() || 'Unnamed owner',
        from: Number(y[0]),
        to: Number(y[1] || y[0]),
      };
    })
    .filter((r) => r.from);
const SAMPLE =
    'The artist, 1912 to 1914\nPrivate collection, Vienna, 1914 to 1936\nDealer, Zurich, 1948 to 1951\nPrivate collection, New York, 1951 to 1998\nCurrent owner, 2003 to 2026',
  ASK = [
    'Sale and auction catalogs from those years',
    'Stock numbers, stamps and labels on the back of the work',
    'Exhibition catalogs that name a lender',
    'Dealer records and family letters',
  ];
const report = (_s, r) =>
  [
    'Ownership history',
    ...r.rows.map((o) => `- ${o.who}, ${o.from} to ${o.to}`),
    '',
    r.gaps.length ? 'Years to research' : 'No gaps between recorded owners',
    ...[...r.gaps]
      .sort((a, b) => b.urgent - a.urgent || b.years - a.years)
      .map(
        (g) =>
          `- ${g.from} to ${g.to} (${g.years} ${g.years === 1 ? 'year' : 'years'})${g.urgent ? ', touches 1933 to 1945' : ''}`,
      ),
    '',
    'Where to look',
    ...ASK.map((a) => `- ${a}`),
  ].join('\n');
Study({
  title: 'What the ownership history leaves out',
  look: 'verso',
  width: 1300,
  height: 640,
  lede: 'A provenance lists who owned a work. The important part is often the years it skips, above all between 1933 and 1945, when many collections in Europe were stolen or sold under pressure.',
  controls: [
    { key: 'made', label: 'Year the work was made', type: 'number', min: 1000, max: 2100, value: 1912 },
    { key: 'now', label: 'Check up to', type: 'number', min: 1000, max: 2100, value: 2026 },
  ],
  extra: () => ({ text: SAMPLE }),
  restore: (r) => (typeof r.text === 'string' ? { text: r.text.slice(0, 4000) } : {}),
  model(s) {
    const rows = parse(s.text);
    return { rows, gaps: Provenance.check(rows, s.made, s.now) };
  },
  headline(_s, r) {
    const u = r.gaps.filter((g) => g.urgent);
    return !r.rows.length
      ? 'Add an owner and the years they had it'
      : u.length
        ? `Research ${u[0].from} to ${u[0].to} first`
        : r.gaps.length
          ? `${r.gaps.length} ${r.gaps.length === 1 ? 'gap' : 'gaps'}, none touching 1933 to 1945`
          : 'No gaps between recorded owners';
  },
  facts: (s, r) => [
    ...r.gaps.map((g) => [
      `${g.from} to ${g.to}`,
      `${g.years} ${g.years === 1 ? 'year' : 'years'} missing${g.urgent ? ', high priority' : ''}`,
    ]),
    [
      'Years accounted for',
      `${Math.round((1 - r.gaps.reduce((n, g) => n + g.years, 0) / Math.max(1, s.now - s.made)) * 100)}%`,
    ],
  ],
  buttons: [
    {
      text: 'Copy the research list',
      run(s, r, page) {
        page.copy(report(s, r));
      },
    },
    {
      text: 'Download it',
      run(s, r, page) {
        page.save('provenance-research.txt', 'text/plain', `${report(s, r)}\n`);
      },
    },
  ],
  more(s, _r, el, update) {
    const old = document.getElementById('owners');
    if (old) {
      if (old.value !== s.text && document.activeElement !== old) old.value = s.text;
      return [...document.querySelector('.more').children];
    }
    const t = el('textarea', { id: 'owners', value: s.text, rows: 7 });
    t.oninput = () => {
      s.text = t.value;
      update();
    };
    return [
      el(
        'div',
        { className: 'papers' },
        el(
          'div',
          {},
          el('label', { htmlFor: 'owners', text: 'Owners, one per line, with the years they had the work' }),
          t,
        ),
        el(
          'div',
          {},
          el('h2', { text: 'Where to look for a missing owner' }),
          el('ul', {}, ...ASK.map((a) => el('li', { text: a }))),
        ),
      ),
    ];
  },
  draw(g, w, h, s, r) {
    // The back of a canvas: stretcher bars, raw linen and a label for each owner.
    g.fillStyle = '#d9c39a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,90,50,.13)';
    g.lineWidth = 1;
    for (let a = 0; a < w; a += 7) {
      g.beginPath();
      g.moveTo(a, 0);
      g.lineTo(a, h);
      g.stroke();
    }
    for (let a = 0; a < h; a += 7) {
      g.beginPath();
      g.moveTo(0, a);
      g.lineTo(w, a);
      g.stroke();
    }
    g.fillStyle = '#9a7443';
    g.fillRect(0, 0, w, 46);
    g.fillRect(0, h - 46, w, 46);
    g.fillRect(0, 0, 46, h);
    g.fillRect(w - 46, 0, 46, h);
    g.fillStyle = '#87632f';
    for (const [x, y] of [
      [46, 46],
      [w - 46, 46],
      [46, h - 46],
      [w - 46, h - 46],
    ]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (x < 100 ? -46 : 46), y + (y < 100 ? -46 : 46));
      g.lineWidth = 3;
      g.strokeStyle = '#6d4f24';
      g.stroke();
    }
    const a = s.made,
      b = Math.max(a + 1, s.now),
      X = (y) => 84 + ((y - a) / (b - a)) * (w - 168),
      line = 410;
    const p = Math.max(a, 1933),
      q = Math.min(b, 1945);
    if (q > p) {
      g.fillStyle = 'rgba(143,16,32,.2)';
      g.fillRect(X(p), 60, X(q) - X(p), h - 120);
      txt(g, '1933 to 1945', (X(p) + X(q)) / 2, 92, 23, 'center', '#6f0a17');
    }
    g.fillStyle = '#2a1a0e';
    g.fillRect(84, line, w - 168, 4);
    const span = b - a,
      step = span > 300 ? 100 : span > 160 ? 50 : span > 70 ? 20 : 10;
    for (let y = Math.ceil(a / step) * step; y <= b; y += step) {
      g.fillRect(X(y) - 1, line, 3, 16);
      txt(g, y, Math.min(w - 90, X(y)), line + 48, 24, 'center');
    }
    r.rows.forEach((o, i) => {
      if (o.to < a || o.from > b) return;
      const x0 = X(Math.max(a, o.from)),
        x1 = Math.max(x0 + 8, X(Math.min(b, o.to)));
      g.fillStyle = ['#2f5d62', '#7a4b2a'][i % 2];
      g.fillRect(x0, line - 26, x1 - x0 - 2, 26);
      const lw = 266,
        lx = Math.max(60, Math.min(w - lw - 60, (x0 + x1) / 2 - lw / 2)),
        ly = 102 + (i % 3) * 92;
      g.save();
      g.translate(lx + lw / 2, ly + 42);
      g.rotate((((i * 37) % 7) - 3) * 0.008);
      g.strokeStyle = '#2a1a0e';
      g.lineWidth = 1.5;
      g.fillStyle = ['#fbf6e6', '#e8efe9', '#f6e7c4'][i % 3];
      g.fillRect(-lw / 2, -42, lw, 86);
      g.strokeRect(-lw / 2 + 5, -37, lw - 10, 76);
      g.font = '20px "Special Elite", serif';
      const fits = (t) => g.measureText(t).width <= lw - 24,
        rows = [''];
      o.who.split(/\s+/).forEach((word) => {
        const k = rows.length - 1,
          both = `${rows[k]} ${word}`.trim();
        if (!rows[k] || fits(both)) rows[k] = both;
        else rows.push(word);
      });
      const two = rows.slice(0, 2).map((t, k) => {
        let c = k === 1 && rows.length > 2 ? `${t}...` : t;
        while (!fits(c) && c.length > 4) c = `${c.slice(0, -4).trimEnd()}...`;
        return c;
      });
      two.forEach((t, k) => txt(g, t, 0, (two.length > 1 ? -14 : -3) + k * 23, 20, 'center'));
      txt(g, `${o.from} to ${o.to}`, 0, two.length > 1 ? 32 : 23, 20, 'center', '#5a3f1a');
      g.restore();
    });
    r.gaps.forEach((o) => {
      const x0 = X(o.from),
        x1 = X(o.to);
      g.strokeStyle = o.urgent ? '#8f1020' : '#4a3320';
      g.lineWidth = o.urgent ? 5 : 3;
      g.setLineDash([9, 7]);
      g.strokeRect(x0, line - 30, Math.max(6, x1 - x0), 30);
      g.setLineDash([]);
      if (o.urgent) txt(g, `Missing ${o.years} years`, (x0 + x1) / 2, line + 92, 28, 'center', '#8f1020');
    });
  },
  caption:
    'Each label is a recorded owner. Dashed stretches are missing years, and red ones touch 1933 to 1945.',
  note: 'The sample history is invented. A gap does not mean a work was stolen, and a full history does not prove it was not. The 1998 Washington Principles ask museums to research works that may have been taken by the Nazis and to publish what they find.',
});
