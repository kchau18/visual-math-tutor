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
    const { x = 0, y = 0, z = 0, ry = 0, s = 1, o = 1, d = 0 } = p;
    e.style.transitionDelay = d + 'ms';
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
    const fr = face(e, w, h, 0, -h / 2, d / 2, '', opts.frontBg || color, 'front');
    face(e, w, h, 0, -h / 2, -d / 2, 'rotateY(180deg)', opts.backBg || shade(color, .85), 'back');
    face(e, d, h, w / 2, -h / 2, 0, 'rotateY(90deg)', opts.sideBg || shade(color, .78), 'side');
    face(e, d, h, -w / 2, -h / 2, 0, 'rotateY(-90deg)', opts.sideBg || shade(color, .9), 'side');
    if (!opts.noTop) face(e, w, d, 0, -h, 0, 'rotateX(90deg)', opts.topBg || shade(color, 1.12), 'top');
    if (opts.radius) for (const f of e.children) f.style.borderRadius = opts.radius + 'px';
    return fr;
  }
  function floor() { const e = obj(); const f = document.createElement('div'); f.className = 'floor'; e.appendChild(f); place(e, {}); return e; }
  function label(text, cls) { const e = obj(); const l = document.createElement('div'); l.className = 'label ' + (cls || ''); l.textContent = text; e.appendChild(l); e.set = t => { l.textContent = t; }; return e; }
  function mat(w, d, color) { const e = obj(); box(e, w, 8, d, color, { radius: 10 }); return e; }
  function person(color, hair, name) {
    const e = obj();
    const s = document.createElement('div'); s.className = 'standee';
    s.innerHTML = `<svg viewBox="0 0 72 122" width="72" height="122" aria-hidden="true">
      <rect x="12" y="52" width="48" height="62" rx="20" fill="${color}"/><rect x="12" y="104" width="48" height="12" rx="6" fill="${shade(color, .8)}"/>
      <circle cx="36" cy="32" r="22" fill="#F6C9A5"/><path d="M14 30c0-14 10-22 22-22s22 8 22 22c-6-6-14-9-22-9s-16 3-22 9z" fill="${hair}"/>
      <circle cx="28" cy="34" r="2.6" fill="#1F2A5C"/><circle cx="44" cy="34" r="2.6" fill="#1F2A5C"/>
      <path d="M29 42q7 6 14 0" stroke="#1F2A5C" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
    e.appendChild(s);
    const n = document.createElement('div'); n.className = 'name'; n.textContent = name; e.appendChild(n);
    return e;
  }
  function sprite(e, w, h, svg) { const s = document.createElement('div'); s.className = 'sprite'; Object.assign(s.style, { left: -w / 2 + 'px', top: -h + 'px', width: w + 'px', height: h + 'px' }); s.innerHTML = svg; e.appendChild(s); return s; }

  // ---------- countable items ----------
  const ITEMS = {
    cube(color) { const e = obj(); box(e, 30, 30, 30, color, { radius: 5 }); return e; },
    pack(color) {
      const e = obj(); const front = box(e, 28, 40, 8, color, { radius: 4 });
      front.innerHTML = `<svg viewBox="0 0 28 40" width="28" height="40" aria-hidden="true"><rect x="3" y="6" width="22" height="28" rx="3" fill="#fff"/><circle cx="14" cy="20" r="7" fill="#fff" stroke="${C.coral}" stroke-width="1.6"/><path d="M9 15q3 5 0 10M19 15q-3 5 0 10" stroke="${C.coral}" stroke-width="1.2" fill="none"/></svg>`;
      return e;
    },
    ball(color) { const e = obj(); sprite(e, 30, 30, `<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><defs><radialGradient id="g${color.slice(1)}" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, .65)}"/></radialGradient></defs><circle cx="15" cy="15" r="14" fill="url(#g${color.slice(1)})"/></svg>`); return e; },
    coin() { const e = obj(); sprite(e, 30, 30, `<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="#FFC93C" stroke="#D49B12" stroke-width="2"/><text x="15" y="20.5" font-family="Fredoka,Arial,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="#8A5A00">$</text></svg>`); return e; },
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
  // rows of `per`, centred
  function rows(i, n, per, cx, cz, sp = SP) {
    const r = Math.floor(i / per), c = i % per, cols = Math.min(per, n), nr = Math.ceil(n / per);
    return { x: cx + (c - (cols - 1) / 2) * sp, z: cz + (r - (nr - 1) / 2) * sp };
  }

  // ---------- player ----------
  function player(root, opts = {}) {
    const stage = root.querySelector('.stage'), w = root.querySelector('.world');
    const say = root.querySelector('.say'), eq = root.querySelector('.eq'), dots = root.querySelector('.dots');
    const btn = { back: root.querySelector('[data-a=back]'), play: root.querySelector('[data-a=play]'), next: root.querySelector('[data-a=next]'), replay: root.querySelector('[data-a=replay]') };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lesson = null, objs = null, step = 0, playing = false, timer = null, yaw = -14, pitch = -24, scale = 1;
    const camera = () => { w.style.transform = `scale3d(${scale},${scale},${scale}) rotateX(${pitch}deg) rotateY(${yaw}deg)`; };
    const fit = () => { const span = (lesson && lesson.span) || 1080; scale = Math.min(stage.clientWidth / span, stage.clientHeight / (span * .56)); camera(); };
    function render() {
      const s = lesson.steps[step];
      say.textContent = s.say;
      dots.innerHTML = lesson.steps.map((_, i) => `<span class="dot${i <= step ? ' on' : ''}"></span>`).join('');
      const prev = step ? lesson.steps[step - 1].eq : [];
      eq.innerHTML = s.eq.length ? '<span class="k">Equation</span>' + s.eq.map(t => `<span class="${prev.includes(t) ? '' : 'new'}">${esc(t)}</span>`).join('<span class="k">then</span>') : '<span class="k">The equation builds here</span>';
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
      }, step === 0 ? 3000 : (lesson.steps[step].hold || 4600));
    }
    function instant(fn) { w.classList.add('instant'); fn(); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.remove('instant'))); }
    function load(l, autoplay = !reduce) {
      clearTimeout(timer); clearLater();
      lesson = l; setWorld(w); w.innerHTML = ''; w.className = 'world';
      fit(); instant(() => { objs = l.build(); step = 0; render(); });
      playing = autoplay; schedule();
    }
    btn.next.addEventListener('click', () => { if (step < lesson.steps.length - 1) { step++; render(); } playing = false; schedule(); });
    btn.back.addEventListener('click', () => { if (step > 0) { step--; render(); } playing = false; schedule(); });
    const restart = () => instant(() => { step = 0; render(); });
    btn.replay.addEventListener('click', () => { restart(); playing = true; schedule(); });
    btn.play.addEventListener('click', () => { if (!playing && step === lesson.steps.length - 1) restart(); playing = !playing; schedule(); });
    let drag = null;
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!drag) return; yaw = Math.max(-45, Math.min(45, drag.yaw + (e.clientX - drag.x) * .25)); pitch = Math.max(-45, Math.min(-6, drag.pitch - (e.clientY - drag.y) * .2)); camera(); });
    stage.addEventListener('pointerup', () => { drag = null; });
    const ro = new ResizeObserver(fit); ro.observe(stage); fit();
    return { load, stop() { clearTimeout(timer); clearLater(); ro.disconnect(); } };
  }

  // HTML for a lesson area (stage + narration + controls)
  const lessonHTML = () => `
    <div class="stage" role="img" aria-label="3D math scene"><div class="world"></div><span class="hint">Drag to turn the scene</span></div>
    <div class="panel">
      <div><p class="say" aria-live="polite"></p><div class="dots"></div></div>
      <div class="controls">
        <button class="c" data-a="back" type="button">◀ Back</button>
        <button class="c primary" data-a="play" type="button">Play</button>
        <button class="c" data-a="next" type="button">Next ▶</button>
        <button class="c" data-a="replay" type="button">Replay</button>
      </div>
      <div class="eq"></div>
    </div>`;

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const reseed = s => { seed = s; };
  const plural = (n, word) => n === 1 ? word.replace(/s$/, '') : word;

  return { C, shade, esc, obj, place, box, face, floor, label, mat, person, item, tenFrame, rows, SP, player, lessonHTML, later, rnd, reseed, plural };
})();
