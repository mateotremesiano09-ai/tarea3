'use strict';
// Kit: carcasa común para los 100 juegos.
// Da menú, pausa, fin de juego, récord en localStorage, sonido (WebAudio),
// entrada de teclado/mouse/táctil, partículas y helpers de dibujo.
// Modos: canvas (por defecto), dom (def.dom = true) y phaser (def.phaser = {...}).
const Kit = (() => {
  const $ = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };

  // ---------- utilidades ----------
  const U = {
    rnd: (a, b) => a + Math.random() * (b - a),
    ri: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: a => a[Math.floor(Math.random() * a.length)],
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    dist: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),
    lerp: (a, b, t) => a + (b - a) * t,
    shuffle: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    rect: (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y,
    grid: (w, h, v) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (typeof v === 'function' ? v(x, y) : v))),
    copy: o => JSON.parse(JSON.stringify(o)),
  };

  // ---------- sonido ----------
  let ac = null;
  let muted = localStorage.getItem('kit-mute') === '1';
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; } catch (e) { return null; } }
  function tone(f, d = 0.1, type = 'square', vol = 0.05, f2 = 0, delay = 0) {
    if (muted) return; const a = ctx(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d = 0.3, vol = 0.12) {
    if (muted) return; const a = ctx(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const s = a.createBufferSource(), g = a.createGain(); g.gain.value = vol;
    s.buffer = b; s.connect(g).connect(a.destination); s.start();
  }
  const SFX = {
    click: () => tone(620, 0.04, 'square', 0.03),
    coin: () => { tone(988, 0.07); tone(1319, 0.12, 'square', 0.05, 0, 0.07); },
    jump: () => tone(300, 0.15, 'square', 0.04, 700),
    shoot: () => tone(900, 0.1, 'sawtooth', 0.03, 200),
    hit: () => tone(220, 0.15, 'sawtooth', 0.06, 60),
    boom: () => noise(0.4, 0.18),
    power: () => [0, 1, 2, 3].forEach(i => tone(400 + i * 200, 0.08, 'square', 0.04, 0, i * 0.06)),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, 0, i * 0.12)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, 0, i * 0.15)),
    bad: () => tone(140, 0.2, 'square', 0.04),
    note: f => tone(f || 440, 0.3, 'triangle', 0.08),
  };

  const PAD_LABEL = { ArrowLeft: '◀', ArrowRight: '▶', ArrowUp: '▲', ArrowDown: '▼', ' ': 'Acción', Enter: 'OK' };

  function game(def) {
    const file = new URLSearchParams(location.search).get('j');
    const list = window.LISTA || [];
    const idx = list.findIndex(x => x.id === file);
    const meta = list[idx] || {};
    def = Object.assign({ w: 480, h: 480, bg: '#0b1020', controls: '', title: 'Juego', id: file || 'juego' }, meta, def);
    document.title = def.title + ' · Pack de 100 juegos';
    const root = document.getElementById('kit') || document.body;

    // ---------- interfaz ----------
    const bar = $('div', 'kit-bar', root);
    const prev = list[(idx - 1 + list.length) % list.length], next = list[(idx + 1) % list.length];
    bar.innerHTML = `
      <a class="kit-btn" href="index.html">← Juegos</a>
      <div class="kit-title"><b>${def.n ? '#' + def.n + ' · ' : ''}${def.title}</b><small>${def.cat || ''}${def.engine ? ' · ' + def.engine : ''}</small></div>
      <div class="kit-hud"><span class="kit-extra"></span><span class="kit-score"></span><span class="kit-best"></span></div>
      <div class="kit-actions">
        <button class="kit-btn" data-a="pause" title="Pausa (Esc)">Pausa</button>
        <button class="kit-btn" data-a="mute" title="Sonido"></button>
        ${prev ? `<a class="kit-btn" href="jugar.html?j=${prev.id}" title="Anterior">‹</a>` : ''}
        ${next ? `<a class="kit-btn" href="jugar.html?j=${next.id}" title="Siguiente">›</a>` : ''}
      </div>`;
    const extraEl = bar.querySelector('.kit-extra'), scoreEl = bar.querySelector('.kit-score'), bestEl = bar.querySelector('.kit-best');
    const muteBtn = bar.querySelector('[data-a=mute]');
    const setMuteLabel = () => (muteBtn.textContent = muted ? 'Sonido: no' : 'Sonido: sí');
    setMuteLabel();
    muteBtn.onclick = () => { muted = !muted; localStorage.setItem('kit-mute', muted ? '1' : '0'); setMuteLabel(); muteBtn.blur(); };
    bar.querySelector('[data-a=pause]').onclick = e => { togglePause(); e.target.blur(); };

    const wrap = $('div', 'kit-wrap', root);
    const stage = $('div', 'kit-stage' + (def.dom ? ' kit-dom' : ''), wrap);
    const ov = $('div', 'kit-ov', wrap);
    if (def.dom) stage.style.width = `min(100%, ${def.w}px)`;
    else {
      stage.style.width = `min(100%, ${def.w}px, calc((100vh - 170px) * ${def.w / def.h}))`;
      stage.style.aspectRatio = `${def.w} / ${def.h}`;
    }
    const help = $('p', 'kit-help', root); help.textContent = def.controls;

    // ---------- estado del juego ----------
    const bestKey = 'kit-best-' + def.id;
    const getBest = () => { const v = localStorage.getItem(bestKey); return v == null ? null : +v; };
    let parts = [], shakeAmt = 0, inited = false, ovTime = 0; const gradCache = {};

    const g = Object.assign({
      // _perf: costo por cuadro (ms), sirve para detectar juegos lentos
      def, w: def.w, h: def.h, _perf: { n: 0, sum: 0, max: 0 }, el: stage, canvas: null, ctx: null, state: 'menu', t: 0,
      keys: new Set(), pressed: new Set(), mouse: { x: 0, y: 0, down: false, click: false, rclick: false },
      _score: 0,
      get score() { return this._score; },
      set score(v) { this._score = v; hud(); },
      get playing() { return this.state === 'play'; },
      add(n = 1) { this.score = this._score + n; },
      hud(txt) { extraEl.textContent = txt || ''; },
      sfx(name, arg) { SFX[name] && SFX[name](arg); },
      tone,
      down(...k) { return k.some(x => this.keys.has(x)); },
      hit(...k) { return k.some(x => this.pressed.has(x)); },
      over(msg) { end(msg, false); },
      win(msg) { end(msg, true); },
      save(k, v) { localStorage.setItem('kit-' + def.id + '-' + k, JSON.stringify(v)); },
      load(k, d) { try { const v = localStorage.getItem('kit-' + def.id + '-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      shake(a = 6) { shakeAmt = Math.max(shakeAmt, a); },
      burst(x, y, color = '#fff', n = 12, speed = 160) {
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.random() * speed; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6 + Math.random() * 0.4, max: 1, color, r: 2 + Math.random() * 2 }); }
      },
      float(text, x, y, color = '#fff') { parts.push({ x, y, vx: 0, vy: -40, life: 1, max: 1, color, text }); },
      // dibujo
      clear(c) { const k = this.ctx; k.fillStyle = c || def.bg; k.fillRect(0, 0, this.w, this.h); },
      // fondo degradado vertical; el gradiente se cachea porque crearlo en cada cuadro es caro
      sky(...cols) { const k = this.ctx, key = cols.join(); let gr = gradCache[key]; if (!gr) { gr = k.createLinearGradient(0, 0, 0, this.h); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); gradCache[key] = gr; } k.fillStyle = gr; k.fillRect(0, 0, this.w, this.h); },
      box(x, y, w, h, c) { this.ctx.fillStyle = c; this.ctx.fillRect(x, y, w, h); },
      circle(x, y, r, c) { const k = this.ctx; k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 6.2832); k.fill(); },
      line(x1, y1, x2, y2, c, w = 2) { const k = this.ctx; k.strokeStyle = c; k.lineWidth = w; k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); },
      rrect(x, y, w, h, r, c) { const k = this.ctx; k.fillStyle = c; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); },
      text(s, x, y, size = 20, color = '#fff', align = 'center', base = 'middle') {
        const k = this.ctx; k.font = `bold ${size}px system-ui, sans-serif`; k.fillStyle = color; k.textAlign = align; k.textBaseline = base; k.fillText(s, x, y);
      },
      // texturas generadas para Phaser (sin assets externos)
      tex(key, w, h, fn) {
        const sc = this.scene; if (sc.textures.exists(key)) return key;
        const gr = sc.make.graphics({ x: 0, y: 0, add: false }); fn(gr); gr.generateTexture(key, w, h); gr.destroy(); return key;
      },
    }, U); // U se copia sobre el literal para no perder los getters (score, playing)

    function hud() {
      if (def.noScore) { scoreEl.textContent = ''; bestEl.textContent = ''; return; }
      scoreEl.textContent = (def.scoreLabel || 'Puntos') + ': ' + g._score;
      const b = getBest(); bestEl.textContent = 'Récord: ' + (b == null ? '-' : b);
    }

    // ---------- overlay ----------
    function showOv(html, btn, action) {
      ov.innerHTML = `<div class="kit-card">${html}<button class="kit-play">${btn}</button><small>Enter o Espacio para continuar</small></div>`;
      ov.hidden = false; ovTime = performance.now();
      ov.querySelector('.kit-play').onclick = action;
      ov.querySelector('.kit-play').focus({ preventScroll: true });
    }
    function menu() {
      const b = getBest();
      showOv(`<h2>${def.title}</h2><p>${def.desc || ''}</p><p class="kit-ctrl">${def.controls}</p>${!def.noScore && b != null ? `<p>Récord: <b>${b}</b></p>` : ''}`, 'Jugar', start);
    }
    function end(msg, won) {
      if (g.state !== 'play') return;
      g.state = 'over';
      const s = g._score, b = getBest();
      let rec = false;
      if (!def.noScore) {
        const better = def.lowerIsBetter ? won && (b == null || s < b) : s > 0 && (b == null || s > b);
        if (better) { localStorage.setItem(bestKey, s); rec = true; }
      }
      hud();
      g.sfx(won ? 'win' : 'lose');
      if (scene) scene.scene.pause();
      setTimeout(() => showOv(`<h2>${won ? '¡Ganaste!' : 'Fin del juego'}</h2><p>${msg || ''}</p>${def.noScore ? '' : `<p>${def.scoreLabel || 'Puntos'}: <b>${s}</b> · Récord: <b>${getBest() ?? '-'}</b></p>`}${rec ? '<p class="kit-rec">¡Nuevo récord!</p>' : ''}`, 'Jugar de nuevo', start), 350);
    }
    function togglePause() {
      if (g.state === 'play') {
        g.state = 'pause'; if (scene) scene.scene.pause();
        showOv('<h2>Pausa</h2>', 'Continuar', togglePause);
      } else if (g.state === 'pause') {
        ov.hidden = true; g.state = 'play'; g.keys.clear(); if (scene) scene.scene.resume();
      }
    }
    function start() {
      ov.hidden = true; g.state = 'play'; g.t = 0; g._score = 0; parts = []; shakeAmt = 0;
      g.keys.clear(); g.pressed.clear(); extraEl.textContent = ''; hud();
      if (def.phaser) return startPhaser();
      if (def.dom) stage.innerHTML = '';
      def.init && def.init(g);
      inited = true;
    }

    // ---------- canvas ----------
    if (!def.dom && !def.phaser) {
      g.canvas = $('canvas', '', stage); g.canvas.width = def.w; g.canvas.height = def.h;
      g.ctx = g.canvas.getContext('2d');
      // Nitidez: el lienzo interno sigue al tamaño real en pantalla (× devicePixelRatio, máx. 2).
      // Los juegos siguen dibujando en coordenadas lógicas def.w × def.h gracias a setTransform.
      g.scale = 1;
      const ajustar = () => {
        const ancho = g.canvas.getBoundingClientRect().width || def.w;
        const s = Math.max(1, Math.min(3, ancho * Math.min(2, devicePixelRatio || 1) / def.w));
        const W = Math.round(def.w * s), H = Math.round(def.h * s);
        if (g.canvas.width !== W) { g.canvas.width = W; g.canvas.height = H; }
        g.scale = W / def.w;
      };
      new ResizeObserver(ajustar).observe(stage); ajustar();
    }

    // ---------- phaser ----------
    let pg = null, scene = null;
    function startPhaser() {
      if (pg) { scene.scene.restart(); return; }
      const P = def.phaser;
      class Main extends Phaser.Scene {
        constructor() { super('main'); }
        preload() { g.scene = this; P.preload && P.preload.call(this, g); }
        create() { scene = this; g.scene = this; P.create.call(this, g); }
        update(t, dt) {
          if (g.state === 'play') { g.t += dt / 1000; P.update && P.update.call(this, g, Math.min(dt, 50) / 1000); }
          g.pressed.clear(); g.mouse.click = false; g.mouse.rclick = false;
        }
      }
      pg = new Phaser.Game({
        type: Phaser.AUTO, width: def.w, height: def.h, parent: stage, backgroundColor: def.bg, banner: false,
        audio: { noAudio: true },
        physics: def.physics || { default: 'arcade', arcade: { gravity: { y: def.gravity || 0 }, debug: false } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: Main,
      });
    }

    // ---------- entrada ----------
    const norm = k => (k.length === 1 ? k.toLowerCase() : k);
    addEventListener('keydown', e => {
      const k = norm(e.key);
      if (g.state === 'menu' || g.state === 'over' || g.state === 'pause') {
        if ((k === 'Enter' || k === ' ') && !ov.hidden && performance.now() - ovTime > 400) { e.preventDefault(); ov.querySelector('.kit-play').click(); }
        else if (k === 'Escape' && g.state === 'pause') togglePause();
        return;
      }
      if (k === 'Escape') { togglePause(); return; }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k) && e.target.tagName !== 'INPUT') e.preventDefault();
      // Enter no debe "re-clickear" el último botón con foco: el juego maneja la tecla por su cuenta
      if (k === 'Enter' && e.target.tagName === 'BUTTON' && stage.contains(e.target)) e.preventDefault();
      if (!e.repeat) g.pressed.add(k);
      g.keys.add(k);
    });
    addEventListener('keyup', e => g.keys.delete(norm(e.key)));
    addEventListener('blur', () => g.keys.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden && g.state === 'play') togglePause(); });

    function mpos(e) {
      const c = stage.querySelector('canvas'); if (!c) return;
      const r = c.getBoundingClientRect();
      g.mouse.x = (e.clientX - r.left) * def.w / r.width;
      g.mouse.y = (e.clientY - r.top) * def.h / r.height;
    }
    stage.addEventListener('pointerdown', e => { mpos(e); if (e.button === 2) g.mouse.rclick = true; else { g.mouse.down = true; g.mouse.click = true; } ctx(); });
    addEventListener('pointerup', () => (g.mouse.down = false));
    stage.addEventListener('pointermove', mpos);
    stage.addEventListener('contextmenu', e => e.preventDefault());
    if (!def.dom) stage.style.touchAction = 'none';

    // botones táctiles opcionales
    if (def.pad) {
      const pad = $('div', 'kit-pad', root);
      def.pad.forEach(k => {
        const b = $('button', 'kit-btn', pad); b.textContent = PAD_LABEL[k] || k.toUpperCase();
        b.addEventListener('pointerdown', e => { e.preventDefault(); g.keys.add(k); g.pressed.add(k); });
        const up = () => g.keys.delete(k);
        b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up);
      });
    }

    // ---------- bucle ----------
    let last = 0;
    function frame(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      const t0 = performance.now();
      if (g.state === 'play') {
        g.t += dt;
        def.update && def.update(g, dt);
        for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) p.vy += 200 * dt; p.life -= dt; }
        parts = parts.filter(p => p.life > 0);
        shakeAmt *= 0.88; if (shakeAmt < 0.3) shakeAmt = 0;
      }
      if (inited && def.draw) {
        const k = g.ctx;
        if (k) { k.setTransform(g.scale, 0, 0, g.scale, 0, 0); k.save(); if (shakeAmt) k.translate((Math.random() - 0.5) * shakeAmt, (Math.random() - 0.5) * shakeAmt); }
        def.draw(g, k);
        if (k) {
          for (const p of parts) {
            k.globalAlpha = Math.max(0, p.life / p.max);
            if (p.text) g.text(p.text, p.x, p.y, 16, p.color);
            else { k.fillStyle = p.color; k.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
          }
          k.globalAlpha = 1; k.restore();
        }
      }
      if (g.state === 'play') { const ms = performance.now() - t0; g._perf.n++; g._perf.sum += ms; g._perf.max = Math.max(g._perf.max, ms); }
      g.pressed.clear(); g.mouse.click = false; g.mouse.rclick = false;
      requestAnimationFrame(frame);
    }
    if (!def.phaser) requestAnimationFrame(frame);

    hud();
    menu();
    window.kitGame = g; // para inspeccionar el estado desde la consola del navegador
    return g;
  }

  return { game, U, SFX };
})();
