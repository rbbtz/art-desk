/* The five calculations behind the tools. Pure functions. */
((root) => {
  // Light damage adds up. Limits are lux and lux-hours a year, as published by Museums Galleries Scotland.
  const Light = {
    KINDS: {
      very: ['Very sensitive: watercolors, drawings, prints, textiles, color photographs', 50, 100000],
      moderate: ['Moderately sensitive: oil and tempera paintings, wood, plastics', 200, 450000],
    },
    days: (kind, lux, hours) => Light.KINDS[kind][2] / (lux * hours),
    rest: (kind, lux, hours, days) => (lux * hours * days) / Light.KINDS[kind][2],
  };

  // How many similar works would have to take turns to keep one spot filled all year.
  Light.turns = (kind, lux, hours) => Math.ceil((lux * hours * 365) / Light.KINDS[kind][2] - 1e-9);

  // Hang a row so every picture's center sits on one line. Sizes in inches.
  const Hang = {
    row({ wall, works, center = 57, gap }) {
      const wide = works.reduce((n, w) => n + w.w, 0),
        auto = (wall - wide) / (works.length + 1),
        g = gap ?? auto,
        used = wide + g * (works.length - 1);
      let x = (wall - used) / 2;
      return {
        gap: g,
        margin: x,
        fits: x >= 0 && g >= 0,
        items: works.map((w) => {
          const o = {
            ...w,
            left: x,
            top: center + w.h / 2,
            bottom: center - w.h / 2,
            hook: center + w.h / 2 - (w.drop || 0),
            middle: x + w.w / 2,
          };
          x += w.w + g;
          return o;
        }),
      };
    },
  };

  // Same works, new order: put the largest in the middle and step down toward the ends.
  Hang.balance = (works) => {
    const big = [...works].sort((a, b) => b.w * b.h - a.w * a.h),
      out = [];
    big.forEach((w, i) => (i % 2 ? out.push(w) : out.unshift(w)));
    return out;
  };

  // Who pays for a discount changes what the artist receives.
  const Sale = {
    split({ price, discount, share, who, costs = 0 }) {
      const paid = price * (1 - discount),
        off = price - paid,
        net = who === 'gallery' ? price * share : who === 'artist' ? price * share - off : paid * share;
      const artist = net - costs / 2,
        gallery = paid - net - costs / 2;
      return { paid, off, artist, gallery, costs };
    },
  };

  // Gaps between recorded owners. Any uncertain stretch that touches 1933 to 1945 needs research first.
  const Provenance = {
    check(rows, made, now) {
      const list = rows
        .filter((r) => Number.isFinite(r.from) && Number.isFinite(r.to) && r.to >= r.from)
        .sort((a, b) => a.from - b.from);
      const gaps = [];
      let end = made;
      for (const r of list) {
        if (r.from > end) gaps.push({ from: end, to: r.from });
        end = Math.max(end, r.to);
      }
      if (end < now) gaps.push({ from: end, to: now });
      return gaps.map((g) => ({ ...g, years: g.to - g.from, urgent: g.from < 1945 && g.to > 1933 }));
    },
  };

  // Carriers charge for whichever is greater, the weight or the space. Inches and pounds.
  const Ship = {
    crate({ w, h, d, pad = 3, wall = 1 }) {
      const add = 2 * (pad + wall);
      return [w + add, h + add, d + add].map(Math.ceil);
    },
    billed(size, weight, divisor) {
      const space = Math.ceil((size[0] * size[1] * size[2]) / divisor),
        why = Ship.large(size, weight);
      return {
        space,
        weight: Math.ceil(weight),
        why,
        billed: Math.max(space, Math.ceil(weight), why ? 90 : 0),
      };
    },
    large(size, weight) {
      return size[0] * size[1] * size[2] > 17280
        ? 'over 17,280 cubic inches'
        : Math.max(...size) > 96
          ? 'over 96 inches long'
          : Ship.girth(size) > 130
            ? 'over 130 inches in length plus girth'
            : Math.ceil(weight) > 110
              ? 'over 110 pounds'
              : '';
    },
    girth: (size) => {
      const s = [...size].sort((a, b) => b - a);
      return s[0] + 2 * (s[1] + s[2]);
    },
  };
  // Several flat works in one crate, face to back, with a pad between each.
  Ship.stack = ({ w, h, d, pad, wall = 1, count = 1, between = 1 }) =>
    Ship.crate({ w, h, d: d * count + between * (count - 1), pad, wall });
  const api = { Light, Hang, Sale, Provenance, Ship };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Models = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
