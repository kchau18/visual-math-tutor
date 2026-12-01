/* App: home screen with the Unfold intro, lesson pages for + − × ÷, word problems. */
(() => {
  const app = document.getElementById('app');
  const { C, esc } = U;
  const st = 'stroke="#1F2A5C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const ICON = {
    add: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12v24M12 24h24" ${st}/></svg>`,
    sub: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 24h24" ${st}/></svg>`,
    mul: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15.5 15.5l17 17M32.5 15.5l-17 17" ${st}/></svg>`,
    div: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 24h24" ${st}/><circle cx="24" cy="14" r="3.3" fill="#1F2A5C"/><circle cx="24" cy="34" r="3.3" fill="#1F2A5C"/></svg>`,
    eq: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 19h22M13 29h22" ${st}/></svg>`,
    bulb: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7c-7.2 0-12.5 5.4-12.5 12.2 0 4.4 2.3 7.6 4.8 9.9 1.4 1.3 2.2 3 2.2 4.8V36h11v-2.1c0-1.8.8-3.5 2.2-4.8 2.5-2.3 4.8-5.5 4.8-9.9C36.5 12.4 31.2 7 24 7z" ${st}/><path d="M19.5 41h9" ${st}/></svg>`,
  };
  let current = null; // active player or intro, has stop()

  // ---------- home ----------
  function home() {
    app.innerHTML = `
      <div class="intro" id="intro" aria-label="Unfold. The cube drops out of the word and unfolds into the lessons.">
        <div class="word" aria-hidden="true"><span>unf</span><span class="slot"></span><span>ld</span></div>
        <div class="mover still">
          <div class="scene">
            <button class="cf c" data-go="word" aria-label="Word problems"><span class="ic">${ICON.bulb}</span></button>
            <button class="cf t" data-go="add" aria-label="Addition"><span class="ic">${ICON.add}</span></button>
            <button class="cf l" data-go="sub" aria-label="Subtraction"><span class="ic">${ICON.sub}</span></button>
            <button class="cf r" data-go="mul" aria-label="Multiplication"><span class="ic">${ICON.mul}</span></button>
            <div class="cf b" data-go="div" role="button" tabindex="0" aria-label="Division"><span class="ic">${ICON.div}</span>
              <button class="cf k" data-go="how" aria-label="How Unfold works"><span class="ic">${ICON.eq}</span></button>
            </div>
          </div>
        </div>
        <p class="tagline">Tap a square to start: + − × ÷, or the light bulb for word problems.</p>
        <button class="replay" type="button">Replay</button>
      </div>
      <div class="levels">
        <div class="level"><span class="tag" style="background:#FFE08A">Level 1</span><h2>Add &amp; subtract</h2><p class="sub">Blocks in ten-frames show joining and taking away.</p>
          <div class="row"><a class="pill" href="#add"><span class="sym">+</span>Add</a><a class="pill" href="#sub"><span class="sym">−</span>Subtract</a></div></div>
        <div class="level"><span class="tag" style="background:#FFD0D0">Level 2</span><h2>Multiply &amp; divide</h2><p class="sub">Equal groups become rows, and sharing deals items out one by one.</p>
          <div class="row"><a class="pill" href="#mul"><span class="sym">×</span>Multiply</a><a class="pill" href="#div"><span class="sym">÷</span>Divide</a></div></div>
        <div class="level"><span class="tag" style="background:#DCEBFF">Level 3</span><h2>Word problems</h2><p class="sub">Problems from a real 3rd-grade textbook, unfolded step by step in 3D.</p>
          <div class="row"><a class="pill" href="#word">Open word problems</a></div></div>
      </div>`;
    const intro = document.getElementById('intro');
    const mover = intro.querySelector('.mover'), slot = intro.querySelector('.slot'), word = intro.querySelector('.word');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let run = 0;
    const place = () => {
      const sr = intro.getBoundingClientRect(), s = mover.offsetWidth, sl = slot.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(word).fontSize), cubeH = fs * 0.6;
      const k0 = cubeH / (s * 1.633);
      const v = { x0: sl.left - sr.left + sl.width / 2 - s / 2, y0: sl.bottom - sr.top - cubeH / 2 - s / 2, x1: sr.width / 2 - s / 2, y1: word.offsetTop + word.offsetHeight + s * 1.75 };
      const inWord = intro.classList.contains('inword');
      mover.style.setProperty('--x', (inWord ? v.x0 : v.x1) + 'px');
      mover.style.setProperty('--y', (inWord ? v.y0 : v.y1) + 'px');
      mover.style.setProperty('--k', inWord ? k0 : 1);
    };
    const set = s => {
      intro.classList.toggle('inword', s === 'word');
      intro.classList.toggle('dropped', s === 'drop' || s === 'open');
      intro.classList.toggle('open', s === 'open');
      intro.classList.toggle('ready', s === 'ready');
      if (s === 'ready') intro.classList.add('open', 'dropped');
      mover.classList.toggle('rising', s === 'word');
      place();
    };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function play() {
      const id = ++run;
      mover.classList.add('still'); set('word');
      requestAnimationFrame(() => requestAnimationFrame(() => mover.classList.remove('still')));
      await wait(1300); if (id !== run) return;
      set('drop'); await wait(1500); if (id !== run) return;
      set('open'); await wait(2700); if (id !== run) return;
      set('ready');
    }
    intro.addEventListener('click', e => {
      const f = e.target.closest('[data-go]');
      if (f && intro.classList.contains('ready')) { e.stopPropagation(); location.hash = f.dataset.go; }
    });
    intro.addEventListener('keydown', e => { const f = e.target.closest('[data-go]'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = f.dataset.go; } });
    intro.querySelector('.replay').addEventListener('click', play);
    const ro = new ResizeObserver(place); ro.observe(intro);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (reduce) { set('ready'); mover.classList.remove('still'); } else play(); });
    current = { stop() { run++; ro.disconnect(); } };
  }

  // ---------- operation lessons ----------
  const OPS = {
    add: { title: 'Addition', sym: '+', intro: 'Join two groups and count them all.',
      vals: { a: 7, b: 5 }, fields: [{ k: 'a', min: 1, max: 10 }, { k: 'b', min: 1, max: 10 }],
      make: (v, kind) => Lessons.add({ a: v.a, b: v.b, kind, noun: NOUN[kind] }) },
    sub: { title: 'Subtraction', sym: '−', intro: 'Start with a group, take some away, and count what’s left.',
      vals: { a: 13, b: 5 }, fields: [{ k: 'a', min: 2, max: 20 }, { k: 'b', min: 1, max: v => v.a - 1 }],
      make: (v, kind) => Lessons.sub({ a: v.a, b: v.b, kind, noun: NOUN[kind] }) },
    mul: { title: 'Multiplication', sym: '×', intro: 'Equal groups line up into rows. Skip-count the rows.',
      vals: { a: 3, b: 4 }, fields: [{ k: 'a', min: 1, max: 6, lab: 'groups' }, { k: 'b', min: 1, max: 10, lab: 'in each' }],
      make: (v, kind) => Lessons.mul({ g: v.a, e: v.b, kind, noun: NOUN[kind] }) },
    div: { title: 'Division', sym: '÷', intro: 'Share a group out equally, one at a time.',
      vals: { a: 12, b: 3 }, fields: [{ k: 'a', min: v => v.b, max: v => v.b * 8, stepBy: v => v.b, lab: 'to share' }, { k: 'b', min: 2, max: 6, lab: 'groups' }],
      make: (v, kind) => Lessons.div({ t: v.a, g: v.b, kind, noun: NOUN[kind] }) },
  };
  const NOUN = { cube: 'blocks', ball: 'marbles', apple: 'apples', coin: 'coins' };
  const KINDS = [['cube', 'Blocks'], ['ball', 'Marbles'], ['apple', 'Apples'], ['coin', 'Coins']];
  const val = (f, v) => typeof f === 'function' ? f(v) : f;

  function opPage(key) {
    const op = OPS[key], v = { ...op.vals };
    let kind = 'cube';
    app.innerHTML = `
      <div class="head"><div><h1>${op.title}</h1><p class="sub">${op.intro}</p></div></div>
      <div class="picker" id="picker"></div>
      <div id="lesson" style="display:flex;flex-direction:column;gap:14px">${U.lessonHTML()}</div>`;
    const picker = document.getElementById('picker');
    const p = U.player(document.getElementById('lesson'));
    current = p;
    function drawPicker() {
      const [fa, fb] = op.fields;
      const num = f => `<span class="n"><button type="button" data-k="${f.k}" data-d="-1" aria-label="Less" ${v[f.k] <= val(f.min, v) ? 'disabled' : ''}>−</button><span aria-live="polite">${v[f.k]}</span><button type="button" data-k="${f.k}" data-d="1" aria-label="More" ${v[f.k] >= val(f.max, v) ? 'disabled' : ''}>+</button>${f.lab ? `<span class="lab">${f.lab}</span>` : ''}</span>`;
      picker.innerHTML = `${num(fa)}<span class="op">${op.sym}</span>${num(fb)}
        <label class="lab" style="display:flex;align-items:center;gap:6px">Objects
          <select id="kind" style="min-height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 15px Nunito,sans-serif;padding:0 8px">${KINDS.map(([k, n]) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="go" type="button" id="show">Show me</button>`;
    }
    picker.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]');
      if (b) {
        const f = op.fields.find(x => x.k === b.dataset.k), by = f.stepBy ? f.stepBy(v) : 1;
        v[f.k] = Math.max(val(f.min, v), Math.min(val(f.max, v), v[f.k] + by * +b.dataset.d));
        for (const g of op.fields) { // keep the other number valid
          const lo = val(g.min, v), hi = val(g.max, v), by2 = g.stepBy ? g.stepBy(v) : 1;
          v[g.k] = Math.max(lo, Math.min(hi, Math.round(v[g.k] / by2) * by2));
        }
        drawPicker(); return;
      }
      if (e.target.id === 'show') p.load(op.make(v, kind));
    });
    picker.addEventListener('change', e => { if (e.target.id === 'kind') { kind = e.target.value; p.load(op.make(v, kind)); } });
    drawPicker();
    p.load(op.make(v, kind));
  }

  // ---------- word problems ----------
  // library = what the user has "uploaded" this session
  let library = null; // { title, numPages, total, ready:[LIB items], found:[{text,page,pdfPage,parsed}], isSample }
  function useSample() {
    library = { title: Word.SAMPLE.title, numPages: Word.SAMPLE.pages, total: Word.SAMPLE.problems, ready: Word.LIB, found: [], isSample: true };
  }

  function wordPage(sel) {
    app.innerHTML = `
      <div class="head"><div><h1>Word problems</h1><p class="sub">Upload a textbook or homework page, then pick a problem to unfold in 3D.</p></div></div>
      <div class="upload" id="upload">
        <div class="up-text"><h2>Your textbook or homework</h2>
          <p class="sub" id="upStatus">Upload a PDF. Unfold reads every page, finds the word problems, and builds 3D scenes for them.</p>
          <div class="bar" id="upBar" hidden><span></span></div></div>
        <div class="up-actions">
          <label class="go" for="file" role="button" tabindex="0">Upload PDF or photo</label>
          <input type="file" id="file" accept="application/pdf,image/*" hidden>
          <button class="pill" type="button" id="sample">Use the sample workbook</button>
        </div>
      </div>
      <div class="wp" id="wp" hidden>
        <div class="wp-list" id="list"></div>
        <div class="wp-main">
          <div class="problem"><p id="ptext"></p><small id="psrc"></small></div>
          <div class="own" id="own" hidden>
            <label for="otext">Type a one-step word problem</label>
            <textarea id="otext" placeholder="Ana has 7 apples. She buys 6 more. How many apples does she have?"></textarea>
            <div class="examples">${Word.EXAMPLES.map(t => `<button type="button" data-ex="${esc(t)}">${esc(t)}</button>`).join('')}</div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="go" type="button" id="unfold">Unfold it</button><p class="msg" id="omsg" role="alert"></p></div>
          </div>
          <div id="lesson" style="display:flex;flex-direction:column;gap:14px">${U.lessonHTML()}</div>
          <details><summary>How Unfold built this scene (AI scene recipe)</summary><pre id="recipe"></pre>
            <p class="note">In the full app, an AI model reads the textbook page and writes this recipe. The app then builds the 3D scene from ready-made pieces, so the math is always shown correctly. In this prototype, the sample workbook’s problems use saved recipes and “Type your own” uses simple keyword rules.</p></details>
          <details id="moreBox" hidden><summary id="moreSum"></summary><div id="more" class="more"></div></details>
        </div>
      </div>`;
    let p = null;
    const $ = id => document.getElementById(id);
    const status = $('upStatus'), bar = $('upBar');

    function showLibrary(pick) {
      const L = library;
      status.innerHTML = `<b>${esc(L.title)}</b> · ${L.numPages} pages · ${L.total} word problems found · <b>${L.ready.length} ready in 3D</b>`;
      $('wp').hidden = false;
      $('list').innerHTML = L.ready.map(x => `<button class="wp-item" type="button" data-id="${x.id}" aria-pressed="false"><span><span class="badge" style="background:${x.color}">${esc(x.level)}</span><small>p. ${x.page}</small></span><b>${esc(x.title)}</b></button>`).join('')
        + `<button class="wp-item" type="button" data-id="own" aria-pressed="false"><span><span class="badge" style="background:#FFE7D1">Your turn</span></span><b>Type your own problem</b></button>`;
      const others = L.found;
      $('moreBox').hidden = !others.length && !L.isSample;
      if (L.isSample && !others.length) {
        $('moreSum').textContent = `${L.total - L.ready.length} more word problems found in this book`;
        $('more').innerHTML = '<p class="note">These are found and indexed by page. In the full app, the AI writes a scene recipe for each one; this prototype has 3D scenes ready for the problems in the list.</p>';
      } else if (others.length) {
        $('moreSum').textContent = `${others.length} more word problems found in your file`;
        $('more').innerHTML = others.map((f, i) => `<div class="found"><p>${esc(f.text)}</p><span><small>${f.page ? 'p. ' + f.page : 'PDF page ' + f.pdfPage}</small>${f.parsed.error ? '<small> · needs the full AI</small>' : `<button class="c" type="button" data-try="${i}">Unfold it</button>`}</span></div>`).join('');
      }
      if (!p) { p = U.player($('lesson')); current = p; }
      select(pick && (pick === 'own' || L.ready.some(x => x.id === pick)) ? pick : (L.ready[0] ? L.ready[0].id : 'own'));
    }
    function select(id) {
      document.querySelectorAll('.wp-item').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      const own = $('own');
      if (id === 'own') { own.hidden = false; $('ptext').textContent = 'Type a word problem below and Unfold will turn it into a 3D scene.'; $('psrc').textContent = ''; return; }
      own.hidden = true;
      const x = library.ready.find(y => y.id === id) || library.ready[0];
      $('ptext').textContent = x.text; $('psrc').textContent = `${Word.SRC}, p. ${x.page}`;
      $('recipe').textContent = JSON.stringify({ source: `${Word.SRC}, p. ${x.page}`, problem: x.title, ...x.recipe }, null, 2);
      p.load(x.make());
    }
    function runText(txt, src) {
      const r = Word.parse(txt), msg = $('omsg');
      if (r.error) { msg.textContent = r.error; return false; }
      msg.textContent = '';
      $('ptext').textContent = txt; $('psrc').textContent = src;
      $('recipe').textContent = JSON.stringify(r.recipe, null, 2);
      p.load(r.lesson); return true;
    }

    async function handleFile(file) {
      if (!file) return;
      if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) {
        status.textContent = 'Photos of homework: in the full app, the AI reads the photo. This prototype reads PDF files, so try the sample workbook or a PDF.';
        return;
      }
      status.textContent = `Reading ${file.name}…`; bar.hidden = false;
      try {
        const pages = await Upload.readPdf(file, (i, n) => { bar.firstElementChild.style.width = Math.round(i / n * 100) + '%'; status.textContent = `Reading page ${i} of ${n}…`; });
        const a = Upload.analyze(pages);
        library = { title: a.isSample ? Word.SAMPLE.title : file.name, numPages: a.numPages, total: a.ready.length + a.found.length, ready: a.ready, found: a.found, isSample: a.isSample };
        bar.hidden = true;
        showLibrary();
        if (!a.isSample) status.insertAdjacentHTML('beforeend', '<br><small>Prototype: 3D scenes are ready for the sample workbook. For other files, Unfold makes a best guess on simple one-step problems.</small>');
      } catch (err) {
        bar.hidden = true;
        status.textContent = 'Couldn’t read that file here. Check your internet connection (the PDF reader loads online), or use the sample workbook.';
      }
    }

    $('file').addEventListener('change', e => handleFile(e.target.files[0]));
    document.querySelector('label[for=file]').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } });
    const up = $('upload');
    up.addEventListener('dragover', e => { e.preventDefault(); up.classList.add('drag'); });
    up.addEventListener('dragleave', () => up.classList.remove('drag'));
    up.addEventListener('drop', e => { e.preventDefault(); up.classList.remove('drag'); handleFile(e.dataTransfer.files[0]); });
    $('sample').addEventListener('click', () => { useSample(); showLibrary(); });
    $('list').addEventListener('click', e => { const b = e.target.closest('.wp-item'); if (b) select(b.dataset.id); });
    $('own').addEventListener('click', e => {
      const ex = e.target.closest('[data-ex]'); if (ex) { $('otext').value = ex.dataset.ex; return; }
      if (e.target.id === 'unfold') runText($('otext').value, 'Your problem');
    });
    $('more').addEventListener('click', e => {
      const b = e.target.closest('[data-try]'); if (!b) return;
      const f = library.found[+b.dataset.try];
      document.querySelectorAll('.wp-item').forEach(x => x.setAttribute('aria-pressed', 'false'));
      $('own').hidden = true;
      runText(f.text, f.page ? `Your file, p. ${f.page}` : `Your file, PDF page ${f.pdfPage}`);
      $('ptext').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    if (library) showLibrary(sel);
    else if (sel) { useSample(); showLibrary(sel); }
  }

  function howPage() {
    app.innerHTML = `
      <div class="head"><div><h1>How Unfold works</h1><p class="sub">From a flat textbook page to a 3D scene a kid can count.</p></div></div>
      <div class="levels">
        <div class="level"><span class="tag" style="background:#FFE08A">1 · Read</span><h2>Upload the textbook</h2><p class="sub">The app pulls the text out of the PDF and indexes it by unit and page, so a kid can pick “p. 111.”</p></div>
        <div class="level"><span class="tag" style="background:#FFD0D0">2 · Understand</span><h2>AI writes a scene recipe</h2><p class="sub">An AI model finds the numbers, the operation and the objects, and returns a short recipe (open “AI scene recipe” on any word problem).</p></div>
        <div class="level"><span class="tag" style="background:#DCEBFF">3 · Build</span><h2>The app builds the 3D scene</h2><p class="sub">Ready-made pieces (blocks, packs, fish, tanks) are arranged step by step, and the equation builds as the story plays.</p></div>
      </div>
      <p class="note">Prototype: textbook problems use saved recipes, and “Type your own” uses keyword rules in place of the AI model.</p>
      <div><a class="pill" href="#word">Try the word problems</a></div>`;
    current = null;
  }

  // ---------- router ----------
  function route() {
    if (current && current.stop) current.stop();
    current = null;
    const h = (location.hash || '#home').slice(1);
    document.querySelectorAll('.nav .pill').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + h.split('-')[0]));
    document.querySelectorAll('.nav .pill[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
    if (OPS[h]) opPage(h);
    else if (h === 'word' || h.startsWith('word-')) wordPage(h.startsWith('word-') ? h.slice(5) : null);
    else if (h === 'how') howPage();
    else home();
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
})();
