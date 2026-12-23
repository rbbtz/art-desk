const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/models.js');
test('light: a watercolor at 50 lux for 8 hours reaches its yearly limit in 250 days', () =>
  assert.equal(M.Light.days('very', 50, 8), 250));
test('hang: centers line up, gaps are equal and the row is centered', () => {
  const r = M.Hang.row({
    wall: 144,
    works: [
      { w: 20, h: 24, drop: 3 },
      { w: 30, h: 40, drop: 4 },
    ],
  });
  r.items.forEach((i) => assert.equal((i.top + i.bottom) / 2, 57));
  const [a, b] = r.items;
  assert.ok(Math.abs(b.left - (a.left + a.w) - r.gap) < 1e-9);
  assert.ok(Math.abs(144 - (b.left + b.w) - a.left) < 1e-9);
  assert.equal(a.hook, 57 + 12 - 3);
});
test('sale: every dollar goes to someone', () => {
  for (const who of ['shared', 'gallery', 'artist']) {
    const s = M.Sale.split({ price: 10000, discount: 0.1, share: 0.5, who, costs: 400 });
    assert.ok(Math.abs(s.artist + s.gallery + s.costs - s.paid) < 1e-9);
  }
  assert.equal(M.Sale.split({ price: 10000, discount: 0.1, share: 0.5, who: 'gallery' }).artist, 5000);
  assert.equal(M.Sale.split({ price: 10000, discount: 0.1, share: 0.5, who: 'shared' }).artist, 4500);
  assert.equal(M.Sale.split({ price: 10000, discount: 0.1, share: 0.5, who: 'artist' }).artist, 4000);
});
test('provenance: gaps and the 1933 to 1945 flag', () => {
  const g = M.Provenance.check(
    [
      { from: 1950, to: 2000 },
      { from: 1910, to: 1930 },
    ],
    1905,
    2026,
  );
  assert.deepEqual(
    g.map((x) => [x.from, x.to, x.urgent]),
    [
      [1905, 1910, false],
      [1930, 1950, true],
      [2000, 2026, false],
    ],
  );
  assert.deepEqual(
    M.Provenance.check(
      [
        { from: 1900, to: 1960 },
        { from: 1920, to: 1940 },
      ],
      1900,
      1960,
    ),
    [],
  );
});
test('shipping: space beats weight for a light crate', () => {
  const s = M.Ship.crate({ w: 30, h: 40, d: 2 });
  assert.deepEqual(s, [38, 48, 10]);
  assert.equal(M.Ship.billed(s, 45, 139).billed, 132);
  assert.equal(M.Ship.girth(s), 144);
});
test('shipping: large packages carry a 90 pound minimum', () => {
  assert.equal(M.Ship.billed([38, 48, 10], 45, 139).why, 'over 17,280 cubic inches');
  assert.equal(M.Ship.billed([97, 10, 4], 10, 139).billed, 90);
  assert.equal(M.Ship.billed([24, 28, 9], 8, 139).why, '');
  assert.equal(M.Ship.billed([20, 20, 20], 111, 139).why, 'over 110 pounds');
});
test('turns: enough works to share a year of light', () => {
  assert.equal(M.Light.turns('very', 50, 5), 1);
  assert.equal(M.Light.turns('very', 80, 9), 3);
});
test('balance: the largest work goes near the middle and none are lost', () => {
  const w = [1, 5, 3, 2, 4].map((n) => ({ w: n, h: n })),
    b = M.Hang.balance(w);
  assert.equal(b[2].w, 5);
  assert.deepEqual(b.map((x) => x.w).sort(), [1, 2, 3, 4, 5]);
});
test('a crate for one matches the single crate, and more works add only depth', () => {
  const o = { w: 30, h: 40, d: 2, pad: 3, wall: 1 };
  assert.deepEqual(M.Ship.stack({ ...o, count: 1 }), M.Ship.crate(o));
  const c = M.Ship.stack({ ...o, count: 3 });
  assert.deepEqual(c.slice(0, 2), M.Ship.crate(o).slice(0, 2));
  assert.equal(c[2], 8 + 6 + 2);
});
