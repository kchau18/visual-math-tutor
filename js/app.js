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
  const $ = id => document.getElementById(id);
  const go = h => { location.hash = h; };

  // ---------- the uploaded book ----------
  // library = the file the user uploaded this session (or the sample workbook)
  let library = null; // { title, numPages, total, sections:[{name,pages:[{title,page}]}], ready:[LIB], found:[{text,page,pdfPage,parsed}], isSample }
  let lastSection = null;
  // a photo of homework. Prototype: the sample photo's problems are pre-read (the full app sends photos to a vision model).
  let photo = null;
  const SAMPLE_PHOTO_BYTES = 81751; // size of assets/sample-homework.jpg
  const PHOTO_PROBLEMS = [
    { n: 1, text: '8 + 6', op: 'add', a: 8, b: 6, box: [19.7, 35.3, 30.6, 11.8] },
    { n: 2, text: '15 − 7', op: 'sub', a: 15, b: 7, box: [51.8, 33.6, 33.4, 11.9] },
    { n: 3, text: '3 × 5', op: 'mul', a: 3, b: 5, box: [19.8, 54.3, 31, 12.1] },
    { n: 4, text: '24 ÷ 4', op: 'div', a: 24, b: 4, box: [52.4, 52.5, 33.9, 12.2] },
  ];
  const useSample = () => {
    const S = window.SAMPLE_BOOK;
    library = { title: S.title, numPages: S.pages, total: S.problems, sections: S.sections, ready: Word.LIB, found: [], isSample: true };
  };
  // what each section holds: ready-in-3D problems and other word problems found on its pages
  function sectionInfo(sec) {
    const pages = new Set(sec.pages.map(p => p.page));
    const ready = library.ready.filter(x => pages.has(x.page));
    const found = library.found.map((f, i) => ({ ...f, i })).filter(f => f.page && pages.has(f.page));
    return { ready, found };
  }
  function sortedSections() {
    return library.sections.map((s, i) => ({ s, i, ...sectionInfo(s) }))
      .sort((a, b) => (b.ready.length - a.ready.length) || (b.found.length - a.found.length) || a.i - b.i);
  }

  // shared upload box (home and book pages)
  function uploadBox(compact) {
    return `
      <div class="upload${compact ? ' compact' : ''}" id="upload">
        <div class="up-text">
          <h2>${compact ? 'Upload a different file' : 'Upload a textbook or homework'}</h2>
          <p class="sub" id="upStatus">${compact ? 'PDFs and photos of homework.' : 'Unfold reads every page, sorts it into sections, and turns the problems into 3D scenes.'}</p>
          <div class="progress" id="upBar" hidden><span></span></div>
        </div>
        <div class="up-actions">
          <label class="go" for="file" role="button" tabindex="0">Upload PDF or photo</label>
          <input type="file" id="file" accept="application/pdf,image/*" hidden>
          ${compact ? '' : '<button class="pill" type="button" id="sample">Try the sample workbook</button><button class="pill" type="button" id="samplePhoto">Try a homework photo</button>'}
        </div>
      </div>`;
  }
  function wireUpload() {
    const status = $('upStatus'), bar = $('upBar'), up = $('upload');
    async function handle(file) {
      if (!file) return;
      if (/^image\//.test(file.type)) {
        if (photo && photo.url) URL.revokeObjectURL(photo.url);
        photo = { url: URL.createObjectURL(file), name: file.name, sample: file.size === SAMPLE_PHOTO_BYTES };
        if (location.hash === '#photo') route(); else go('photo'); return;
      }
      if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) { status.textContent = 'Upload a PDF or a photo (JPG or PNG).'; return; }
      status.textContent = `Reading ${file.name}…`; bar.hidden = false;
      try {
        const pages = await Upload.readPdf(file, (i, n) => { bar.firstElementChild.style.width = Math.round(i / n * 100) + '%'; status.textContent = `Reading page ${i} of ${n}…`; });
        const a = Upload.analyze(pages);
        library = { title: a.isSample ? window.SAMPLE_BOOK.title : file.name.replace(/\.pdf$/i, ''), numPages: a.numPages, total: a.ready.length + a.found.length,
          sections: a.sections.length ? a.sections : groupByOperation(a.found), ready: a.ready, found: a.found, isSample: a.isSample };
        if (location.hash === '#book') route(); else go('book');
      } catch (err) {
        bar.hidden = true;
        status.textContent = 'Couldn’t read that file here. The PDF reader loads online, so check the internet connection, or try the sample workbook.';
      }
    }
    $('file').addEventListener('change', e => handle(e.target.files[0]));
    up.querySelector('label[for=file]').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } });
    up.addEventListener('dragover', e => { e.preventDefault(); up.classList.add('drag'); });
    up.addEventListener('dragleave', () => up.classList.remove('drag'));
    up.addEventListener('drop', e => { e.preventDefault(); up.classList.remove('drag'); handle(e.dataTransfer.files[0]); });
    if ($('sample')) $('sample').addEventListener('click', () => { useSample(); if (location.hash === '#book') route(); else go('book'); });
    if ($('samplePhoto')) $('samplePhoto').addEventListener('click', () => { photo = { url: 'assets/sample-homework.jpg', name: 'Homework photo', sample: true }; go('photo'); });
  }
  // a file without a skill index: make sections from the problems themselves
  function groupByOperation(found) {
    const names = { add: 'Addition word problems', subtract: 'Subtraction word problems', multiply: 'Multiplication word problems', divide: 'Division word problems' };
    const groups = {};
    found.forEach((f, i) => {
      const n = f.parsed.error ? 'Other word problems' : names[f.parsed.recipe.op];
      f.page = f.page || 1000 + i; // give every problem a key its section can match
      (groups[n] = groups[n] || []).push({ title: f.text.slice(0, 60) + '…', page: f.page });
    });
    return Object.entries(groups).map(([name, pages]) => ({ name, pages }));
  }

  // ---------- home ----------
  function home() {
    app.innerHTML = `
      <div class="intro" id="intro" aria-label="Unfold. The cube drops out of the word and unfolds.">
        <div class="word" aria-hidden="true"><span>unf</span><span class="slot"></span><span>ld</span></div>
        <div class="mover still">
          <div class="scene">
            <button class="cf c" data-go="book" aria-label="My book"><span class="ic">${ICON.bulb}</span></button>
            <button class="cf t" data-go="practice-add" aria-label="Practice addition"><span class="ic">${ICON.add}</span></button>
            <button class="cf l" data-go="practice-sub" aria-label="Practice subtraction"><span class="ic">${ICON.sub}</span></button>
            <button class="cf r" data-go="practice-mul" aria-label="Practice multiplication"><span class="ic">${ICON.mul}</span></button>
            <div class="cf b" data-go="practice-div" role="button" tabindex="0" aria-label="Practice division"><span class="ic">${ICON.div}</span>
              <button class="cf k" data-go="how" aria-label="How Unfold works"><span class="ic">${ICON.eq}</span></button>
            </div>
          </div>
        </div>
        <p class="tagline">Turn any math page into a 3D lesson.</p>
        <button class="replay" type="button">Replay</button>
      </div>
      ${library ? `<a class="resume" href="#book"><span>Continue with</span><b>${esc(library.title)}</b></a>` : uploadBox(false)}`;
    if (!library) wireUpload();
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

  // ---------- book: sections ----------
  function bookPage() {
    if (!library) {
      app.innerHTML = `<div class="head"><h1>My book</h1></div>${uploadBox(false)}`;
      wireUpload(); return;
    }
    const secs = sortedSections();
    const withProblems = secs.filter(x => x.ready.length || x.found.length), rest = secs.filter(x => !x.ready.length && !x.found.length);
    app.innerHTML = `
      <div class="head">
        <div><h1>${esc(library.title)}</h1>
          <p class="sub">${library.numPages} pages · ${library.sections.length} sections · ${library.total} word problems · <b>${library.ready.length} ready in 3D</b></p></div>
      </div>
      <div class="sections">
        ${withProblems.map(x => `
          <a class="sec" href="#section-${x.i}">
            <h2>${esc(x.s.name)}</h2>
            <p class="sub">${x.s.pages.length} pages${x.found.length ? ` · ${x.found.length + x.ready.length} word problems` : ''}</p>
            ${x.ready.length ? `<span class="ready">${x.ready.length} ready in 3D</span>` : ''}
          </a>`).join('')}
        <a class="sec own" href="#own"><h2>Type your own problem</h2><p class="sub">Paste a one-step word problem from homework.</p></a>
      </div>
      ${rest.length ? `<details class="others"><summary>Other sections in this book (${rest.length})</summary>
        <div class="other-list">${rest.map(x => `<a href="#section-${x.i}">${esc(x.s.name)} <small>${x.s.pages.length} pages</small></a>`).join('')}</div></details>` : ''}
      ${uploadBox(true)}`;
    wireUpload();
  }

  function sectionPage(i) {
    if (!library) { useSample(); }
    const sec = library.sections[i]; if (!sec) return bookPage();
    lastSection = i;
    const { ready, found } = sectionInfo(sec);
    const rows = sec.pages.map(pg => {
      const r = ready.filter(x => x.page === pg.page), f = found.filter(x => x.page === pg.page);
      const items = r.map(x => `<a class="prob ready" href="#p-${x.id}"><span>${esc(x.title)}</span><b>Watch in 3D</b></a>`).join('')
        + f.map(x => `<div class="prob"><span>${esc(x.text)}</span>${x.parsed.error ? '<small>Coming soon</small>' : `<a class="c" href="#f-${x.i}">Try in 3D (beta)</a>`}</div>`).join('');
      return `<li class="${items ? 'has' : ''}"><div class="pg"><b>p. ${pg.page < 1000 ? pg.page : ''}</b><span>${esc(pg.title)}</span></div>${items ? `<div class="probs">${items}</div>` : ''}</li>`;
    }).join('');
    app.innerHTML = `
      <a class="back" href="#book">← ${esc(library.title)}</a>
      <div class="head"><div><h1>${esc(sec.name)}</h1><p class="sub">${sec.pages.length} pages${ready.length ? ` · ${ready.length} ready in 3D` : ''}</p></div></div>
      <ul class="pages">${rows}</ul>
      ${library.isSample && !library.found.length ? '<p class="note">Upload the workbook PDF to see every word problem on these pages. 3D scenes are ready for the ones marked “Watch in 3D”.</p>' : ''}`;
  }

  // ---------- a photo of homework ----------
  function photoPage() {
    if (!photo) { go('book'); return; }
    const OPN = { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division' };
    app.innerHTML = `
      <a class="back" href="#book">← My book</a>
      <div class="head"><div><h1>Homework photo</h1><p class="sub" id="phStatus">Reading your photo…</p></div></div>
      <div class="photo-wrap">
        <div class="photo scanning" id="photo"><img src="${esc(photo.url)}" alt="Uploaded homework photo"><div class="scan"></div>
          ${photo.sample ? PHOTO_PROBLEMS.map(p => `<span class="hit" style="left:${p.box[0]}%;top:${p.box[1]}%;width:${p.box[2]}%;height:${p.box[3]}%"><b>${p.n}</b></span>`).join('') : ''}</div>
        <div class="found-list" id="phList"></div>
      </div>`;
    const t = setTimeout(() => {
      const box = $('photo'); if (!box) return;
      box.classList.remove('scanning');
      if (!photo.sample) {
        $('phStatus').textContent = 'In the full app, an AI vision model reads any photo. This prototype can read the sample homework photo.'; return;
      }
      box.classList.add('found');
      $('phStatus').textContent = `Found ${PHOTO_PROBLEMS.length} problems. Pick one to see it in 3D.`;
      $('phList').innerHTML = PHOTO_PROBLEMS.map((p, i) => `
        <a class="fp" href="#practice-${p.op}-${p.a}-${p.b}" style="--d:${i * 160}ms"><span class="num">${p.n}</span>
          <span class="t"><b>${esc(p.text)}</b><small>${OPN[p.op]}</small></span><span class="w">Watch in 3D</span></a>`).join('');
    }, 2600);
    current = { stop() { clearTimeout(t); } };
  }

  // ---------- one problem in 3D ----------
  function lessonShell(backHref, backText, problem, src) {
    app.innerHTML = `
      <a class="back" href="${backHref}">← ${esc(backText)}</a>
      <div class="lesson" id="lesson">
        <div class="ptext"><p id="ptext">${esc(problem)}</p>${src ? `<small id="psrc">${esc(src)}</small>` : ''}</div>
        ${U.lessonHTML()}
        <button class="how" type="button" id="howBtn" aria-expanded="false">How Unfold built this scene</button>
        <div class="recipe" id="recipeBox" hidden><pre id="recipe"></pre>
          <p class="note">An AI model reads the page and writes this recipe; the app builds the scene from ready-made pieces, so the math is always shown correctly. In this prototype the sample workbook’s problems use saved recipes, and other problems use simple keyword rules.</p></div>
      </div>`;
    $('howBtn').addEventListener('click', () => { const b = $('recipeBox'); b.hidden = !b.hidden; $('howBtn').setAttribute('aria-expanded', String(!b.hidden)); });
    const p = U.player($('lesson')); current = p; return p;
  }
  const backToSection = () => lastSection != null && library ? [`#section-${lastSection}`, library.sections[lastSection].name] : ['#book', library ? library.title : 'My book'];

  function problemPage(id) {
    if (!library) useSample();
    const x = Word.LIB.find(y => y.id === id); if (!x) return bookPage();
    const [h, t] = backToSection();
    const p = lessonShell(h, t, x.text, `${Word.SRC}, p. ${x.page}`);
    $('recipe').textContent = JSON.stringify({ source: `${Word.SRC}, p. ${x.page}`, problem: x.title, ...x.recipe }, null, 2);
    p.load(x.make());
  }
  function foundPage(i) {
    const f = library && library.found[i]; if (!f || f.parsed.error) return bookPage();
    const [h, t] = backToSection();
    const p = lessonShell(h, t, f.text, f.page && f.page < 1000 ? `Your file, p. ${f.page}` : 'Your file');
    $('recipe').textContent = JSON.stringify(f.parsed.recipe, null, 2);
    p.load(Word.parse(f.text).lesson);
  }

  function ownPage() {
    app.innerHTML = `
      <a class="back" href="#book">← ${esc(library ? library.title : 'My book')}</a>
      <div class="head"><div><h1>Type your own problem</h1><p class="sub">One-step problems with two numbers work best.</p></div></div>
      <div class="own">
        <label class="sr" for="otext">Word problem</label>
        <textarea id="otext" placeholder="Ana has 7 apples. She picks 5 more. How many apples does she have?"></textarea>
        <div class="own-row"><button class="go" type="button" id="unfold">Unfold it</button>
          <span class="examples">Try: ${Word.EXAMPLES.map((t, i) => `<button type="button" data-ex="${i}">${['apples', 'balloons', 'marbles', 'stickers'][i]}</button>`).join('')}</span></div>
        <p class="msg" id="omsg" role="alert"></p>
      </div>
      <div class="lesson" id="lesson" hidden>${U.lessonHTML()}
        <button class="how" type="button" id="howBtn" aria-expanded="false">How Unfold built this scene</button>
        <div class="recipe" id="recipeBox" hidden><pre id="recipe"></pre></div></div>`;
    let p = null;
    $('howBtn').addEventListener('click', () => { const b = $('recipeBox'); b.hidden = !b.hidden; $('howBtn').setAttribute('aria-expanded', String(!b.hidden)); });
    app.querySelector('.examples').addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) { $('otext').value = Word.EXAMPLES[+b.dataset.ex]; $('unfold').click(); } });
    $('unfold').addEventListener('click', () => {
      const r = Word.parse($('otext').value);
      if (r.error) { $('omsg').textContent = r.error; return; }
      $('omsg').textContent = ''; $('lesson').hidden = false;
      if (!p) { p = U.player($('lesson')); current = p; }
      $('recipe').textContent = JSON.stringify(r.recipe, null, 2);
      p.load(r.lesson);
    });
  }

  // ---------- practice: + − × ÷ with any numbers ----------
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

  function practicePage(key, preset) {
    const op = OPS[key] || OPS.add; key = OPS[key] ? key : 'add';
    const v = { ...op.vals };
    if (preset && preset.length === 2 && preset.every(n => Number.isFinite(n))) { v.a = preset[0]; v.b = preset[1]; }
    for (const g of op.fields) v[g.k] = Math.max(val(g.min, v), Math.min(val(g.max, v), v[g.k]));
    let kind = 'cube';
    app.innerHTML = `
      <div class="head"><div><h1>Practice</h1><p class="sub">${op.intro}</p></div>
        <div class="seg" role="tablist">${Object.entries(OPS).map(([k, o]) => `<a role="tab" href="#practice-${k}" aria-selected="${k === key}" aria-label="${o.title}">${o.sym}</a>`).join('')}</div></div>
      <div class="lesson" id="lesson"><div class="picker" id="picker"></div>${U.lessonHTML()}</div>`;
    const picker = $('picker');
    const p = U.player($('lesson'));
    current = p;
    function drawPicker() {
      const [fa, fb] = op.fields;
      const num = f => `<span class="n"><button type="button" data-k="${f.k}" data-d="-1" aria-label="Less" ${v[f.k] <= val(f.min, v) ? 'disabled' : ''}>−</button><span aria-live="polite">${v[f.k]}</span><button type="button" data-k="${f.k}" data-d="1" aria-label="More" ${v[f.k] >= val(f.max, v) ? 'disabled' : ''}>+</button>${f.lab ? `<span class="lab">${f.lab}</span>` : ''}</span>`;
      picker.innerHTML = `${num(fa)}<span class="op">${op.sym}</span>${num(fb)}
        <select id="kind" aria-label="Objects">${KINDS.map(([k, n]) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <button class="go" type="button" id="show">Show me</button>`;
    }
    picker.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]');
      if (b) {
        const f = op.fields.find(x => x.k === b.dataset.k), by = f.stepBy ? f.stepBy(v) : 1;
        v[f.k] = Math.max(val(f.min, v), Math.min(val(f.max, v), v[f.k] + by * +b.dataset.d));
        for (const g of op.fields) { const lo = val(g.min, v), hi = val(g.max, v), by2 = g.stepBy ? g.stepBy(v) : 1; v[g.k] = Math.max(lo, Math.min(hi, Math.round(v[g.k] / by2) * by2)); }
        drawPicker(); return;
      }
      if (e.target.id === 'show') p.load(op.make(v, kind));
    });
    picker.addEventListener('change', e => { if (e.target.id === 'kind') { kind = e.target.value; p.load(op.make(v, kind)); } });
    drawPicker();
    p.load(op.make(v, kind));
  }

  function howPage() {
    app.innerHTML = `
      <div class="head"><div><h1>How Unfold works</h1><p class="sub">From a flat page to a 3D scene a kid can count.</p></div></div>
      <ol class="how-steps">
        <li><b>Upload</b><span>A textbook, worksheet or homework PDF. Unfold reads every page.</span></li>
        <li><b>Sort</b><span>Pages are grouped into sections (word problems, fractions, equations…), using the book’s own skill index when it has one.</span></li>
        <li><b>Understand</b><span>An AI model reads each problem and writes a short scene recipe: the numbers, the operation, the objects.</span></li>
        <li><b>Unfold</b><span>The app builds the scene from ready-made 3D pieces and plays it step by step as the equation builds.</span></li>
      </ol>
      <p class="note">Prototype: PDF reading, sorting and problem finding really run in the browser. Scenes for the sample workbook use saved recipes; other problems use keyword rules in place of the AI model.</p>`;
  }

  // ---------- router ----------
  function route() {
    if (current && current.stop) current.stop();
    current = null;
    const h = (location.hash || '#home').slice(1);
    const tab = h.startsWith('practice') ? 'practice' : ['book', 'own', 'photo'].includes(h) || /^(section|p|f)-/.test(h) ? 'book' : h;
    document.querySelectorAll('.nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === tab));
    document.querySelectorAll('.nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
    if (h === 'book') bookPage();
    else if (h.startsWith('section-')) sectionPage(+h.slice(8));
    else if (h.startsWith('p-')) problemPage(h.slice(2));
    else if (h.startsWith('f-')) foundPage(+h.slice(2));
    else if (h === 'own') ownPage();
    else if (h.startsWith('practice')) { const parts = h.split('-'); practicePage(parts[1], parts.length > 2 ? parts.slice(2).map(Number) : null); }
    else if (h === 'photo') photoPage();
    else if (h === 'how') howPage();
    else home();
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
})();
