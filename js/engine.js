/* Unfold 3D engine: a tiny CSS-3D scene builder (no libraries).
   Coordinates: x to the right, y up, z toward the viewer, in px. */
window.U = (() => {
  const C = { navy: '#1F2A5C', yellow: '#FFC93C', blue: '#4FA3F7', lightBlue: '#7FBDF8', coral: '#FF6B6B', mint: '#3CC6A8', violet: '#9B7BFF', orange: '#FF9F43', pink: '#FF8FB1' };
  const shade = (hex, f) => '#' + hex.slice(1).match(/../g).map(c => Math.max(0, Math.min(255, Math.round(parseInt(c, 16) * f))).toString(16).padStart(2, '0')).join('');
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  let world = null;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const clearLater = () => { for (const t of timers) clearTimeout(t); timers.clear(); };

  function setWorld(el) { world = el; }
  function obj(cls) { const e = document.createElement('div'); e.className = 'obj ' + (cls || ''); world.appendChild(e); return e; }
  function place(e, p) {
    if (!p.dur) e._key = null;
    let { x = 0, y = 0, z = 0, ry = 0, s = 1, o = 1, d = 0, dur = null, ease = null } = p;
    if (e._box) { if (o === 0) s = .01; o = 1; } // 3D boxes grow/shrink instead of fading (a fading box gets drawn flat)
    e.style.transitionDelay = d + 'ms';
    e.style.transitionDuration = dur ? `${dur}ms, ${Math.min(dur, 600)}ms` : '';
    e.style.transitionTimingFunction = ease ? `${ease}, ease` : '';
    e.style.transform = `translate3d(${x}px,${-y}px,${z}px) rotateY(${ry}deg) scale3d(${s},${s},${s})`;
    e.style.opacity = o;
  }
  function face(parent, w, h, cx, cy, cz, rot, bg, cls) {
    const f = document.createElement('div');
    f.className = 'face ' + (cls || '');
    Object.assign(f.style, { width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h / 2 + 'px', background: bg, transform: `translate3d(${cx}px,${cy}px,${cz}px) ${rot}` });
    parent.appendChild(f); return f;
  }
  // a box standing on y=0, centred on x and z
  function box(e, w, h, d, color, opts = {}) {
    e._box = true;
    const fr = face(e, w, h, 0, -h / 2, d / 2, '', opts.frontBg || color, 'front');
    face(e, w, h, 0, -h / 2, -d / 2, 'rotateY(180deg)', opts.backBg || shade(color, .85), 'back');
    face(e, d, h, w / 2, -h / 2, 0, 'rotateY(90deg)', opts.sideBg || shade(color, .78), 'side');
    face(e, d, h, -w / 2, -h / 2, 0, 'rotateY(-90deg)', opts.sideBg || shade(color, .9), 'side');
    if (!opts.noTop) face(e, w, d, 0, -h, 0, 'rotateX(90deg)', opts.topBg || shade(color, 1.12), 'top');
    if (opts.radius) for (const f of e.children) f.style.borderRadius = opts.radius + 'px';
    return fr;
  }
  // flat pictures and labels stay turned toward the viewer when the scene is rotated
  function bb(e) { const b = document.createElement('div'); b.className = 'bb'; e.appendChild(b); return b; }
  function floor() { const e = obj(); const f = document.createElement('div'); f.className = 'floor'; e.appendChild(f); place(e, {}); return e; }
  function label(text, cls) { const e = obj(); const l = document.createElement('div'); l.className = 'label ' + (cls || ''); l.textContent = text; bb(e).appendChild(l); e.set = t => { l.textContent = t; }; return e; }
  function mat(w, d, color) { const e = obj(); box(e, w, 8, d, color, { radius: 10 }); return e; }
  function person(color, hair, name) {
    const e = obj(), w = bb(e);
    const s = document.createElement('div'); s.className = 'standee';
    s.innerHTML = `<svg viewBox="0 0 72 122" width="72" height="122" aria-hidden="true">
      <rect x="12" y="52" width="48" height="62" rx="20" fill="${color}"/><rect x="12" y="104" width="48" height="12" rx="6" fill="${shade(color, .8)}"/>
      <circle cx="36" cy="32" r="22" fill="#F6C9A5"/><path d="M14 30c0-14 10-22 22-22s22 8 22 22c-6-6-14-9-22-9s-16 3-22 9z" fill="${hair}"/>
      <circle cx="28" cy="34" r="2.6" fill="#1F2A5C"/><circle cx="44" cy="34" r="2.6" fill="#1F2A5C"/>
      <path d="M29 42q7 6 14 0" stroke="#1F2A5C" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
    w.appendChild(s);
    const n = document.createElement('div'); n.className = 'name'; n.textContent = name; w.appendChild(n);
    return e;
  }
  function sprite(e, w, h, svg) { const s = document.createElement('div'); s.className = 'sprite'; Object.assign(s.style, { left: -w / 2 + 'px', top: -h + 'px', width: w + 'px', height: h + 'px' }); s.innerHTML = svg; bb(e).appendChild(s); return s; }

  // ---------- countable items ----------
  const ITEMS = {
    cube(color) { const e = obj(); box(e, 30, 30, 30, color, { radius: 5 }); return e; },
    pack(color) {
      const e = obj(); const front = box(e, 28, 40, 8, color, { radius: 4 });
      front.innerHTML = `<svg viewBox="0 0 28 40" width="28" height="40" aria-hidden="true"><rect x="3" y="6" width="22" height="28" rx="3" fill="#fff"/><circle cx="14" cy="20" r="7" fill="#fff" stroke="${C.coral}" stroke-width="1.6"/><path d="M9 15q3 5 0 10M19 15q-3 5 0 10" stroke="${C.coral}" stroke-width="1.2" fill="none"/></svg>`;
      return e;
    },
    ball(color) { const e = obj(); sprite(e, 30, 30, `<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><defs><radialGradient id="g${color.slice(1)}" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, .65)}"/></radialGradient></defs><circle cx="15" cy="15" r="14" fill="url(#g${color.slice(1)})"/></svg>`); return e; },
    coin(color = '#FFC93C') { const e = obj(); sprite(e, 30, 30, `<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="${color}" stroke="${shade(color, .75)}" stroke-width="2"/><text x="15" y="20.5" font-family="Fredoka,Arial,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="${shade(color, .45)}">$</text></svg>`); return e; },
    fish(color) {
      const e = obj(); sprite(e, 36, 22, `<svg viewBox="0 0 36 22" width="36" height="22" aria-hidden="true"><path d="M26 11 L36 2 L35 20 Z" fill="${shade(color, .85)}"/><ellipse cx="15" cy="11" rx="14" ry="9" fill="${color}"/><circle cx="8" cy="9" r="2.2" fill="#1F2A5C"/><path d="M15 5q4 6 0 12" stroke="${shade(color, .8)}" stroke-width="1.6" fill="none"/></svg>`); return e;
    },
    eraser(color) { const e = obj(); box(e, 34, 16, 20, color, { radius: 4, topBg: shade(color, 1.2) }); return e; },
    kitten(color) { const e = obj(); sprite(e, 34, 30, `<svg viewBox="0 0 34 30" width="34" height="30" aria-hidden="true"><path d="M7 4l5 7h10l5-7 1 12c0 8-5 13-11 13S6 24 6 16z" fill="${color}"/><circle cx="13" cy="16" r="1.8" fill="#1F2A5C"/><circle cx="21" cy="16" r="1.8" fill="#1F2A5C"/><path d="M15.5 19.5h3l-1.5 1.6z" fill="#FF8FB1"/><path d="M5 18h6M5 21h6M23 18h6M23 21h6" stroke="${shade(color, .6)}" stroke-width="1"/></svg>`); return e; },
    apple(color) { const e = obj(); sprite(e, 30, 32, `<svg viewBox="0 0 30 32" width="30" height="32" aria-hidden="true"><path d="M15 9c-4-3-12-2-12 8 0 8 6 14 9 14 2 0 2-1 3-1s1 1 3 1c3 0 9-6 9-14 0-10-8-11-12-8z" fill="${color}"/><path d="M15 9c0-4 2-6 4-7" stroke="#6B4423" stroke-width="2" fill="none"/><path d="M16 6c3-3 7-2 8 0-3 2-6 2-8 0z" fill="#3CC6A8"/></svg>`); return e; },
  };
  function item(kind, color) { return (ITEMS[kind] || ITEMS.cube)(color); }

  // ---------- layouts ----------
  const SP = 40;
  // ten-frames: rows of 5, frames of 10 side by side
  function tenFrame(i, n, cx, cz) {
    const F = Math.ceil(n / 10), fw = 5 * SP, gap = 34;
    const x0 = cx - (F * fw + (F - 1) * gap) / 2 + SP / 2;
    const f = Math.floor(i / 10), r = Math.floor((i % 10) / 5), c = i % 5;
    return { x: x0 + f * (fw + gap) + c * SP, z: cz - SP / 2 + r * SP };
  }
  // rows of `per`, centred; rows sit further apart in depth so each row reads clearly from the front
  function rows(i, n, per, cx, cz, sp = SP, zsp = 76) {
    const r = Math.floor(i / per), c = i % per, cols = Math.min(per, n), nr = Math.ceil(n / per);
    return { x: cx + (c - (cols - 1) / 2) * sp, z: cz + (r - (nr - 1) / 2) * zsp };
  }
  // a counting line: rows of 10 with a small gap after every 5, extra rows behind
  const LG = 18, LZ = 78;
  const lineW = n => Math.min(n, 10) * SP + (Math.min(n, 10) > 5 ? LG : 0);
  function line(i, n, cx, cz) {
    const r = Math.floor(i / 10), c = i % 10, cols = Math.min(n, 10), nr = Math.ceil(n / 10);
    const x = c * SP + (c >= 5 ? LG : 0), w = (cols - 1) * SP + (cols > 5 ? LG : 0);
    return { x: cx - w / 2 + x, z: cz - (nr - 1 - r) * LZ };
  }

  // ---------- player ----------
  const PACE = 1.2; // how long each step stays on screen (1 = original speed)
  function player(root, opts = {}) {
    const stage = root.querySelector('.stage'), w = root.querySelector('.world');
    const say = root.querySelector('.say'), eq = root.querySelector('.eq'), dots = root.querySelector('.dots');
    const btn = { back: root.querySelector('[data-a=back]'), play: root.querySelector('[data-a=play]'), next: root.querySelector('[data-a=next]'), replay: root.querySelector('[data-a=replay]') };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lesson = null, objs = null, step = 0, playing = false, timer = null, scale = 1;
    const YAW0 = 0, PITCH0 = -36;
    let yaw = YAW0, pitch = PITCH0;
    const camera = () => { w.style.transform = `scale3d(${scale},${scale},${scale}) rotateX(${pitch}deg) rotateY(${yaw}deg)`; w.style.setProperty('--bb', `${-yaw}deg`); w.style.setProperty('--inv', 1 / scale); };
    // drag the scene to turn it (and tilt a little); Reset view puts it back
    const hint = document.createElement('div'); hint.className = 'turn-hint'; hint.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Drag to turn</span>';
    const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'reset-view'; reset.textContent = 'Reset view'; reset.hidden = true;
    stage.append(hint, reset);
    let drag = null;
    stage.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      drag = { x: e.clientX, y: e.clientY, yaw, pitch }; stage.setPointerCapture(e.pointerId);
      stage.classList.add('turning'); w.classList.remove('ease-cam');
    });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      yaw = Math.max(-75, Math.min(75, drag.yaw + (e.clientX - drag.x) * .35));
      pitch = Math.max(-48, Math.min(-6, drag.pitch - (e.clientY - drag.y) * .2));
      camera(); hint.classList.add('gone'); reset.hidden = Math.abs(yaw - YAW0) < 2 && Math.abs(pitch - PITCH0) < 2;
    });
    const end = () => { drag = null; stage.classList.remove('turning'); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    reset.addEventListener('click', () => { w.classList.add('ease-cam'); yaw = YAW0; pitch = PITCH0; camera(); reset.hidden = true; });
    const fit = () => { const span = (lesson && lesson.span) || 1080; scale = Math.min(stage.clientWidth / (span * .86), stage.clientHeight / (span * .54)); camera(); };
    function render() {
      const s = lesson.steps[step];
      say.textContent = s.say;
      dots.innerHTML = lesson.steps.map((_, i) => `<span class="dot${i <= step ? ' on' : ''}"></span>`).join('');
      const prev = step ? lesson.steps[step - 1].eq : [];
      eq.innerHTML = s.eq.map(t => `<span class="${prev.includes(t) ? '' : 'new'}">${esc(t)}</span>`).join('<span class="k">→</span>');
      eq.hidden = !s.eq.length;
      clearLater();
      lesson.apply(objs, step);
      btn.back.disabled = step === 0; btn.next.disabled = step === lesson.steps.length - 1;
    }
    function schedule() {
      clearTimeout(timer);
      btn.play.textContent = playing ? 'Pause' : 'Play';
      if (!playing) return;
      timer = setTimeout(() => {
        if (step < lesson.steps.length - 1) { step++; render(); schedule(); } else { playing = false; btn.play.textContent = 'Play'; }
      }, (lesson.steps[step].hold || (step === 0 ? 3600 : 4600)) * PACE);
    }
    function instant(fn) { w.classList.add('instant'); fn(); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.remove('instant'))); }
    function load(l, autoplay = !reduce) {
      clearTimeout(timer); clearLater();
      lesson = l; setWorld(w); w.innerHTML = ''; w.className = 'world';
      fit();
      if (l.pre) { // objects start off-stage, then move in for step 1
        w.classList.add('instant'); objs = l.build(); step = 0; l.pre(objs);
        requestAnimationFrame(() => requestAnimationFrame(() => { w.classList.remove('instant'); render(); }));
      } else instant(() => { objs = l.build(); step = 0; render(); });
      playing = autoplay; schedule();
    }
    btn.next.addEventListener('click', () => { if (step < lesson.steps.length - 1) { step++; render(); } playing = false; schedule(); });
    btn.back.addEventListener('click', () => { if (step > 0) { step--; render(); } playing = false; schedule(); });
    const restart = () => {
      clearLater(); step = 0;
      if (lesson.pre) { w.classList.add('instant'); lesson.pre(objs); requestAnimationFrame(() => requestAnimationFrame(() => { w.classList.remove('instant'); render(); })); }
      else instant(() => render());
    };
    btn.replay.addEventListener('click', () => { restart(); playing = true; schedule(); });
    btn.play.addEventListener('click', () => { if (!playing && step === lesson.steps.length - 1) restart(); playing = !playing; schedule(); });
    const ro = new ResizeObserver(fit); ro.observe(stage); fit();
    return { load, stop() { clearTimeout(timer); clearLater(); ro.disconnect(); } };
  }

  // HTML for a lesson area (stage + narration + controls)
  const lessonHTML = () => `
    <div class="stage" role="img" aria-label="3D math scene"><div class="world"></div><div class="eq" aria-live="polite"></div></div>
    <div class="bar">
      <div class="say-wrap"><p class="say" aria-live="polite"></p><div class="dots"></div></div>
      <div class="controls">
        <button class="c" data-a="back" type="button" aria-label="Previous step">◀</button>
        <button class="c primary" data-a="play" type="button">Play</button>
        <button class="c" data-a="next" type="button" aria-label="Next step">▶</button>
        <button class="c" data-a="replay" type="button" aria-label="Replay">↺</button>
      </div>
    </div>`;

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const reseed = s => { seed = s; };
  const plural = (n, word) => n === 1 ? word.replace(/s$/, '') : word;


  // ---------- themed movement ----------
  // how each kind of object arrives: swim, roll, hop, spin-drop, fall, or drop
  const MOVE = {
    fish:   { from: (t, side) => ({ ...t, x: t.x + side * 1000, ry: side < 0 ? 180 : 0 }), cls: 'm-swim', dur: 2300, ease: 'cubic-bezier(.25,.6,.4,1)', face: side => side < 0 ? 180 : 0 },
    ball:   { from: (t, side) => ({ ...t, x: t.x + side * 900 }), cls: 'm-roll', dur: 1800, ease: 'cubic-bezier(.2,.7,.3,1)' },
    kitten: { from: (t, side) => ({ ...t, x: t.x + side * 900, ry: side < 0 ? 180 : 0 }), cls: 'm-hop', dur: 1900, ease: 'linear', face: side => side < 0 ? 180 : 0 },
    coin:   { from: t => ({ ...t, y: (t.y || 0) + 340 }), cls: 'm-spin', dur: 1300, ease: 'cubic-bezier(.5,0,.9,.6)', land: true },
    apple:  { from: t => ({ ...t, y: (t.y || 0) + 340 }), cls: '', dur: 950, ease: 'cubic-bezier(.55,0,1,.5)', land: true },
    cube:   { from: t => ({ ...t, y: (t.y || 0) + 300, o: 0 }), cls: '', dur: 1150, ease: 'cubic-bezier(.34,1.35,.6,1)' },
  };
  const moveOf = kind => MOVE[kind] || MOVE.cube;
  // where an item waits before it arrives
  function startAt(kind, target, side = -1) { return moveOf(kind).from(target, side); }
  // move an item to its target with its themed motion
  function arrive(e, kind, target, d = 0, side = -1) {
    const m = moveOf(kind), ry = target.ry ?? (m.face ? m.face(side) : 0), key = `${target.x},${target.y || 0},${target.z}`;
    e._ry = ry;
    if (e._key === key) { place(e, { ...target, ry }); e._key = key; return; } // already there: no replay when stepping back
    e._key = key;
    place(e, { ...target, ry, d, dur: m.dur, ease: m.ease });
    if (m.cls) { later(() => e.classList.add(m.cls), d); later(() => e.classList.remove(m.cls), d + m.dur); }
    if (m.land) later(() => { e.classList.remove('m-land'); void e.offsetWidth; e.classList.add('m-land'); }, d + m.dur - 40);
  }
  // send an item off-stage (fish swim out, kittens hop out)
  function leave(e, kind, from, d = 0, side = 1) {
    const m = moveOf(kind);
    place(e, { ...from, x: from.x + side * 1000, ry: m.face ? m.face(-side) : 0, d, dur: m.dur, ease: 'cubic-bezier(.5,0,.8,.6)' });
    if (m.cls) later(() => e.classList.add(m.cls), d);
  }
  // an apple tree: canopy positions apples can hang from
  function tree(x, z) {
    const e = obj();
    sprite(e, 200, 250, `<svg viewBox="0 0 240 300" width="200" height="250" aria-hidden="true"><rect x="104" y="150" width="32" height="150" rx="10" fill="#9A6A3F"/><path d="M120 210 L86 168 M120 196 L156 160" stroke="#9A6A3F" stroke-width="14" stroke-linecap="round"/><circle cx="120" cy="96" r="80" fill="#4CC38A"/><circle cx="62" cy="120" r="52" fill="#43B27C"/><circle cx="178" cy="120" r="52" fill="#43B27C"/><circle cx="120" cy="62" r="54" fill="#5BD197"/></svg>`);
    place(e, { x, z });
    e.spots = n => Array.from({ length: n }, (_, i) => ({ x: x + ((i * 47) % 130) - 65, y: 150 + ((i * 31) % 70), z: z + 14 }));
    return e;
  }

  // two groups that are being joined or compared always get clearly different colors
  const PAIR = { cube: ['#FFC93C', '#4FA3F7'], ball: ['#4FA3F7', '#FF9F43'], apple: ['#FF5A5A', '#3CC6A8'], coin: ['#FFC93C', '#C9D1DE'], kitten: ['#FF9F43', '#9AA3B5'], eraser: ['#9B7BFF', '#FF9F43'] };
  return { line, lineW, MOVE, startAt, arrive, leave, tree, PAIR, C, shade, esc, obj, place, box, face, floor, label, mat, person, item, tenFrame, rows, SP, player, lessonHTML, later, rnd, reseed, plural };
})();
