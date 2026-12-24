const txt = (g, t, x, y, size = 24, a = 'left', c = '#111111', w = 600) => {
  g.fillStyle = c;
  g.font = `${w} ${size}px "Hanken Grotesk", sans-serif`;
  g.textAlign = a;
  g.fillText(t, x, y);
};
const { Hang } = Models,
  eighth = (v) => {
    const e = Math.round(v * 8),
      w = Math.floor(e / 8),
      f = e % 8,
      s = { 1: '1/8', 2: '1/4', 3: '3/8', 4: '1/2', 5: '5/8', 6: '3/4', 7: '7/8' }[f];
    return `${w}${s ? ` ${s}` : ''} in`;
  };
const parse = (t) =>
    t
      .split(/\n|;|,/)
      .map((l) => (l.match(/[\d.]+/g) || []).map(Number))
      .filter((a) => a.length >= 2 && a[0] > 0 && a[1] > 0)
      .map(([w, h, drop]) => ({ w, h, drop: drop || 0 })),
  write = (l) => l.map((i) => `${i.w}x${i.h}x${i.drop}`).join(', ');
const C = ['#ff4f2e', '#00c26e', '#ffdf3d', '#1f35ff', '#00c26e', '#ff8fc0'];
let held = null;
Study({
  title: 'Where does the nail go?',
  look: 'tape',
  width: 1400,
  height: 760,
  lede: 'Type the sizes, get the nail positions. Every picture lines up through its center, which is how most museums and galleries hang a row.',
  controls: [
    {
      key: 'unit',
      label: 'Show nail positions in',
      options: [
        ['in', 'Inches'],
        ['cm', 'Centimeters'],
      ],
      value: 'in',
    },
    { key: 'wall', label: 'Wall width (inches)', type: 'number', min: 12, max: 5000, value: 180 },
    { key: 'center', label: 'Center height (inches)', min: 48, max: 66, value: 57, show: (v) => `${v} in` },
    {
      key: 'works',
      label: 'Works: width x height x wire drop, separated by commas',
      type: 'text',
      value: '20x24x3, 30x40x4, 16x20x2.5, 24x30x3',
    },
    { key: 'even', label: 'Spread them across the whole wall', value: false },
    { key: 'gap', label: 'Space between works', min: 2, max: 24, value: 8, show: (v) => `${v} in` },
    { key: 'sofa', label: 'Show a sofa', value: false },
  ],
  model(s) {
    const works = parse(s.works),
      say = (v) => (s.unit === 'cm' ? `${(v * 2.54).toFixed(1)} cm` : eighth(v));
    return {
      say,
      works,
      ...(works.length
        ? Hang.row({ wall: s.wall, works, center: s.center, gap: s.even ? undefined : s.gap })
        : { items: [], fits: true, gap: 0, margin: 0 }),
    };
  },
  drag: true,
  redraw: true,
  click(s, x, _y, r, first) {
    const k = Math.min(1400 / s.wall, 690 / 104),
      at = (x * 1400 - (1400 - s.wall * k) / 2) / k;
    if (first) {
      held = r.items.findIndex((i) => at >= i.left && at <= i.left + i.w);
      return false;
    }
    if (held < 0) return false;
    const to = r.items.findIndex((i) => at >= i.left && at <= i.left + i.w);
    if (to < 0 || to === held) return false;
    const l = r.works.slice(),
      [m] = l.splice(held, 1);
    l.splice(to, 0, m);
    s.works = write(l);
    held = to;
    return true;
  },
  headline: (_s, r) =>
    !r.items.length
      ? 'Enter at least one work, such as 20x24x3'
      : r.fits
        ? `First nail: ${r.say(r.items[0].middle)} from the left, ${r.say(r.items[0].hook)} up`
        : `These works are ${r.say(Math.abs(r.margin * 2 || r.gap))} too wide for the wall`,
  facts: (_s, r) =>
    r.items.length && r.fits
      ? [
          ['Space between works', r.say(r.gap)],
          ['Space at each end', r.say(r.margin)],
          ['Highest edge', r.say(Math.max(...r.items.map((i) => i.top)))],
          ['Lowest edge', r.say(Math.min(...r.items.map((i) => i.bottom)))],
        ]
      : [],
  buttons: [
    {
      text: 'Largest in the middle',
      run(s, r, page) {
        s.works = write(Hang.balance(r.works));
        page.controls();
        page.update();
      },
    },
    {
      text: 'Print the nail sheet',
      run() {
        window.print();
      },
    },
  ],
  more(_s, r, el) {
    if (!r.items.length || !r.fits) return [];
    const t = el('table', {});
    t.append(
      el(
        'tr',
        {},
        ...['Work', 'Nail from the left wall', 'Nail from the floor', 'Nail to next nail', 'Bottom edge'].map(
          (x) => el('th', { text: x }),
        ),
      ),
    );
    r.items.forEach((i, k) =>
      t.append(
        el(
          'tr',
          {},
          ...[
            `${k + 1}. ${i.w} x ${i.h} in`,
            r.say(i.middle),
            r.say(i.hook),
            r.items[k + 1] ? r.say(r.items[k + 1].middle - i.middle) : '',
            r.say(i.bottom),
          ].map((x) => el('td', { text: x })),
        ),
      ),
    );
    return [el('h2', { text: 'Nail positions' }), t];
  },
  draw(g, w, h, s, r) {
    const k = Math.min(w / s.wall, (h - 70) / 104),
      X0 = (w - s.wall * k) / 2,
      base = h - 56,
      X = (v) => X0 + v * k,
      Y = (v) => base - v * k;
    g.fillStyle = '#d6ccff';
    g.fillRect(0, 0, w, base);
    g.fillStyle = '#ffffff';
    g.fillRect(X0, 0, s.wall * k, base);
    g.fillStyle = '#fff';
    g.fillRect(X0, base - 16, s.wall * k, 16);
    g.fillStyle = '#fff27a';
    g.fillRect(0, base, w, 56);
    g.strokeStyle = '#ffdf3d';
    g.lineWidth = 2;
    for (let a = 0; a < w; a += 110) {
      g.beginPath();
      g.moveTo(a, base);
      g.lineTo(a - 34, h);
      g.stroke();
    }
    if (s.sofa) {
      const c = s.wall / 2;
      g.fillStyle = '#1f35ff';
      g.beginPath();
      g.roundRect(X(c - 42), Y(34), 84 * k, 26 * k, 14);
      g.fill();
      g.fillStyle = '#1f35ff';
      g.beginPath();
      g.roundRect(X(c - 46), Y(24), 92 * k, 19 * k, 12);
      g.fill();
    }
    const px = X(s.wall) - 15 * k;
    if (r.margin > 26) {
      g.fillStyle = '#111111';
      g.beginPath();
      g.arc(px, Y(62), 4.6 * k, 0, 7);
      g.fill();
      g.beginPath();
      g.roundRect(px - 8.5 * k, Y(56), 17 * k, 29 * k, 5 * k);
      g.fill();
      g.fillRect(px - 6 * k, Y(30), 5.2 * k, 30 * k);
      g.fillRect(px + 0.8 * k, Y(30), 5.2 * k, 30 * k);
    }
    // The blue chalk line an art handler snaps across the wall.
    g.strokeStyle = '#1f35ff';
    g.lineWidth = 2.5;
    g.setLineDash([3, 5]);
    g.beginPath();
    g.moveTo(X0, Y(s.center));
    g.lineTo(X(s.wall), Y(s.center));
    g.stroke();
    g.setLineDash([]);
    r.items.forEach((i, n) => {
      g.fillStyle = 'rgba(0,0,0,.14)';
      g.fillRect(X(i.left) + 6, Y(i.top) + 8, i.w * k, i.h * k);
      g.fillStyle = '#111111';
      g.fillRect(X(i.left), Y(i.top), i.w * k, i.h * k);
      const m = Math.min(i.w, i.h) * 0.07 * k;
      g.fillStyle = '#fff';
      g.fillRect(X(i.left) + m, Y(i.top) + m, i.w * k - 2 * m, i.h * k - 2 * m);
      const q = m * 2.6;
      g.fillStyle = C[n % 6];
      g.fillRect(X(i.left) + q, Y(i.top) + q, i.w * k - 2 * q, i.h * k - 2 * q);
      g.fillStyle = C[(n + 2) % 6];
      g.beginPath();
      g.arc(X(i.middle), Y(s.center), Math.min(i.w, i.h) * 0.2 * k, n, n + Math.PI);
      g.fill();
      g.strokeStyle = '#1f35ff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X(i.middle) - 11, Y(i.hook));
      g.lineTo(X(i.middle) + 11, Y(i.hook));
      g.moveTo(X(i.middle), Y(i.hook) - 11);
      g.lineTo(X(i.middle), Y(i.hook) + 11);
      g.stroke();
      txt(g, n + 1, X(i.middle), Y(i.bottom) + 30, 23, 'center', '#1f35ff');
    });
  },
  caption:
    'The blue line is the shared center, and each blue cross is a nail. Drag a work sideways to change the order. The figure is 5 feet 7 inches tall.',
  note: 'Wire drop is the distance from the top of the frame down to the wire when it is pulled up tight. Measure it on each frame. A center of 57 inches is a common gallery standard, and some museums hang a little higher or lower. Results round to an eighth of an inch or a millimeter.',
});
