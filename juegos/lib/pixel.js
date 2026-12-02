'use strict';
// Kit pixel: carcasa común de los juegos, todo sobre Phaser 3 con pixel art.
// - Menú, pausa, fin, récord, medallas (bronce/plata/oro) y desafío del día (semilla igual para todos ese día).
// - Arte: carga los PNG generados por tools/arte.js (assets/comun.js + assets/<id>.js).
// - Dos formas de programar un juego:
//   a) "inmediato": init(g) / update(g, dt) / draw(g). En draw se pide qué dibujar cada cuadro
//      (g.spr, g.txt, g.rect, ...) y el kit reutiliza objetos de Phaser por debajo (pool).
//   b) "Phaser nativo": phaser: { create, update } con física, grupos, etc. (puede usar g.txt para el HUD).
const Kit = (() => {
  const $ = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };

  // ---------- utilidades (usan Math.random, que en el desafío del día queda sembrado) ----------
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
  const azarOriginal = Math.random;
  function sembrado(seed) { // mulberry32
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const hoy = () => new Date().toISOString().slice(0, 10);

  // ---------- colores: acepta letra de la paleta, #rgb, #rrggbb, rgb(), rgba(), hsl(), hsla() o número ----------
  const cacheCol = new Map();
  function color(c) {
    if (typeof c === 'number') return [c, 1];
    if (cacheCol.has(c)) return cacheCol.get(c);
    let r = [0xffffff, 1];
    const P = window.PALETA || {};
    if (c && c.length === 1 && P[c]) r = [parseInt(P[c].slice(1), 16), 1];
    else if (/^#[0-9a-f]{3}$/i.test(c)) r = [parseInt(c.slice(1).split('').map(x => x + x).join(''), 16), 1];
    else if (/^#[0-9a-f]{6}$/i.test(c)) r = [parseInt(c.slice(1), 16), 1];
    else if (/^#[0-9a-f]{8}$/i.test(c)) r = [parseInt(c.slice(1, 7), 16), parseInt(c.slice(7), 16) / 255];
    else if (/^rgba?\(/.test(c)) { const n = c.match(/[\d.]+/g).map(Number); r = [(n[0] << 16) | (n[1] << 8) | n[2], n[3] ?? 1]; }
    else if (/^hsla?\(/.test(c)) { const n = c.match(/[\d.]+/g).map(Number); r = [Phaser.Display.Color.HSLToColor((n[0] % 360) / 360, n[1] / 100, n[2] / 100).color, n[3] ?? 1]; }
    cacheCol.set(c, r); return r;
  }

  // ---------- sonido ----------
  let ac = null, muted = localStorage.getItem('kit-mute') === '1';
  function actx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; } catch (e) { return null; } }
  function tone(f, d = 0.1, type = 'square', vol = 0.05, f2 = 0, delay = 0) {
    if (muted) return; const a = actx(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), gn = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d = 0.3, vol = 0.12) {
    if (muted) return; const a = actx(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (azarOriginal() * 2 - 1) * (1 - i / data.length);
    const s = a.createBufferSource(), gn = a.createGain(); gn.gain.value = vol;
    s.buffer = b; s.connect(gn).connect(a.destination); s.start();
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
  const MEDALLAS = ['', 'Bronce', 'Plata', 'Oro'];

  function game(def) {
    const file = new URLSearchParams(location.search).get('j');
    const list = window.LISTA || [];
    const idx = list.findIndex(x => x.id === file);
    const meta = list[idx] || {};
    def = Object.assign({ w: 480, h: 480, px: 2, bg: '#0e0b1a', controls: '', title: 'Juego', id: file || 'juego' }, meta, def);
    document.title = def.title + ' · Pack de 100 juegos';
    const root = document.getElementById('kit') || document.body;

    // ---------- interfaz HTML (barra, overlay) ----------
    const bar = $('div', 'kit-bar', root);
    const prev = list[(idx - 1 + list.length) % list.length], next = list[(idx + 1) % list.length];
    bar.innerHTML = `
      <a class="kit-btn" href="index.html">← Juegos</a>
      <div class="kit-title"><b>${def.n ? '#' + def.n + ' · ' : ''}${def.title}</b><small>${def.cat || ''}</small></div>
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
    const stage = $('div', 'kit-stage', wrap);
    const ov = $('div', 'kit-ov', wrap);
    stage.style.width = `min(100%, ${def.w * 2}px, calc((100vh - 170px) * ${def.w / def.h}))`;
    stage.style.aspectRatio = `${def.w} / ${def.h}`;
    const help = $('p', 'kit-help', root); help.textContent = def.controls;

    // ---------- récords, medallas y desafío del día ----------
    const bestKey = 'kit-best-' + def.id, medKey = 'kit-medalla-' + def.id, diaKey = 'kit-diario-' + def.id;
    const getBest = () => { const v = localStorage.getItem(bestKey); return v == null ? null : +v; };
    const getDia = () => { try { const d = JSON.parse(localStorage.getItem(diaKey)); return d && d.fecha === hoy() ? d.best : null; } catch (e) { return null; } };
    const mejor = (a, b) => (b == null ? true : def.lowerIsBetter ? a < b : a > b);
    function medallaDe(s, gano) {
      const m = def.medallas; if (!m || def.noScore || (def.lowerIsBetter && !gano)) return 0;
      let n = 0; m.forEach((v, i) => { if (def.lowerIsBetter ? s <= v : s >= v) n = i + 1; }); return n;
    }
    let modo = 'normal', parts = [], inited = false, ovTime = 0;

    const g = Object.assign({
      def, w: def.w, h: def.h, px: def.px, state: 'menu', t: 0, modo: 'normal',
      keys: new Set(), pressed: new Set(), mouse: { x: 0, y: 0, down: false, click: false, rclick: false },
      _score: 0, scene: null, ctx: null,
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
      color,
      shake(a = 6) { if (escena) escena.cameras.main.shake(140, Math.min(0.03, a / 500)); },
      burst(x, y, c = '#fff', n = 12, speed = 160) {
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.random() * speed; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, max: 0.9, c }); }
      },
      float(text, x, y, c = '#fff') { parts.push({ x, y, vx: 0, vy: -34, life: 1, max: 1, c, text }); },
      // texturas generadas (solo si el arte no trae una con esa clave)
      // si el arte trae esa clave con otro tamaño, se reescala píxel a píxel al tamaño que espera el juego
      // (así no cambian las cajas de colisión de la física)
      tex(key, w, h, fn) {
        const sc = this.scene;
        if (sc.textures.exists(key)) {
          const t = sc.textures.get(key), src = t.getSourceImage();
          if (t.frameTotal <= 2 && (src.width !== w || src.height !== h)) {
            const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
            const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false; cx.drawImage(src, 0, 0, w, h);
            sc.textures.remove(key); sc.textures.addCanvas(key, cv);
          }
          return key;
        }
        const gr = sc.make.graphics({ x: 0, y: 0, add: false }); fn(gr); gr.generateTexture(key, w, h); gr.destroy(); return key;
      },
      hayArte: key => !!(escena && escena.textures.exists(key)),
      // texto persistente con la fuente pixel (para juegos Phaser nativos): devuelve un BitmapText de Phaser
      texto(x, y, str, o = {}) {
        const t = escena.add.bitmapText(x, y, 'pix', String(str)).setScale(o.s || 2).setOrigin(0.5);
        if (o.c) t.setTint(color(o.c)[0]);
        return t;
      },
    }, U);

    // ---------- dibujo inmediato (pool de objetos de Phaser reutilizados cada cuadro) ----------
    let pools = {}, usados = {}, z = 0, escena = null, faltantes = new Set();
    function tomar(tipo, crear) {
      const p = pools[tipo] || (pools[tipo] = []), i = usados[tipo] = (usados[tipo] || 0) + 1;
      let o = p[i - 1]; if (!o) { o = crear(); p.push(o); }
      return o.setVisible(true).setDepth(z++);
    }
    function inicioCuadro() { usados = {}; z = 10; }
    function finCuadro() { for (const t in pools) for (let i = usados[t] || 0; i < pools[t].length; i++) pools[t][i].setVisible(false); }
    Object.assign(g, {
      spr(key, x, y, o = {}) {
        if (!escena.textures.exists(key)) { if (!faltantes.has(key)) { faltantes.add(key); console.error('Falta el sprite: ' + key); } return null; }
        const im = tomar('img', () => escena.add.image(0, 0, key));
        im.setTexture(key, o.f || 0).setPosition(Math.round(x), Math.round(y)).setScale(o.sx ?? o.s ?? g.px, o.sy ?? o.s ?? g.px).setFlip(!!o.fx, !!o.fy)
          .setRotation(o.r || 0).setAlpha(o.a ?? 1).setOrigin(o.ox ?? 0.5, o.oy ?? 0.5);
        if (o.t != null) { const [c] = color(o.t); im.setTint(c); } else im.clearTint();
        if (o.crop) im.setCrop(...o.crop); else if (im.isCropped) im.setCrop();
        return im;
      },
      // texto con la fuente pixel. o: { c: color, s: escala, al: 'c'|'l'|'r', a: alfa, sombra: true }
      txt(s, x, y, o = {}) {
        s = String(s);
        if (o.sombra !== false) dibTxt(s, x + (o.s ?? g.px) / 2 + 0.5, y + (o.s ?? g.px) / 2 + 0.5, Object.assign({}, o, { c: '0', a: (o.a ?? 1) * 0.8 }));
        return dibTxt(s, x, y, o);
      },
      rect(x, y, w, h, c, a = 1) {
        const [col, al] = color(c), r = tomar('rect', () => escena.add.rectangle(0, 0, 1, 1, 0xffffff).setOrigin(0, 0));
        return r.setPosition(Math.round(x), Math.round(y)).setSize(Math.max(0, Math.round(w)), Math.max(0, Math.round(h))).setFillStyle(col, al * a);
      },
      // panel pixel: contorno oscuro, relleno y luz arriba
      panel(x, y, w, h, c = '2', borde = '0') {
        g.rect(x, y, w, h, borde); g.rect(x + g.px, y + g.px, w - g.px * 2, h - g.px * 2, c);
        g.rect(x + g.px, y + g.px, w - g.px * 2, g.px, '#ffffff', 0.18);
      },
      // botón inmediato: lo dibuja y devuelve true si se hizo clic este cuadro
      boton(label, x, y, w, h, o = {}) {
        const sobre = g.mouse.x >= x && g.mouse.x <= x + w && g.mouse.y >= y && g.mouse.y <= y + h;
        const off = o.desactivado;
        g.panel(x, y, w, h, off ? '1' : o.c ? o.c : sobre ? '3' : '2');
        if (o.icono) g.spr(o.icono, x + w / 2, y + h / 2 - (label ? 6 : 0), { s: o.is });
        if (label) g.txt(label, x + w / 2, y + h / 2 + (o.icono ? 10 : 1), { c: off ? '3' : o.tc || '5', s: o.s });
        return !off && sobre && g.mouse.click;
      },
      circ(x, y, r, c, a = 1) {
        const [col, al] = color(c), o = tomar('arc', () => escena.add.circle(0, 0, 1, 0xffffff));
        return o.setPosition(Math.round(x), Math.round(y)).setRadius(Math.max(0, r)).setFillStyle(col, al * a);
      },
      linea(x1, y1, x2, y2, c, w = 2, a = 1) {
        const [col, al] = color(c), o = tomar('line', () => escena.add.line(0, 0, 0, 0, 1, 1, 0xffffff).setOrigin(0, 0));
        return o.setTo(x1, y1, x2, y2).setPosition(0, 0).setLineWidth(w).setStrokeStyle(w, col, al * a);
      },
      // Graphics de Phaser limpio, en el orden de dibujo actual (para polígonos: g.gfx().fillStyle(c).fillPoints(...))
      gfx() { return tomar('gfx', () => escena.add.graphics()).clear(); },
      // fondo de mosaico con un sprite (se repite en toda el área)
      mosaico(key, x = 0, y = 0, w = def.w, h = def.h, o = {}) {
        if (!escena.textures.exists(key)) return g.spr(key, 0, 0);
        const t = tomar('tile', () => escena.add.tileSprite(0, 0, 8, 8, key).setOrigin(0, 0));
        t.setTexture(key, o.f || 0).setPosition(x, y).setSize(w, h).setTileScale(o.s ?? g.px).setTilePosition(o.dx || 0, o.dy || 0).setAlpha(o.a ?? 1);
        if (o.t != null) t.setTint(color(o.t)[0]); else t.clearTint();
        return t;
      },
      // compatibilidad con el dibujo de los juegos Canvas originales
      clear(c) { g.rect(0, 0, def.w, def.h, c || def.bg); },
      sky(...cols) { // degradado en bandas (look retro)
        const n = 16, cs = cols.map(c => color(c)[0]);
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1) * (cs.length - 1), j = Math.min(cs.length - 2, Math.floor(t)), f = t - j;
          const a = Phaser.Display.Color.IntegerToColor(cs[j]), b = Phaser.Display.Color.IntegerToColor(cs[j + 1]);
          const c = Phaser.Display.Color.GetColor(a.red + (b.red - a.red) * f, a.green + (b.green - a.green) * f, a.blue + (b.blue - a.blue) * f);
          g.rect(0, Math.floor(i * def.h / n), def.w, Math.ceil(def.h / n) + 1, c);
        }
      },
      box(x, y, w, h, c) { return g.rect(x, y, w, h, c); },
      rrect(x, y, w, h, r, c) { // esquinas recortadas en escalón, estilo pixel
        const k = Math.min(r > 0 ? g.px : 0, w / 2, h / 2);
        g.rect(x + k, y, w - 2 * k, h, c); if (k) { g.rect(x, y + k, k, h - 2 * k, c); g.rect(x + w - k, y + k, k, h - 2 * k, c); }
      },
      circle(x, y, r, c) { return g.circ(x, y, r, c); },
      line(x1, y1, x2, y2, c, w = 2) { return g.linea(x1, y1, x2, y2, c, w); },
      text(s, x, y, size = 20, c = '#fff', align = 'center') {
        return g.txt(s, x, y, { c, s: Math.max(1, Math.round(size / 9)), al: align === 'left' ? 'l' : align === 'right' ? 'r' : 'c' });
      },
    });
    function dibTxt(s, x, y, o) {
      const t = tomar('txt', () => escena.add.bitmapText(0, 0, 'pix', '').setLetterSpacing(1));
      const sc = o.s ?? g.px, al = o.al || 'c', [c, a] = color(o.c || '5');
      t.setText(s).setScale(sc).setOrigin(al === 'c' ? 0.5 : al === 'r' ? 1 : 0, o.oy ?? 0.5).setPosition(Math.round(x), Math.round(y)).setTint(c).setAlpha(a * (o.a ?? 1));
      return t;
    }

    // ---------- Phaser ----------
    let pg = null;
    const P = def.phaser || {};
    function startPhaser() {
      if (pg) { escena.scene.restart(); return; }
      class Main extends Phaser.Scene {
        constructor() { super('main'); }
        preload() {
          g.scene = this; escena = this;
          const arte = Object.assign({}, (window.ARTE || {}).comun, (window.ARTE || {})[def.id], (window.ARTE || {}).fuente);
          for (const [k, v] of Object.entries(arte)) if (!k.startsWith('__') && !this.textures.exists(k)) this.load.spritesheet(k, v[0], { frameWidth: v[1], frameHeight: v[2] });
          P.preload && P.preload.call(this, g);
        }
        create() {
          g.scene = this; escena = this; pools = {}; parts = [];
          if (!this.cache.bitmapFont.exists('pix') && this.textures.exists('fuente')) {
            const chars = window.ARTE.fuente.__extra.chars;
            this.cache.bitmapFont.add('pix', Phaser.GameObjects.RetroFont.Parse(this, { image: 'fuente', width: 5, height: 8, chars, charsPerRow: chars.length, spacing: { x: 0, y: 0 }, lineSpacing: 2 }));
          }
          this.cameras.main.setBackgroundColor(color(def.bg)[0]);
          if (P.create) P.create.call(this, g); else if (def.init) def.init(g);
          inited = true;
        }
        update(t, dtMs) {
          const dt = Math.min(dtMs, 50) / 1000;
          inicioCuadro();
          if (g.state === 'play') {
            g.t += dt;
            if (P.update) P.update.call(this, g, dt); else if (def.update) def.update(g, dt);
          }
          if (inited && def.draw && g.scene === this) def.draw(g);
          // partículas: cuadraditos de un píxel de arte y textos flotantes
          if (g.state === 'play') { for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) p.vy += 220 * dt; p.life -= dt; } parts = parts.filter(p => p.life > 0); }
          for (const p of parts) {
            const a = Math.max(0, Math.min(1, p.life / p.max));
            if (p.text) g.txt(p.text, p.x, p.y, { c: p.c, a });
            else g.rect(p.x - g.px / 2, p.y - g.px / 2, g.px, g.px, p.c, a);
          }
          finCuadro();
          g.pressed.clear(); g.mouse.click = false; g.mouse.rclick = false;
        }
      }
      pg = new Phaser.Game({
        type: Phaser.AUTO, width: def.w, height: def.h, parent: stage, backgroundColor: color(def.bg)[0], banner: false,
        pixelArt: true, roundPixels: true, audio: { noAudio: true },
        physics: def.physics || { default: 'arcade', arcade: { gravity: { y: def.gravity || 0 }, debug: false } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: Main,
      });
    }

    function hud() {
      if (def.noScore) { scoreEl.textContent = ''; bestEl.textContent = modo === 'diario' ? 'Desafío del día' : ''; return; }
      scoreEl.textContent = (def.scoreLabel || 'Puntos') + ': ' + g._score;
      const b = modo === 'diario' ? getDia() : getBest();
      bestEl.textContent = (modo === 'diario' ? 'Hoy: ' : 'Récord: ') + (b == null ? '-' : b);
    }

    // ---------- overlay ----------
    function showOv(html, botones) {
      ov.innerHTML = `<div class="kit-card">${html}<div class="kit-botones"></div><small>Enter o Espacio: ${botones[0][0]}</small></div>`;
      const caja = ov.querySelector('.kit-botones');
      botones.forEach(([txt, fn], i) => { const b = $('button', i ? 'kit-play kit-sec' : 'kit-play', caja); b.textContent = txt; b.onclick = fn; });
      ov.hidden = false; ovTime = performance.now();
      caja.firstChild.focus({ preventScroll: true });
    }
    const medHtml = () => {
      if (!def.medallas || def.noScore) return '';
      const m = +(localStorage.getItem(medKey) || 0);
      return `<p class="kit-med">${[1, 2, 3].map(i => `<span class="m${i} ${m >= i ? 'on' : ''}" title="${MEDALLAS[i]}: ${def.medallas[i - 1]}">${MEDALLAS[i]} ${def.lowerIsBetter ? '≤' : '≥'} ${def.medallas[i - 1]}</span>`).join('')}</p>`;
    };
    function menu() {
      const b = getBest(), d = getDia();
      showOv(`<h2>${def.title}</h2><p>${def.desc || ''}</p><p class="kit-ctrl">${def.controls}</p>${!def.noScore && b != null ? `<p>Récord: <b>${b}</b></p>` : ''}${medHtml()}`,
        [['Jugar', () => start('normal')], [`Desafío del día${d != null ? ' (hoy: ' + d + ')' : ''}`, () => start('diario')]]);
    }
    function end(msg, won) {
      if (g.state !== 'play') return;
      g.state = 'over';
      const s = g._score;
      let rec = false, medTxt = '';
      if (!def.noScore) {
        const valido = def.lowerIsBetter ? won : s > 0;
        if (modo === 'diario') { if (valido && mejor(s, getDia())) { localStorage.setItem(diaKey, JSON.stringify({ fecha: hoy(), best: s })); rec = true; } }
        else if (valido && mejor(s, getBest())) { localStorage.setItem(bestKey, s); rec = true; }
        const m = medallaDe(s, won), antes = +(localStorage.getItem(medKey) || 0);
        if (m > antes) localStorage.setItem(medKey, m);
        if (def.medallas) {
          const sig = def.medallas[m];
          medTxt = `<p class="kit-med">${m ? `Medalla de <b>${MEDALLAS[m]}</b>${m > antes ? ' (¡nueva!)' : ''}` : 'Sin medalla'}${sig != null ? ` · ${MEDALLAS[m + 1]} con ${def.lowerIsBetter ? '≤' : '≥'} ${sig}` : ''}</p>`;
        }
      }
      hud();
      g.sfx(won ? 'win' : 'lose');
      if (escena) escena.scene.pause();
      const titulo = modo === 'diario' ? 'Desafío del día' : won ? '¡Ganaste!' : 'Fin del juego';
      setTimeout(() => showOv(`<h2>${titulo}</h2><p>${msg || ''}</p>${def.noScore ? '' : `<p>${def.scoreLabel || 'Puntos'}: <b>${s}</b> · ${modo === 'diario' ? 'Mejor de hoy' : 'Récord'}: <b>${(modo === 'diario' ? getDia() : getBest()) ?? '-'}</b></p>`}${rec ? '<p class="kit-rec">¡Nuevo récord!</p>' : ''}${medTxt}`,
        [['Jugar de nuevo', () => start(modo)], [modo === 'diario' ? 'Modo normal' : 'Desafío del día', () => start(modo === 'diario' ? 'normal' : 'diario')]]), 350);
    }
    function togglePause() {
      if (g.state === 'play') { g.state = 'pause'; if (escena) escena.scene.pause(); showOv('<h2>Pausa</h2>', [['Continuar', togglePause]]); }
      else if (g.state === 'pause') { ov.hidden = true; g.state = 'play'; g.keys.clear(); if (escena) escena.scene.resume(); }
    }
    function start(m) {
      modo = g.modo = m || 'normal';
      Math.random = modo === 'diario' ? sembrado(hash(hoy() + def.id)) : azarOriginal;
      ov.hidden = true; g.state = 'play'; g.t = 0; g._score = 0; parts = [];
      g.keys.clear(); g.pressed.clear(); extraEl.textContent = ''; hud();
      startPhaser();
    }

    // ---------- entrada ----------
    const norm = k => (k.length === 1 ? k.toLowerCase() : k);
    addEventListener('keydown', e => {
      const k = norm(e.key);
      if (g.state !== 'play') {
        if ((k === 'Enter' || k === ' ') && !ov.hidden && performance.now() - ovTime > 400) { e.preventDefault(); ov.querySelector('.kit-play').click(); }
        else if (k === 'Escape' && g.state === 'pause') togglePause();
        return;
      }
      if (k === 'Escape') { togglePause(); return; }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Backspace'].includes(k)) e.preventDefault();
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
    stage.addEventListener('pointerdown', e => { mpos(e); if (e.button === 2) g.mouse.rclick = true; else { g.mouse.down = true; g.mouse.click = true; } actx(); });
    addEventListener('pointerup', () => (g.mouse.down = false));
    stage.addEventListener('pointermove', mpos);
    stage.addEventListener('contextmenu', e => e.preventDefault());
    stage.style.touchAction = 'none';
    if (def.pad) {
      const pad = $('div', 'kit-pad', root);
      def.pad.forEach(k => {
        const b = $('button', 'kit-btn', pad); b.textContent = PAD_LABEL[k] || k.toUpperCase();
        b.addEventListener('pointerdown', e => { e.preventDefault(); g.keys.add(k); g.pressed.add(k); });
        const up = () => g.keys.delete(k);
        b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up);
      });
    }

    hud(); menu();
    window.kitGame = g; // para inspeccionar el estado desde la consola
    return g;
  }

  return { game, U, SFX, color };
})();
