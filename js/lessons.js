/* Lessons for + − × ÷. Each returns { steps, build(), apply(objs, step) }.
   Options let word problems reuse them with their own nouns, names and objects. */
window.Lessons = (() => {
  const { C, place, floor, label, mat, person, item, line, lineW, rows, later, plural, arrive, leave, startAt, tree } = U;
  // where an item waits before it arrives (apples hang on a tree; others wait off-stage)
  const waitAt = (tr, kind, i, n, t, side) => (kind === 'apple' && tr) ? { ...tr.spots(n)[i] } : startAt(kind, t, side);
  const at = (e, t, extra = {}) => place(e, { ...t, ry: e._ry || 0, ...extra });
  const glowCount = (list, start = 300, gap = 140) => list.forEach((e, i) => later(() => e.classList.add('glow'), start + i * gap));
  const clearMarks = list => list.forEach(e => e.classList.remove('glow', 'out'));

  // ---------- addition: a + b ----------
  function add(o) {
    const { a, b, kind = 'cube', noun = 'blocks', nameA, nameB } = o;
    const [colorA, colorB] = [o.colorA || U.PAIR[kind]?.[0] || C.yellow, o.colorB || U.PAIR[kind]?.[1] || C.blue];
    const s = a + b, nA = plural(a, noun), nB = plural(b, noun), nS = plural(s, noun);
    return {
      span: Math.max(kind === 'apple' ? 1000 : 860, 2 * (270 + lineW(Math.max(a, b)) / 2 + 80), lineW(s) + 240),
      steps: o.steps || [
        { say: nameA ? `${nameA} has ${a} ${nA}.` : `Here are ${a} ${nA}.`, eq: [`${a}`] },
        { say: nameB ? `${nameB} adds ${b} more ${nB}.` : `Here come ${b} more ${nB}.`, eq: [`${a} + ${b}`] },
        { say: s > 10 ? 'Push them together into one line. The first row makes a ten.' : 'Push them together into one line.', eq: [`${a} + ${b}`] },
        { say: `Count them all: ${a} + ${b} = ${s}. That’s ${s} ${nS}!`, eq: [`${a} + ${b} = ${s}`] },
      ],
      build() {
        floor();
        const r = { A: [], B: [] };
        const fw = n => Math.max(240, lineW(n) + 44), fd = n => (Math.ceil(n / 10) - 1) * 78 + 70;
        r.matA = mat(fw(a), fd(a), '#FFF1C7'); r.matB = mat(fw(b), fd(b), '#DCEBFF');
        for (let i = 0; i < a; i++) r.A.push(item(kind, colorA));
        for (let i = 0; i < b; i++) r.B.push(item(kind, colorB));
        if (nameA) r.pA = person(colorA, '#5B3A29', nameA);
        if (nameB) r.pB = person(colorB, '#3B2414', nameB);
        if (kind === 'apple') { r.trA = tree(-250, -210); r.trB = tree(250, -210); }
        r.lA = label(`${a}`); r.lB = label(`+ ${b}`); r.ans = label(`${s} ${nS}!`, 'big');
        return r;
      },
      pre(r) { this.apply(r, -1); },
      apply(r, k) {
        clearMarks([...r.A, ...r.B]);
        const together = k >= 2;
        place(r.matA, { x: -270, z: -(Math.ceil(a / 10) - 1) * 39, o: together ? 0 : 1 });
        place(r.matB, { x: 270, z: -(Math.ceil(b / 10) - 1) * 39, o: k >= 1 && !together ? 1 : 0, s: k >= 1 ? 1 : .8 });
        if (r.pA) place(r.pA, { x: r.trA ? -390 : -270, z: r.trA ? -60 : -150, o: together ? .35 : 1 });
        if (r.pB) place(r.pB, { x: r.trB ? 390 : 270, z: r.trB ? -60 : -150, o: k <= 0 ? 0 : together ? .35 : 1 });
        if (r.trA) { place(r.trA, { x: -250, z: -210, o: together ? 0 : 1 }); place(r.trB, { x: 250, z: -210, o: together ? 0 : 1 }); }
        r.A.forEach((e, i) => {
          const t = together ? line(i, s, 0, 20) : line(i, a, -270, 0);
          if (k < 0) place(e, waitAt(r.trA, kind, i, a, t, -1));
          else if (k === 0) arrive(e, kind, t, i * 150, -1);
          else at(e, t, { d: together ? i * 60 : 0 });
        });
        r.B.forEach((e, i) => {
          const t = together ? line(a + i, s, 0, 20) : line(i, b, 270, 0);
          if (k <= 0) place(e, waitAt(r.trB, kind, i, b, t, 1));
          else if (k === 1) arrive(e, kind, t, i * 150, 1);
          else at(e, t, { d: 500 + a * 60 + i * 60 });
        });
        place(r.lA, { x: -270 + (nameA ? 90 : 0), y: nameA ? 150 : 95, z: 0, o: k === 0 || k === 1 ? 1 : 0, d: k === 0 ? 600 + a * 150 : 0 });
        place(r.lB, { x: 270 + (nameB ? 90 : 0), y: nameB ? 150 : 95, z: 0, o: k === 1 ? 1 : 0, d: k === 1 ? 600 + b * 150 : 0 });
        place(r.ans, { x: 0, y: 120, z: 20, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 400 + s * 180 : 0 });
        if (k === 3) glowCount([...r.A, ...r.B], 300, 180);
      },
    };
  }

  // ---------- subtraction: take away (a − b) or compare (how many more) ----------
  function sub(o) {
    const { a, b, kind = 'cube', noun = 'blocks', mode = 'take', nameA, nameB, awayTo } = o;
    const color = o.color || (kind === 'cube' ? C.mint : U.PAIR[kind]?.[0] || C.mint);
    const d = a - b, nA = plural(a, noun), nD = plural(d, noun);
    if (mode === 'compare') return compare(o);
    const WW = lineW(a) + 110 + lineW(b) + 40, HX = -WW / 2 + lineW(a) / 2, TX = WW / 2 - (lineW(b) + 40) / 2;
    return {
      span: Math.max(940, WW + 260),
      steps: o.steps || [
        { say: nameA ? `${nameA} has ${a} ${nA}.` : `Start with ${a} ${nA}.`, eq: [`${a}`] },
        { say: `Take away ${b}. These ${b} are leaving.`, eq: [`${a} − ${b}`] },
        { say: awayTo ? `The ${b} go to ${awayTo}.` : `Move the ${b} away.`, eq: [`${a} − ${b}`] },
        { say: `Count what’s left: ${a} − ${b} = ${d}. ${d} ${nD} left!`, eq: [`${a} − ${b} = ${d}`] },
      ],
      build() {
        floor();
        const r = { A: [] };
        r.tray = mat(lineW(b) + 40, (Math.ceil(b / 10) - 1) * 78 + 64, '#FFE0E0');
        for (let i = 0; i < a; i++) r.A.push(item(kind, color));
        if (nameA) r.pA = person(C.blue, '#3B2414', nameA);
        if (awayTo) r.pB = person(C.coral, '#2B1A10', awayTo.replace(/^(her|his|their|the)\s+/i, '').replace(/^./, c => c.toUpperCase()));
        if (kind === 'apple') r.tr = tree(HX, -230);
        r.lA = label(`${a}`); r.lB = label(`− ${b}`); r.ans = label(`${d} left!`, 'big');
        return r;
      },
      pre(r) { this.apply(r, -1); },
      apply(r, k) {
        clearMarks(r.A);
        const swimAway = kind === 'fish';
        if (r.tr) place(r.tr, { x: HX, z: -230 });
        place(r.tray, { x: TX, z: 40 - (Math.ceil(b / 10) - 1) * 39, o: k >= 1 && !swimAway ? 1 : 0, s: k >= 1 ? 1 : .8 });
        if (r.pA) place(r.pA, { x: HX - lineW(a) / 2 - 80, z: -60 });
        if (r.pB) place(r.pB, { x: TX, z: -110, o: k >= 1 ? 1 : 0 });
        r.A.forEach((e, i) => {
          const leaving = i >= d, home = line(i, a, HX, 20), tray = { ...line(i - d, b, TX, 40), y: 9 };
          if (k < 0) place(e, waitAt(r.tr, kind, i, a, home, -1));
          else if (k === 0) arrive(e, kind, home, i * 140, -1);
          else if (leaving && k >= 2) {
            if (swimAway) leave(e, kind, home, (i - d) * 150, 1);          // fish swim off-stage
            else if (kind === 'kitten' || kind === 'ball') arrive(e, kind, tray, (i - d) * 220, -1); // hop / roll over
            else at(e, tray, { d: (i - d) * 160 });
          }
          else at(e, { ...home, y: leaving && k === 1 ? 26 : 0 }, { d: leaving && k === 1 ? (i - d) * 80 : 0 });
          if (leaving && k >= 1) e.classList.add('out');
        });
        place(r.lA, { x: HX, y: 100, z: 0, o: k === 0 ? 1 : 0, d: k === 0 ? 600 + a * 140 : 0 });
        place(r.lB, { x: swimAway ? TX + 30 : TX, y: 100, z: 40, o: k === 1 || k === 2 ? 1 : 0 });
        place(r.ans, { x: HX, y: 120, z: 20, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 400 + d * 180 : 0 });
        if (k === 3) glowCount(r.A.slice(0, d), 300, 180);
      },
    };
  }

  function compare(o) {
    const { a, b, kind = 'cube', noun = 'blocks', nameA = 'Group A', nameB = 'Group B' } = o;
    const [colorA, colorB] = [o.colorA || U.PAIR[kind]?.[0] || C.blue, o.colorB || U.PAIR[kind]?.[1] || C.orange];
    const d = a - b;
    const sp = Math.min(44, 760 / a);
    const rowX = (i, n) => (i - (a - 1) / 2) * sp;
    return {
      span: Math.max(800, a * sp + 420),
      steps: o.steps || [
        { say: `${nameA} has ${a} ${plural(a, noun)}.`, eq: [`${a}`] },
        { say: `${nameB} has ${b} ${plural(b, noun)}. Line them up under ${nameA}’s.`, eq: [`${a}`, `${b}`] },
        { say: `Match them up, one for one. ${b} pairs match.`, eq: [`${a} − ${b}`] },
        { say: `The ones without a partner are the extras: ${a} − ${b} = ${d}. ${nameA} has ${d} more!`, eq: [`${a} − ${b} = ${d}`] },
      ],
      build() {
        floor();
        const r = { A: [], B: [] };
        for (let i = 0; i < a; i++) r.A.push(item(kind, colorA));
        for (let i = 0; i < b; i++) r.B.push(item(kind, colorB));
        r.pA = person(colorA, '#3B2414', nameA); r.pB = person(colorB, '#5B3A29', nameB);
        r.lA = label(`${a}`); r.lB = label(`${b}`); r.ans = label(`${d} more!`, 'big');
        return r;
      },
      pre(r) { this.apply(r, -1); },
      apply(r, k) {
        clearMarks([...r.A, ...r.B]);
        const x0 = rowX(0);
        place(r.pA, { x: x0 - 90, z: -60 });
        place(r.pB, { x: x0 - 90, z: 90, o: k >= 1 ? 1 : 0 });
        r.A.forEach((e, i) => {
          const t = { x: rowX(i), z: -40 };
          if (k < 0) place(e, startAt(kind, t, -1)); else if (k === 0) arrive(e, kind, t, i * 90, -1); else at(e, t, { s: k >= 2 && i < b ? .85 : 1 });
          e.classList.toggle('paired', k >= 2 && i < b);
        });
        r.B.forEach((e, i) => {
          const t = { x: rowX(i), z: 70 };
          if (k <= 0) place(e, startAt(kind, t, 1)); else if (k === 1) arrive(e, kind, t, i * 110, 1); else at(e, t, { s: .85 });
          e.classList.toggle('paired', k >= 2);
        });
        place(r.lA, { x: rowX(a - 1) + 50, y: 60, z: -40, o: k === 0 || k === 1 ? 1 : 0, d: k === 0 ? 400 + a * 90 : 0 });
        place(r.lB, { x: rowX(b - 1) + 40, y: 30, z: 110, o: k === 1 ? 1 : 0 });
        place(r.ans, { x: (rowX(b) + rowX(a - 1)) / 2, y: 120, z: -40, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 400 + d * 140 : 0 });
        if (k === 3) glowCount(r.A.slice(b));
      },
    };
  }

  // ---------- multiplication: g groups of e ----------
  function mul(o) {
    const { g, e, kind = 'cube', noun = 'blocks', groupNoun = 'groups', unit = '' } = o;
    const color = o.color || (kind === 'cube' ? C.coral : U.PAIR[kind]?.[0] || C.coral);
    const t = g * e, per = e <= 5 ? e : e > 6 ? 4 : 3;
    const cols = Math.min(g, 3), prow = Math.ceil(g / cols);
    const pw = per * 40 + 24, pd = (Math.ceil(e / per) - 1) * 76 + 64;
    const plateXY = i => ({ x: ((i % cols) - (cols - 1) / 2) * (pw + 60), z: (Math.floor(i / cols) - (prow - 1) / 2) * (pd + 50) });
    const sum = Array(g).fill(e).join(' + ');
    const arrSp = Math.min(40, 820 / e);
    return {
      span: Math.max(640, cols * (pw + 60) + 120, e * arrSp + 200),
      steps: o.steps || [
        { say: `There are ${g} ${groupNoun}.`, eq: [] },
        { say: `Each one has ${e} ${plural(e, noun)}. That’s ${g} groups of ${e}.`, eq: g <= 6 ? [sum] : [`${g} groups of ${e}`], hold: 3600 + g * 450 + e * 90 },
        { say: `Line the groups up in rows: ${g} rows of ${e}.`, eq: [`${g} × ${e}`] },
        { say: `Skip-count the rows to find the total: ${g} × ${e} = ${t}.`, eq: [`${g} × ${e} = ${t}`], hold: 4600 + g * 500 },
      ],
      build() {
        floor();
        const r = { plates: [], items: [], rowLabels: [] };
        for (let i = 0; i < g; i++) r.plates.push(mat(pw, pd, '#FFE7D1'));
        for (let i = 0; i < t; i++) r.items.push(item(kind, color));
        r.eachL = []; for (let i = 0; i < g; i++) r.eachL.push(label(`${unit}${e}`, 'small'));
        for (let i = 0; i < g; i++) r.rowLabels.push(label(`${unit}${(i + 1) * e}`, 'small'));
        r.ans = label(`${unit}${t}${unit ? '' : ' ' + plural(t, noun)}!`, 'big');
        return r;
      },
      pre(r) { this.apply(r, -1); },
      apply(r, k) {
        clearMarks(r.items);
        r.plates.forEach((p, i) => place(p, { ...plateXY(i), o: k <= 1 ? 1 : 0, s: k <= 1 ? 1 : .9, d: k === 0 ? i * 120 : 0 }));
        r.items.forEach((it, n) => {
          const gi = Math.floor(n / e), j = n % e, P = plateXY(gi);
          const inPlate = rows(j, e, per, P.x, P.z, 40, 76);
          if (k <= 0) place(it, startAt(kind, inPlate, -1));
          else if (k === 1) arrive(it, kind, inPlate, gi * 450 + j * 90, -1);
          else at(it, { x: (j - (e - 1) / 2) * arrSp, z: (gi - (g - 1) / 2) * 80 }, { d: n * 30 });
        });
        r.eachL.forEach((l, i) => place(l, { ...plateXY(i), y: 70, o: k === 1 ? 1 : 0, d: k === 1 ? 600 + i * 450 + e * 90 : 0 }));
        r.rowLabels.forEach((l, i) => place(l, { x: ((e - 1) / 2) * arrSp + 56, y: 30, z: (i - (g - 1) / 2) * 80, o: k === 3 ? 1 : 0, d: k === 3 ? 300 + i * 500 : 0 }));
        place(r.ans, { x: 0, y: 140 + g * 6, z: 0, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 600 + g * 500 : 0 });
        if (k === 3) for (let gi = 0; gi < g; gi++) later(() => r.items.slice(gi * e, gi * e + e).forEach(x => x.classList.add('glow')), 300 + gi * 500);
      },
    };
  }

  // ---------- division: share t into g groups ----------
  function div(o) {
    const { t, g, kind = 'cube', noun = 'blocks', groupNoun = 'groups' } = o;
    const color = o.color || (kind === 'cube' ? C.violet : U.PAIR[kind]?.[0] || C.violet);
    const q = t / g;
    const per = Math.min(q, g >= 5 ? 2 : g >= 4 ? 3 : 4);
    const pw = per * 40 + 24, pd = (Math.ceil(q / per) - 1) * 76 + 64;
    const gap = 60;
    const plateX = i => (i - (g - 1) / 2) * (pw + gap);
    return {
      span: Math.max(820, g * pw + (g - 1) * gap + 260),
      steps: o.steps || [
        { say: `We have ${t} ${plural(t, noun)} to share.`, eq: [`${t}`] },
        { say: `Make ${g} equal ${groupNoun}.`, eq: [`${t} ÷ ${g}`] },
        { say: `Share them out one at a time, like dealing cards.`, eq: [`${t} ÷ ${g}`], hold: 3400 + t * 170 },
        { say: `Each group gets ${q}: ${t} ÷ ${g} = ${q}.`, eq: [`${t} ÷ ${g} = ${q}`] },
      ],
      build() {
        floor();
        const r = { plates: [], items: [], each: [] };
        for (let i = 0; i < g; i++) r.plates.push(mat(pw, pd, '#ECE6FF'));
        for (let i = 0; i < t; i++) r.items.push(item(kind, color));
        for (let i = 0; i < g; i++) r.each.push(label(`${q}`));
        r.lt = label(`${t}`); r.ans = label(o.ansText || `${q} each!`, 'big');
        return r;
      },
      pre(r) { this.apply(r, -1); },
      apply(r, k) {
        clearMarks(r.items);
        r.plates.forEach((p, i) => place(p, { x: plateX(i), z: 130, o: k >= 1 ? 1 : 0, s: k >= 1 ? 1 : .7, d: k === 1 ? i * 150 : 0 }));
        r.items.forEach((it, n) => {
          const pile = rows(n, t, Math.min(t, 8), 0, -170, 40, 76);
          if (k < 0) place(it, startAt(kind, pile, -1));
          else if (k === 0) arrive(it, kind, pile, n * 90, -1);
          else if (k === 1) at(it, pile);
          else { const gi = n % g, j = Math.floor(n / g); at(it, rows(j, q, per, plateX(gi), 130, 40, 76), { d: n * 170 }); }
        });
        place(r.lt, { x: 0, y: 110, z: -170, o: k === 0 || k === 1 ? 1 : 0, d: k === 0 ? 600 + t * 90 : 0 });
        r.each.forEach((l, i) => place(l, { x: plateX(i), y: 85, z: 130, o: k === 3 ? 1 : 0, d: k === 3 ? i * 200 : 0 }));
        place(r.ans, { x: 0, y: 190, z: 0, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 300 + g * 200 : 0 });
        if (k === 3) glowCount(r.items.filter((_, n) => n % g === 0), 200, 120);
      },
    };
  }

  return { add, sub, mul, div };
})();
