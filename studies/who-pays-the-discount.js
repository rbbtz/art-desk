const txt = (g, t, x, y, size = 24, a = 'left', c = '#1f2a52', w = 600) => {
  g.fillStyle = c;
  g.font = `${w} ${size}px "Courier Prime", sans-serif`;
  g.textAlign = a;
  g.fillText(t, x, y);
};
const { Sale } = Models,
  m = (x) => `${x < 0 ? '\u2212' : ''}$${Math.abs(Math.round(x)).toLocaleString('en-US')}`,
  WHO = [
    ['shared', 'Split it', '#ffffff'],
    ['gallery', 'Gallery pays', '#fff3a8'],
    ['artist', 'Artist pays', '#ffd3dc'],
  ];
const CLAUSE = {
  shared: 'Any discount is taken from the price before it is divided between the artist and the gallery.',
  gallery: "Any discount comes out of the gallery's share. The artist is paid on the full price.",
  artist: "Any discount comes out of the artist's share. The gallery is paid on the full price.",
};
Study({
  title: 'Who pays for the discount?',
  look: 'carbon',
  width: 1300,
  height: 700,
  lede: 'A collector asks for ten percent off. Who gives it up is often settled after the sale, when it is hardest to discuss. See all three answers first.',
  controls: [
    { key: 'price', label: 'Price ($)', type: 'number', min: 1, max: 1e9, value: 12000 },
    { key: 'discount', label: 'Discount', min: 0, max: 40, value: 10, show: (v) => `${v}%` },
    { key: 'share', label: "Artist's share", min: 30, max: 80, step: 5, value: 50, show: (v) => `${v}%` },
    {
      key: 'costs',
      label: 'Framing and shipping, split evenly ($)',
      type: 'number',
      min: 0,
      max: 1e8,
      value: 600,
    },
    {
      key: 'pays',
      label: 'Collector pays in',
      min: 1,
      max: 12,
      value: 1,
      show: (v) => (v === 1 ? 'One payment' : `${v} payments`),
    },
    { key: 'who', label: 'Put on top', options: WHO.map(([k, n]) => [k, n]), value: 'shared' },
  ],
  scenes: [
    { name: 'Small print', set: { price: 800, costs: 120 } },
    { name: 'Large painting', set: { price: 60000, costs: 3500 } },
    { name: 'Museum discount, 20%', set: { discount: 20 } },
  ],
  model: (s) =>
    Object.fromEntries(
      WHO.map(([who, name]) => [
        who,
        {
          name,
          ...Sale.split({
            price: s.price,
            discount: s.discount / 100,
            share: s.share / 100,
            who,
            costs: s.costs,
          }),
        },
      ]),
    ),
  headline: (s, r) =>
    s.discount === 0
      ? 'With no discount, there is nothing to settle'
      : `The artist gets ${m(r.artist.artist)} or ${m(r.gallery.artist)}, depending on one sentence`,
  facts: (s, r) => [
    ['The collector pays', m(r.shared.paid)],
    ['Discount', m(r.shared.off)],
    ['At stake for the artist', m(r.gallery.artist - r.artist.artist)],
    ...(s.pays > 1 ? [['Each payment to the artist', m(r[s.who].artist / s.pays)]] : []),
  ],
  buttons: [
    {
      text: 'Copy the sentence to agree on',
      run(s, _r, page) {
        page.copy(CLAUSE[s.who], 'Sentence copied');
      },
    },
  ],
  more: (s, _r, el) => [
    el('h2', { text: 'The sentence' }),
    el('p', { className: 'clause', text: CLAUSE[s.who] }),
  ],
  draw(g, w, h, s, r) {
    g.fillStyle = '#c3cddc';
    g.fillRect(0, 0, w, h);
    const order = [...WHO].sort((a, b) => (a[0] === s.who ? 1 : 0) - (b[0] === s.who ? 1 : 0)),
      sheet = 372;
    // Three copies of one invoice, side by side, with the chosen copy raised.
    WHO.forEach(([who, name, col], i) => {
      const on = who === s.who,
        x = 46 + i * 416,
        y = on ? 34 : 66,
        q = r[who];
      g.fillStyle = 'rgba(31,42,82,.18)';
      g.fillRect(x + 7, y + 9, sheet, 580);
      g.fillStyle = col;
      g.fillRect(x, y, sheet, 580);
      g.fillStyle = '#c3cddc';
      for (let k = 0; k < 9; k++) {
        g.beginPath();
        g.arc(x + 24 + k * 40.5, y + 16, 7, 0, 7);
        g.fill();
      }
      g.strokeStyle = '#1f2a52';
      g.lineWidth = on ? 5 : 1.5;
      g.strokeRect(x, y, sheet, 580);
      txt(g, name, x + 26, y + 82, 38, 'left', '#1f2a52', 700);
      const rows = [
        ['Price', m(s.price)],
        [`Discount ${s.discount}%`, m(-q.off)],
        ['Buyer pays', m(q.paid)],
        ['Shared costs', m(-s.costs)],
      ];
      rows.forEach(([a, b], k) => {
        const Y = y + 146 + k * 52;
        txt(g, a, x + 26, Y, 25, 'left', '#1f2a52', 400);
        txt(g, b, x + sheet - 26, Y, 25, 'right', '#1f2a52', 400);
        g.strokeStyle = '#9fb0d0';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x + 26, Y + 16);
        g.lineTo(x + sheet - 26, Y + 16);
        g.stroke();
      });
      txt(g, 'To the gallery', x + 26, y + 372, 25, 'left', '#1f2a52', 400);
      txt(g, m(q.gallery), x + sheet - 26, y + 372, 25, 'right', '#1f2a52', 700);
      g.fillStyle = '#1f2a52';
      g.fillRect(x + 26, y + 400, sheet - 52, 4);
      txt(g, 'To the artist', x + 26, y + 452, 29, 'left', '#1f2a52', 700);
      txt(g, m(q.artist), x + sheet - 26, y + 526, 62, 'right', '#c0392b', 700);
    });
    void order;
  },
  caption: 'The same sale written up three ways. Costs are taken out evenly before each side is paid.',
  note: 'Terms vary by gallery and belong in the consignment agreement, along with the largest discount allowed without asking the artist. This leaves out sales tax and is not legal or tax advice.',
});
