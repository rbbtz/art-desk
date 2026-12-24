const txt = (g, t, x, y, size = 24, a = 'left', c = '#111111', w = 600) => {
  g.fillStyle = c;
  g.font = `${w} ${size}px "Hanken Grotesk", sans-serif`;
  g.textAlign = a;
  g.fillText(t, x, y);
};
const { Light } = Models,
  K = Object.entries(Light.KINDS);
Study({
  title: 'How long can it stay on the wall?',
  look: 'lit',
  width: 1300,
  height: 820,
  lede: 'Light fades works on paper, and the damage adds up. Conservators treat it as a yearly allowance. Spend it all in one exhibition and the work goes back in the dark.',
  controls: [
    { key: 'kind', label: 'Type of work', options: K.map(([k, v]) => [k, v[0]]), value: 'very' },
    { key: 'lux', label: 'Light level', min: 10, max: 300, step: 5, value: 80, show: (v) => `${v} lux` },
    { key: 'hours', label: 'Hours lit each day', min: 1, max: 24, value: 9 },
    { key: 'days', label: 'Days on view', min: 1, max: 365, value: 180 },
    {
      key: 'spent',
      label: 'Already used this year',
      min: 0,
      max: 100,
      step: 5,
      value: 0,
      show: (v) => (v ? `${v}% of the allowance` : 'Nothing'),
    },
  ],
  scenes: [
    { name: 'Museum print room', set: { kind: 'very', lux: 50, hours: 8, days: 90 } },
    { name: 'Bright gallery', set: { kind: 'very', lux: 200, hours: 8, days: 42 } },
    { name: 'Living room wall', set: { kind: 'very', lux: 150, hours: 14, days: 365 } },
  ],
  model: (s) => ({
    limit: (Light.days(s.kind, s.lux, s.hours) * (100 - s.spent)) / 100,
    used: Light.rest(s.kind, s.lux, s.hours, s.days) + s.spent / 100,
    max: Light.KINDS[s.kind][1],
    turns: Light.turns(s.kind, s.lux, s.hours),
  }),
  mood(b, s) {
    const t = Math.min(1, s.lux / 300);
    b.style.setProperty('--bg', `hsl(54 100% ${Math.round(90 - 32 * t)}%)`);
  },
  headline: (s, r) =>
    r.used >= 2
      ? `${s.days} days uses ${r.used.toFixed(1)} years of light`
      : `${s.days} days uses ${Math.round(r.used * 100)}% of a year's light`,
  facts: (s, r) => [
    ['Days until the yearly limit', r.limit >= 365 ? 'All year' : Math.floor(r.limit)],
    [
      'Rest in the dark afterward',
      r.used > s.days / 365 ? `${Math.max(0, Math.round(r.used * 365 - s.days))} days` : 'None needed',
    ],
    ['Works to rotate to fill this spot all year', r.turns],
    ['Brightest level advised', `${r.max} lux${s.lux > r.max ? ', and yours is over' : ''}`],
  ],
  buttons: [
    {
      text: 'Copy the loan condition',
      run(s, r, page) {
        page.copy(
          `Light: no more than ${Math.min(s.lux, r.max)} lux, ${s.hours} hours a day, for up to ${r.limit >= 365 ? 365 : Math.floor((Light.days(s.kind, Math.min(s.lux, r.max), s.hours) * (100 - s.spent)) / 100)} days. Yearly limit ${Light.KINDS[s.kind][2].toLocaleString('en-US')} lux-hours.`,
        );
      },
    },
  ],
  draw(g, w, h, s, r) {
    const t = Math.min(1, s.lux / 300),
      wall = 470;
    g.fillStyle = '#1f35ff';
    g.fillRect(0, 0, w, wall);
    // The lamp throws a flat cone that gets lighter as the level goes up.
    g.fillStyle = `hsl(54 100% ${Math.round(58 + 34 * t)}%)`;
    g.beginPath();
    g.moveTo(w / 2 - 34, 50);
    g.lineTo(w / 2 + 34, 50);
    g.lineTo(w / 2 + 330, wall);
    g.lineTo(w / 2 - 330, wall);
    g.fill();
    g.fillStyle = '#111111';
    g.fillRect(w / 2 - 150, 0, 300, 12);
    g.fillStyle = '#111111';
    g.beginPath();
    g.moveTo(w / 2 - 24, 12);
    g.lineTo(w / 2 + 24, 12);
    g.lineTo(w / 2 + 34, 52);
    g.lineTo(w / 2 - 34, 52);
    g.fill();
    // The picture loses color as the light adds up.
    const fade = Math.min(0.85, r.used * 0.22),
      mix = (a) => `rgb(${a.map((v) => Math.round(v + (236 - v) * fade)).join(',')})`,
      X = w / 2 - 180,
      Y = 96;
    g.fillStyle = '#111111';
    g.fillRect(X - 26, Y - 26, 412, 332);
    g.fillStyle = '#ffffff';
    g.fillRect(X - 12, Y - 12, 384, 304);
    g.save();
    g.beginPath();
    g.rect(X + 24, Y + 20, 312, 240);
    g.clip();
    g.fillStyle = mix([143, 208, 255]);
    g.fillRect(X, Y, 380, 300);
    g.fillStyle = mix([255, 79, 46]);
    g.beginPath();
    g.arc(X + 262, Y + 84, 34, 0, 7);
    g.fill();
    g.fillStyle = mix([31, 53, 255]);
    g.beginPath();
    g.moveTo(X, Y + 180);
    g.quadraticCurveTo(X + 110, Y + 80, X + 210, Y + 176);
    g.quadraticCurveTo(X + 280, Y + 120, X + 380, Y + 180);
    g.lineTo(X + 380, Y + 300);
    g.lineTo(X, Y + 300);
    g.fill();
    g.fillStyle = mix([0, 194, 110]);
    for (let k = 0; k < 9; k++) {
      g.beginPath();
      g.ellipse(X + 40 + k * 36, Y + 226 + (k % 3) * 10, 21, 12, 0.3, 0, 7);
      g.fill();
    }
    g.restore();
    // One year, day by day.
    const L = 60,
      W = w - 120,
      y0 = 560,
      H = 96,
      D = (d) => L + (d / 365) * W,
      ok = Math.max(0, Math.min(s.days, Math.floor(r.limit)));
    g.fillStyle = '#fff';
    g.fillRect(0, wall, w, h - wall);
    g.fillStyle = '#111111';
    g.fillRect(L, y0, W, H);
    g.fillStyle = '#ffdf3d';
    g.fillRect(L, y0, D(ok) - L, H);
    if (s.days > ok) {
      g.fillStyle = '#ff4f2e';
      g.fillRect(D(ok), y0, D(s.days) - D(ok), H);
    }
    for (let m = 0; m <= 12; m += 3) {
      txt(
        g,
        m ? `Month ${m}` : 'Opening',
        m === 12 ? L + W : D((m * 365) / 12),
        y0 + H + 42,
        26,
        m === 0 ? 'left' : m === 12 ? 'right' : 'center',
      );
    }
    txt(g, `${Math.round(ok)} days within the allowance`, L, y0 - 22, 28, 'left', '#111111', 700);
    if (s.days > ok)
      txt(g, `${Math.round(s.days - ok)} days past it`, L + W, y0 - 22, 28, 'right', '#b32a10', 700);
    txt(g, `${(s.lux * s.hours * s.days).toLocaleString('en-US')} lux-hours in this show`, L, h - 34, 28);
  },
  caption:
    'Yellow days are within the yearly allowance, red days are past it and dark days are in storage. The picture fades to show the idea, not a measured rate.',
  note: 'Uses the limits published by Museums Galleries Scotland: 50 lux and 100,000 lux-hours a year for very sensitive works, 200 lux and 450,000 for moderately sensitive ones. Other guides set stricter limits. Staying under slows fading and does not stop it, so a conservator should decide for any real work.',
});
