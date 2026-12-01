/* Word problems: textbook library, two custom multi-step scenes, and a parser that
   turns a typed problem into a scene recipe. In the full product an AI model writes the
   recipe from the uploaded textbook page; this prototype uses keyword rules. */
window.Word = (() => {
  const { C, place, floor, label, mat, person, item, box, obj, later, rnd, reseed, arrive, leave } = U;
  const SRC = 'Bridges in Mathematics Grade 3 Practice Book';

  // ---------- custom scene: Sara's baseball cards (p. 111) ----------
  function saraScene() {
    const padX = [-300, 0, 300], cc = [C.mint, C.violet, C.orange];
    return {
      span: 1080,
      steps: [
        { say: 'Sara has 3 cousins. Each cousin has some baseball cards for her.', eq: [] },
        { say: 'Each cousin gives Sara 5 packs. That’s 3 groups of 5.', eq: ['5 + 5 + 5'] },
        { say: 'Put all the packs together: 3 rows of 5 makes 15 packs.', eq: ['5 × 3 = 15'] },
        { say: 'Sara gives 2 packs to her brother. Take 2 away.', eq: ['5 × 3 = 15', '15 − 2'] },
        { say: 'Count what’s left. Sara has 13 packs!', eq: ['(5 × 3) − 2 = 13'], hold: 6000 },
      ],
      build() {
        const o = { pads: [], cousins: [], packs: [], fives: [] };
        floor();
        for (let c = 0; c < 3; c++) {
          o.pads.push(mat(190, 120, U.shade(cc[c], 1.25)));
          o.cousins.push(person(cc[c], '#5B3A29', 'Cousin ' + (c + 1)));
          o.fives.push(label('5'));
        }
        o.sara = person(C.blue, '#3B2414', 'Sara'); o.bro = person(C.coral, '#2B1A10', 'Brother');
        for (let c = 0; c < 3; c++) for (let j = 0; j < 5; j++) o.packs.push(item('pack', cc[c]));
        o.l15 = label('15 packs'); o.lminus = label('− 2'); o.answer = label('13 packs!', 'big');
        return o;
      },
      apply(o, k) {
        o.pads.forEach((p, c) => place(p, { x: padX[c], z: -170 }));
        o.cousins.forEach((p, c) => place(p, { x: padX[c] - 60, y: 8, z: -200 }));
        place(o.sara, { x: -340, z: 90 });
        place(o.bro, { x: 330, z: 90, o: k >= 3 ? 1 : .35 });
        o.packs.forEach((p, i) => {
          const c = Math.floor(i / 5), j = i % 5;
          p.classList.remove('glow');
          if (k === 0) place(p, { x: padX[c] + 20 + (j - 2) * 32, y: 180, z: -150, s: .2, o: 0 });
          else if (k === 1) place(p, { x: padX[c] + 20 + (j - 2) * 32, y: 8, z: -150, d: c * 420 + j * 110 });
          else if (k >= 3 && i >= 13) place(p, { x: 370 + (i - 13.5) * 34, z: 150, d: (i - 13) * 200 });
          else place(p, { x: (j - 2) * 46, z: 20 + c * 62, d: (c * 5 + j) * 70 });
          if (k === 4 && i < 13) later(() => p.classList.add('glow'), 300 + i * 120);
        });
        o.fives.forEach((l, c) => place(l, { x: padX[c] + 20, y: 75, z: -150, o: k === 1 ? 1 : 0, d: k === 1 ? 900 + c * 420 : 0 }));
        place(o.l15, { x: 0, y: 140, z: 60, o: k === 2 ? 1 : 0, d: k === 2 ? 1300 : 0 });
        place(o.lminus, { x: 330, y: 175, z: 110, o: k === 3 ? 1 : 0, d: k === 3 ? 700 : 0 });
        place(o.answer, { x: 0, y: 150, z: 60, o: k === 4 ? 1 : 0, s: k === 4 ? 1 : .6, d: k === 4 ? 1900 : 0 });
      },
    };
  }

  // ---------- custom scene: pet shop fish (p. 111 challenge) ----------
  function fishScene() {
    return {
      span: 1300,
      steps: [
        { say: 'The pet shop got 84 fish. Here they come: 8 rows of ten, plus 4 more.', eq: ['84 = 80 + 4'], hold: 6200 },
        { say: 'They sold 34 fish right away: 3 rows of ten and 4 ones swim out of the shop.', eq: ['84 − 34 = 50'], hold: 5000 },
        { say: 'Now share the 50 fish that are left between 2 tanks, one at a time.', eq: ['84 − 34 = 50', '50 ÷ 2'], hold: 7600 },
        { say: 'Each tank has 25 fish!', eq: ['(84 − 34) ÷ 2 = 25'] },
      ],
      build() {
        const o = { fish: [], tags: [] };
        floor();
        o.board = obj(); box(o.board, 500, 310, 14, '#EAF1FF', { radius: 10 });
        for (let i = 0; i < 84; i++) o.fish.push(item('fish', i >= 80 ? C.orange : C.blue));
        for (let r = 0; r < 9; r++) o.tags.push(label(r < 8 ? '10' : '4', 'small'));
        o.bin = obj(); const bf = box(o.bin, 130, 70, 100, C.coral, { radius: 8, noTop: true });
        bf.innerHTML = '<div style="font:700 22px/70px Fredoka,system-ui,sans-serif;color:#fff;text-align:center">SOLD</div>';
        o.tanks = [0, 1].map(() => {
          const t = obj(); box(t, 250, 200, 110, C.blue, { frontBg: 'rgba(79,163,247,.14)', backBg: 'rgba(79,163,247,.22)', sideBg: 'rgba(79,163,247,.2)', topBg: 'rgba(255,255,255,.2)' });
          for (const f of t.children) f.style.border = '2px solid rgba(255,255,255,.7)';
          return t;
        });
        o.l84 = label('84 fish'); o.lsold = label('34 sold → swim away'); o.l50 = label('50 ÷ 2');
        o.l25 = [label('25 fish', 'big'), label('25 fish', 'big')];
        reseed(7); o.binPos = o.fish.map(() => ({ x: 450 + (rnd() - .5) * 90, y: 30 + rnd() * 50, z: 40 + (rnd() - .5) * 70 }));
        return o;
      },
      pre(o) { this.apply(o, -1); },
      apply(o, k) {
        const rowY = r => 300 - r * 31;
        place(o.board, { z: -40, o: k <= 1 ? 1 : 0, s: k <= 1 ? 1 : .9 });
        o.tags.forEach((t, r) => place(t, { x: -290, y: rowY(r) - 8, z: -30, o: k === 0 || (k === 1 && r < 5) ? 1 : 0, d: k === 0 ? 2600 : 0 }));
        place(o.bin, { o: 0 });
        o.tanks.forEach((t, i) => place(t, { x: i ? 215 : -215, o: k >= 2 ? 1 : 0, s: k >= 2 ? 1 : .7, d: k >= 2 ? i * 150 : 0 }));
        let kept = 0;
        o.fish.forEach((f, i) => {
          const r = Math.floor(i / 10), col = i % 10, sold = r >= 5;
          const onBoard = { x: (col - 4.5) * 44, y: rowY(r) - 22, z: -26 };
          f.classList.remove('inTank');
          if (k < 0) place(f, { ...onBoard, x: onBoard.x - 1100, ry: 180 });                 // waiting off-stage
          else if (k === 0) arrive(f, 'fish', { ...onBoard, ry: 180 }, r * 320 + col * 45, -1); // swim in, row by row
          else if (sold) {
            if (k === 1) leave(f, 'fish', onBoard, (i - 50) * 45, 1);                       // sold fish swim out
            else place(f, { ...onBoard, x: onBoard.x + 1000, ry: 180 });
          } else if (k === 1) place(f, { ...onBoard, ry: 180 });
          else {
            const n = kept, tank = n % 2, idx = Math.floor(n / 2), c = idx % 5, rr = Math.floor(idx / 5);
            const inTank = { x: (tank ? 215 : -215) + (c - 2) * 44 + (rr % 2 ? 10 : -10), y: 18 + rr * 35, z: 0, ry: tank ? 180 : 0 };
            if (k === 2) arrive(f, 'fish', inTank, 500 + n * 90, tank ? -1 : 1); else place(f, inTank);
            f.classList.add('inTank');
          }
          if (!sold) kept++;
        });
        place(o.l84, { x: 330, y: 300, z: -30, o: k === 0 ? 1 : 0, d: k === 0 ? 3400 : 0 });
        place(o.lsold, { x: 400, y: 200, z: 40, o: k === 1 ? 1 : 0, d: k === 1 ? 600 : 0 });
        place(o.l50, { y: 285, o: k === 2 ? 1 : 0, d: k === 2 ? 600 : 0 });
        o.l25.forEach((l, i) => place(l, { x: i ? 215 : -215, y: 270, o: k === 3 ? 1 : 0, s: k === 3 ? 1 : .6, d: k === 3 ? 300 + i * 250 : 0 }));
        o.board.parentNode.classList.toggle('swim', k >= 2);
      },
    };
  }

  // ---------- textbook library ----------
  const LIB = [
    { id: 'marbles', title: 'Lucia’s marbles', level: 'Add', color: '#FFE08A', page: 64,
      text: 'Lucia had 12 marbles. Her sister gave her 4 more. How many marbles does Lucia have now?',
      recipe: { op: 'add', a: 12, b: 4, object: 'marble', names: ['Lucia', 'Her sister'] },
      make: () => Lessons.add({ a: 12, b: 4, kind: 'ball', noun: 'marbles', colorA: C.blue, colorB: C.orange, nameA: 'Lucia', nameB: 'Her sister' }) },
    { id: 'erasers', title: 'Kaylee & Imani’s erasers', level: 'Subtract', color: '#BFEFE3', page: 64,
      text: 'Kaylee has 4 erasers. Imani has 12 erasers. How many more erasers does Imani have than Kaylee?',
      recipe: { op: 'subtract', mode: 'compare', a: 12, b: 4, object: 'eraser', names: ['Imani', 'Kaylee'] },
      make: () => Lessons.sub({ a: 12, b: 4, mode: 'compare', kind: 'eraser', noun: 'erasers', nameA: 'Imani', nameB: 'Kaylee' }) },
    { id: 'tshirts', title: 'Marco’s T-shirts', level: 'Multiply', color: '#FFD0D0', page: 64,
      text: 'Marco wants to buy a T-shirt for each of his 4 cousins. Each T-shirt costs $12. How much will Marco spend on the T-shirts in all?',
      recipe: { op: 'multiply', groups: 4, each: 12, object: 'dollar_coin', group: 'T-shirt' },
      make: () => Lessons.mul({ g: 4, e: 12, kind: 'coin', noun: 'dollars', groupNoun: 'T-shirts', unit: '$',
        steps: [
          { say: 'Marco buys 4 T-shirts, one for each cousin.', eq: [] },
          { say: 'Each T-shirt costs $12, so each shirt gets 12 dollar coins.', eq: ['12 + 12 + 12 + 12'] },
          { say: 'Line up the money in rows: 4 rows of $12.', eq: ['4 × 12'] },
          { say: 'Skip-count by 12: 12, 24, 36, 48. Marco spends $48!', eq: ['4 × 12 = 48'], hold: 6600 },
        ] }) },
    { id: 'kittens-left', title: 'Ray’s kittens', level: 'Subtract', color: '#BFEFE3', page: 76,
      text: 'Ray’s cat had 6 kittens. His neighbor adopted 2 of them. How many kittens does Ray have left?',
      recipe: { op: 'subtract', mode: 'take_away', a: 6, b: 2, object: 'kitten', to: 'neighbor' },
      make: () => Lessons.sub({ a: 6, b: 2, kind: 'kitten', noun: 'kittens', color: C.orange, nameA: 'Ray', awayTo: 'the neighbor' }) },
    { id: 'kittens-all', title: 'Larry’s kittens', level: 'Add', color: '#FFE08A', page: 76,
      text: 'One of Larry’s cats had 6 kittens. Another one of his cats had only 2 kittens. How many kittens were there in all?',
      recipe: { op: 'add', a: 6, b: 2, object: 'kitten' },
      make: () => Lessons.add({ a: 6, b: 2, kind: 'kitten', noun: 'kittens', colorA: C.orange, colorB: '#9AA3B5',
        steps: [
          { say: 'One of Larry’s cats had 6 kittens.', eq: ['6'] },
          { say: 'Another cat had 2 kittens.', eq: ['6 + 2'] },
          { say: 'Put all the kittens together.', eq: ['6 + 2'] },
          { say: 'Count them all: 6 + 2 = 8 kittens!', eq: ['6 + 2 = 8'] },
        ] }) },
    { id: 'kittens-share', title: 'Marsha’s kittens', level: 'Divide', color: '#E6DEFF', page: 76,
      text: 'Marsha’s cat had 6 kittens. She gave all of them away by giving 2 kittens each to some of her neighbors. How many neighbors got 2 kittens?',
      recipe: { op: 'divide', mode: 'groups_of', total: 6, each: 2, object: 'kitten', group: 'neighbor' },
      make: () => Lessons.div({ t: 6, g: 3, kind: 'kitten', noun: 'kittens', groupNoun: 'neighbors', color: C.orange, ansText: '3 neighbors!',
        steps: [
          { say: 'Marsha’s cat had 6 kittens.', eq: ['6'] },
          { say: 'Each neighbor gets 2 kittens. Set out a spot for each neighbor.', eq: ['6 ÷ 2'] },
          { say: 'Hand out the kittens until they’re all gone.', eq: ['6 ÷ 2'], hold: 4000 },
          { say: '2 kittens each made 3 groups, so 3 neighbors got kittens: 6 ÷ 2 = 3.', eq: ['6 ÷ 2 = 3'] },
        ] }) },
    { id: 'sara', title: 'Sara’s baseball cards', level: '2 steps', color: '#DCEBFF', page: 111,
      text: 'Sara got 5 packs of baseball cards from each of her 3 cousins. She gave 2 packs to her brother. How many packs of baseball cards did she have left?',
      recipe: { equation: '(5 × 3) − 2', scene: [{ op: 'groups', groups: 3, each: 5, object: 'card_pack' }, { op: 'combine', result: 15 }, { op: 'take_away', amount: 2, to: 'brother' }, { op: 'answer', value: 13 }] },
      make: saraScene },
    { id: 'fish', title: 'Pet shop fish', level: 'Challenge', color: '#E6DEFF', page: 111,
      text: 'The pet shop got 84 fish. They sold 34 of the fish right away. They divided the rest of the fish into 2 tanks. How many fish were in each tank?',
      recipe: { equation: '(84 − 34) ÷ 2', scene: [{ op: 'show_number', value: 84, layout: 'tens_and_ones', object: 'fish' }, { op: 'take_away', amount: 34, to: 'sold_bin' }, { op: 'share', groups: 2, container: 'tank' }, { op: 'answer', value: 25 }] },
      make: fishScene },
  ];

  // ---------- "type your own" parser ----------
  const NUMWORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, a: null };
  const STOP = new Set(['the', 'a', 'an', 'how', 'there', 'then', 'she', 'he', 'they', 'if', 'each', 'every', 'in', 'on', 'at', 'after', 'later']);
  const KIND = [[/marble|ball/, 'ball'], [/fish/, 'fish'], [/dollar|\$|coin|cent/, 'coin'], [/card|pack|sticker/, 'pack'], [/eraser/, 'eraser'], [/apple|fruit|orange|peach/, 'apple']];
  function parse(text) {
    const raw = text.trim();
    if (!raw) return { error: 'Type a word problem first.' };
    let t = ' ' + raw.toLowerCase().replace(/[^a-z0-9$ ]+/g, ' ') + ' ';
    for (const [w, n] of Object.entries(NUMWORDS)) if (n) t = t.replace(new RegExp(` ${w} `, 'g'), ` ${n} `);
    const nums = [...t.matchAll(/\$?(\d+)/g)].map(m => +m[1]);
    if (nums.length < 2) return { error: 'I need two numbers in the problem, like “Ana has 7 apples and gets 5 more.”' };
    if (nums.length > 2) return { error: 'This prototype handles one-step problems with two numbers. Try a shorter problem, or pick a two-step one from the list.' };
    const [n1, n2] = nums;
    const nounM = t.match(/\d+\s+(?:more\s+|fewer\s+)?([a-z]+)/);
    let noun = nounM && !STOP.has(nounM[1]) ? nounM[1] : 'things';
    if (/\$/.test(raw) || /dollars?/.test(t)) noun = 'dollars';
    const kind = (KIND.find(([re]) => re.test(t)) || [, 'cube'])[1];
    const nameM = raw.match(/^([A-Z][a-z]+)/);
    const name = nameM && !['The', 'A', 'An', 'How', 'There', 'If', 'Each', 'Every'].includes(nameM[1]) ? nameM[1] : null;
    let op;
    if (/(share|shared|split|divid|equal(ly)? (groups|parts)|equally|each (get|got)|into \d+ (groups|bags|boxes|teams|piles))/.test(t)) op = 'divide';
    else if (/how many more|how many fewer|how much more|how much less/.test(t)) op = 'compare';
    else if (/(\d+ (groups|bags|boxes|rows|packs|plates|teams|baskets) of)|( each )|(every)|( per )|times/.test(t) && !/ more /.test(t)) op = 'multiply';
    else if (/( left| gave| give| ate| lost| sold| took| spent| broke| popped| away| fewer| less| used| fell)/.test(t)) op = 'subtract';
    else op = 'add';
    const big = Math.max(n1, n2), small = Math.min(n1, n2);
    let recipe, lesson;
    if (op === 'add') {
      if (n1 + n2 > 20) return { error: `${n1} + ${n2} is more than 20. For now, try sums up to 20 so every piece fits on screen.` };
      recipe = { op: 'add', a: n1, b: n2, object: noun, name };
      lesson = Lessons.add({ a: n1, b: n2, kind, noun, nameA: name || undefined });
    } else if (op === 'subtract' || op === 'compare') {
      if (big > 20) return { error: 'Try numbers up to 20 for subtraction in this prototype.' };
      recipe = { op: 'subtract', mode: op === 'compare' ? 'compare' : 'take_away', a: big, b: small, object: noun, name };
      lesson = Lessons.sub({ a: big, b: small, kind, noun, mode: op === 'compare' ? 'compare' : 'take', nameA: name || undefined });
    } else if (op === 'multiply') {
      let g = n1, e = n2;
      const inEach = t.match(/in each of (?:the |his |her |their )?(\d+)/); if (inEach) { g = +inEach[1]; e = g === n1 ? n2 : n1; }
      if (g > 6 || e > 12) { if (e <= 6 && g <= 12) [g, e] = [e, g]; else return { error: 'Try up to 6 groups with up to 12 in each.' }; }
      const groupNoun = (t.match(new RegExp(` ${g} ([a-z]+)`)) || [, 'groups'])[1];
      const itemM = t.match(new RegExp(` \\$?${e} ([a-z]+)`)); if (itemM && !STOP.has(itemM[1]) && noun !== 'dollars') noun = itemM[1];
      recipe = { op: 'multiply', groups: g, each: e, object: noun, group: groupNoun };
      lesson = Lessons.mul({ g, e, kind, noun, groupNoun, unit: noun === 'dollars' ? '$' : '' });
    } else {
      const tt = big, g = small;
      if (tt % g) return { error: `${tt} doesn’t share evenly into ${g} groups (there’s a remainder). Try numbers that share evenly, like 12 and 3.` };
      if (g > 6 || tt > 40) return { error: 'Try sharing up to 40 things into up to 6 groups.' };
      const groupNoun = (t.match(new RegExp(`${g} ([a-z]+)`)) || [, 'groups'])[1];
      recipe = { op: 'divide', total: tt, groups: g, object: noun, group: groupNoun };
      lesson = Lessons.div({ t: tt, g, kind, noun, groupNoun });
    }
    return { recipe, lesson };
  }
  const EXAMPLES = ['Ana has 7 apples. She buys 6 more. How many apples does she have?', 'There were 15 balloons. 6 popped. How many are left?', 'Jake has 3 bags with 6 marbles in each bag. How many marbles?', 'Mia shares 18 stickers equally among 3 friends. How many does each friend get?'];

  const SAMPLE = { title: 'Bridges in Mathematics Grade 3 Practice Book', pages: 182, problems: 68 };
  return { LIB, SRC, parse, EXAMPLES, SAMPLE };
})();
