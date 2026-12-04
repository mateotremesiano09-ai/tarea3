'use strict';
// Kit pixel: carcasa común de los juegos, todo sobre Phaser 3 con pixel art.
// - Menú, pausa, fin, récord y medallas (bronce/plata/oro).
// - Arte: carga los PNG generados por tools/arte.js (assets/comun.js + assets/<id>.js).
// - Dos formas de programar un juego:
//   a) "inmediato": init(g) / update(g, dt) / draw(g). En draw se pide qué dibujar cada cuadro
//      (g.spr, g.txt, g.rect, ...) y el kit reutiliza objetos de Phaser por debajo (pool).
//   b) "Phaser nativo": phaser: { create, update } con física, grupos, etc. (puede usar g.txt para el HUD).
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
  const azarOriginal = Math.random;
  function sembrado(seed) { // mulberry32
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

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
  // Todo sale de un bus maestro (efectos + música) con un compresor suave para que no sature.
  let ac = null, master = null, busMus = null, muted = localStorage.getItem('kit-mute') === '1';
  let musicaOn = localStorage.getItem('kit-musica') !== '0';
  function actx() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
        master = ac.createGain(); master.gain.value = 0.9; master.connect(comp).connect(ac.destination);
        busMus = ac.createGain(); busMus.gain.value = 0.55; busMus.connect(master);
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  // nota con envolvente (ataque corto, caída exponencial), barrido de frecuencia opcional y vibrato opcional
  function tone(f, d = 0.1, type = 'square', vol = 0.05, f2 = 0, delay = 0, destino, vib = 0) {
    if (muted) return; const a = actx(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), gn = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    if (vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 6; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(destino || master); o.start(t); o.stop(t + d + 0.03);
  }
  // ruido blanco filtrado (explosiones, golpes, platillos); el filtro puede barrer de f a f2
  function noise(d = 0.3, vol = 0.12, tipo = 'lowpass', f = 1800, f2 = 120, delay = 0, destino) {
    if (muted) return; const a = actx(); if (!a) return;
    const t = a.currentTime + delay, b = a.createBuffer(1, Math.max(1, a.sampleRate * d), a.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = azarOriginal() * 2 - 1;
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain();
    fl.type = tipo; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.buffer = b; src.connect(fl).connect(gn).connect(destino || master); src.start(t); src.stop(t + d + 0.02);
  }
  const arp = (fs, paso, d, tipo, vol) => fs.forEach((f, i) => tone(f, d, tipo, vol, 0, i * paso));
  const SFX = {
    click: () => { tone(1200, 0.03, 'square', 0.025); tone(600, 0.04, 'triangle', 0.03, 0, 0.01); },
    coin: () => { tone(988, 0.06, 'square', 0.045); tone(1319, 0.18, 'square', 0.045, 0, 0.06, null, 8); },
    jump: () => tone(260, 0.18, 'square', 0.04, 820),
    shoot: () => { tone(1400, 0.09, 'sawtooth', 0.03, 240); noise(0.05, 0.03, 'highpass', 3000, 0); },
    hit: () => { tone(260, 0.12, 'square', 0.05, 70); noise(0.08, 0.08, 'bandpass', 900, 300); },
    boom: () => { noise(0.55, 0.22, 'lowpass', 2400, 60); tone(110, 0.4, 'sine', 0.12, 35); },
    power: () => arp([523, 659, 784, 1047, 1319], 0.05, 0.1, 'square', 0.035),
    win: () => { arp([523, 659, 784, 1047], 0.1, 0.16, 'square', 0.04); arp([262, 330, 392, 523], 0.1, 0.18, 'triangle', 0.06); tone(1047, 0.5, 'square', 0.035, 0, 0.42, null, 10); },
    lose: () => { arp([494, 440, 392, 330], 0.14, 0.2, 'square', 0.035); tone(247, 0.6, 'triangle', 0.07, 165, 0.56); },
    bad: () => { tone(180, 0.12, 'square', 0.04); tone(120, 0.18, 'square', 0.04, 0, 0.09); },
    note: f => tone(f || 440, 0.3, 'triangle', 0.08),
  };

  // música chiptune de fondo: un loop de 4 compases generado con una semilla del juego
  // (bajo + arpegio + melodía en escala pentatónica), así cada juego tiene su tema.
  const ESCALA = [0, 2, 4, 7, 9];
  const notaF = n => 440 * Math.pow(2, (n - 69) / 12);
  let musica = null;
  function crearTema(id) {
    const r = sembrado(hash(id)), tonica = 45 + Math.floor(r() * 10), tempo = 96 + Math.floor(r() * 50);
    const prog = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [3, 7, 10]].sort(() => r() - 0.5).slice(0, 4);
    prog[0] = [0, 4, 7]; // empieza en la tónica
    const mel = [];
    for (let i = 0; i < 32; i++) mel.push(r() < 0.62 ? 12 + ESCALA[Math.floor(r() * 5)] + (r() < 0.25 ? 12 : 0) : null);
    return { tonica, paso: 60 / tempo / 2, prog, mel, onda: r() < 0.5 ? 'square' : 'triangle' };
  }
  function musicaPaso(tema, i, t) {
    const a = ac, comp = Math.floor(i / 8) % 4, acorde = tema.prog[comp], k = i % 8, base = tema.tonica;
    const nota = (n, d, tipo, vol, delay) => tone(notaF(n), d, tipo, vol, 0, delay, busMus);
    const delay = Math.max(0, t - a.currentTime);
    if (k % 4 === 0) nota(base - 12 + acorde[0], tema.paso * 3.5, 'triangle', 0.09, delay); // bajo
    nota(base + 12 + acorde[k % 3], tema.paso * 0.9, 'square', 0.012, delay);                // arpegio
    const m = tema.mel[i % 32]; if (m != null) nota(base + m, tema.paso * 1.8, tema.onda, 0.03, delay); // melodía
    if (k % 2 === 1) noise(0.04, 0.025, 'highpass', 6000, 0, delay, busMus);                  // hi-hat
  }
  function musicaStart(id) {
    musicaStop(); if (muted || !musicaOn) return; const a = actx(); if (!a) return;
    const tema = crearTema(id); let i = 0, prox = a.currentTime + 0.1;
    musica = setInterval(() => { while (prox < ac.currentTime + 0.25) { musicaPaso(tema, i++, prox); prox += tema.paso; } }, 60);
  }
  function musicaStop() { if (musica) { clearInterval(musica); musica = null; } }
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
        <button class="kit-btn" data-a="musica" title="Música de fondo"></button>
        ${prev ? `<a class="kit-btn" href="jugar.html?j=${prev.id}" title="Anterior">‹</a>` : ''}
        ${next ? `<a class="kit-btn" href="jugar.html?j=${next.id}" title="Siguiente">›</a>` : ''}
      </div>`;
    const extraEl = bar.querySelector('.kit-extra'), scoreEl = bar.querySelector('.kit-score'), bestEl = bar.querySelector('.kit-best');
    const muteBtn = bar.querySelector('[data-a=mute]');
    const setMuteLabel = () => (muteBtn.textContent = muted ? 'Sonido: no' : 'Sonido: sí');
    setMuteLabel();
    muteBtn.onclick = () => { muted = !muted; localStorage.setItem('kit-mute', muted ? '1' : '0'); setMuteLabel(); muteBtn.blur(); muted ? musicaStop() : g.state === 'play' && musicaStart(def.id); };
    const musBtn = bar.querySelector('[data-a=musica]');
    const setMusLabel = () => (musBtn.textContent = musicaOn ? 'Música: sí' : 'Música: no');
    setMusLabel();
    musBtn.onclick = () => { musicaOn = !musicaOn; localStorage.setItem('kit-musica', musicaOn ? '1' : '0'); setMusLabel(); musBtn.blur(); musicaOn && g.state === 'play' ? musicaStart(def.id) : musicaStop(); };
    bar.querySelector('[data-a=pause]').onclick = e => { togglePause(); e.target.blur(); };
    const wrap = $('div', 'kit-wrap', root);
    const stage = $('div', 'kit-stage', wrap);
    const ov = $('div', 'kit-ov', wrap);
    stage.style.width = `min(100%, ${def.w * 2}px, calc((100vh - 170px) * ${def.w / def.h}))`;
    stage.style.aspectRatio = `${def.w} / ${def.h}`;
    const help = $('p', 'kit-help', root); help.textContent = def.controls;

    // ---------- récords y medallas ----------
    const bestKey = 'kit-best-' + def.id, medKey = 'kit-medalla-' + def.id;
    const getBest = () => { const v = localStorage.getItem(bestKey); return v == null ? null : +v; };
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
      tone, noise,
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
      texturaPixel: (k, rx, ry) => texturaPixel(k, rx, ry),
      geo: (tipo, ...a) => geo(tipo, ...a),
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
    // ---------- 3D con three.js (def.tres = { crear(g, THREE), actualizar(g, dt) }) ----------
    // Se dibuja a baja resolución (def.res3, por defecto la mitad) y el navegador lo agranda sin suavizar: look pixel.
    function iniciarTres(sc) {
      const T = window.THREE;
      if (g.sin3d) return;
      if (!g.ren3) {
        try { g.ren3 = new T.WebGLRenderer({ antialias: false }); } catch (e) {
          // sin WebGL (placa de video vieja o bloqueada): se avisa en vez de quedar la pantalla negra
          g.sin3d = true; console.warn('Sin WebGL:', e);
          stage.insertAdjacentHTML('beforeend', '<div class="kit-sin3d">Este juego necesita 3D (WebGL) y este navegador no lo tiene activado.<br>Probá con Chrome o Firefox actualizados, o elegí otro juego.</div>');
          return;
        }
        const c = g.ren3.domElement; c.className = 'kit-3d';
        Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated', zIndex: '0' });
        stage.style.position = 'relative'; stage.insertBefore(c, stage.firstChild);
        const f = def.res3 || 0.5; g.ren3.setSize(Math.round(def.w * f), Math.round(def.h * f), false);
        g.ren3.setClearColor(color(def.bg)[0]);
        sc.game.canvas.style.position = 'relative'; sc.game.canvas.style.zIndex = '1';
      }
      // al reiniciar se liberan en la GPU las geometrías de la partida anterior (las cacheadas con g.geo se reusan)
      if (g.escena3) { const usadas = new Set(Object.values(geoCache)); g.escena3.traverse(o => { if (o.geometry && !usadas.has(o.geometry)) o.geometry.dispose(); }); g.ren3.renderLists.dispose(); }
      g.escena3 = new T.Scene(); g.escena3.fog = new T.Fog(color(def.bg)[0], def.niebla || 30, (def.niebla || 30) * 2.2);
      g.cam3 = new T.PerspectiveCamera(def.fov || 60, def.w / def.h, 0.1, 300);
      g.T = T;
      def.tres.crear(g, T);
    }
    // geometría compartida por tipo y medidas: crear una por objeto (cada pino, cada bala) llena la GPU y nunca se libera
    const geoCache = {};
    function geo(tipo, ...a) { const k = tipo + ':' + a.join(','); return geoCache[k] || (geoCache[k] = new window.THREE[tipo](...a)); }
    // textura pixel (sin suavizar) a partir de un sprite del arte del juego
    const texCache = {};
    function texturaPixel(key, rx = 1, ry = 1) {
      const T = window.THREE, ck = key + rx + 'x' + ry;
      if (texCache[ck]) return texCache[ck];
      const arte = Object.assign({}, (window.ARTE || {}).comun, (window.ARTE || {})[def.id]);
      const t = new T.TextureLoader().load(arte[key] ? arte[key][0] : '');
      t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false;
      if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); }
      return (texCache[ck] = t);
    }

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
          if (def.tres) iniciarTres(this); else this.cameras.main.setBackgroundColor(color(def.bg)[0]);
          // fondo opcional: si el arte trae un sprite 'escenario' se repite detrás de todo (def.fondoVel lo desplaza)
          g.escenario = this.textures.exists('escenario') ? this.add.tileSprite(0, 0, def.w, def.h, 'escenario').setOrigin(0).setScrollFactor(0).setDepth(-1000).setTileScale(def.fondoEsc || g.px) : null;
          if (P.create) P.create.call(this, g); else if (def.init) def.init(g);
          inited = true;
        }
        update(t, dtMs) {
          const dt = Math.min(dtMs, 50) / 1000;
          inicioCuadro();
          if (g.state === 'play') {
            g.t += dt;
            if (g.escenario && def.fondoVel) { g.escenario.tilePositionX += (def.fondoVel[0] || 0) * dt; g.escenario.tilePositionY += (def.fondoVel[1] || 0) * dt; }
            if (def.tres) { if (!g.sin3d) def.tres.actualizar(g, dt); }
            else if (P.update) P.update.call(this, g, dt); else if (def.update) def.update(g, dt);
          }
          if (def.tres && g.ren3 && g.escena3) g.ren3.render(g.escena3, g.cam3);
          if (inited && def.draw && g.scene === this && !g.sin3d) def.draw(g);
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
        pixelArt: true, roundPixels: true, audio: { noAudio: true }, transparent: !!def.tres,
        physics: def.physics || { default: 'arcade', arcade: { gravity: { y: def.gravity || 0 }, debug: false } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: Main,
      });
    }

    function hud() {
      if (def.noScore) { scoreEl.textContent = ''; bestEl.textContent = ''; return; }
      scoreEl.textContent = (def.scoreLabel || 'Puntos') + ': ' + g._score;
      if (g._score !== hud.ult) { if (hud.ult != null && g._score > hud.ult) { scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop'); } hud.ult = g._score; }
      const b = getBest();
      bestEl.textContent = 'Récord: ' + (b == null ? '-' : b);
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
      // de fondo, la miniatura del juego en acción (oscurecida) para ver de qué se trata antes de jugar
      ov.style.backgroundImage = `linear-gradient(rgba(20,10,50,.55), rgba(20,10,50,.55)), url(miniaturas/${def.id}.jpg)`;
      ov.style.backgroundSize = 'cover'; ov.style.backgroundPosition = 'center'; ov.style.imageRendering = 'pixelated';
      const b = getBest();
      showOv(`<h2>${def.title}</h2><p>${def.desc || ''}</p><p class="kit-ctrl">${def.controls}</p>${!def.noScore && b != null ? `<p>Récord: <b>${b}</b></p>` : ''}${medHtml()}`,
        [['Jugar', () => start()]]);
    }
    function end(msg, won) {
      if (g.state !== 'play') return;
      g.state = 'over'; musicaStop();
      const s = g._score;
      let rec = false, medTxt = '';
      if (!def.noScore) {
        const valido = def.lowerIsBetter ? won : s > 0;
        if (valido && mejor(s, getBest())) { localStorage.setItem(bestKey, s); rec = true; }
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
      const titulo = won ? '¡Ganaste!' : 'Fin del juego';
      setTimeout(() => showOv(`<h2>${titulo}</h2><p>${msg || ''}</p>${def.noScore ? '' : `<p>${def.scoreLabel || 'Puntos'}: <b>${s}</b> · Récord: <b>${getBest() ?? '-'}</b></p>`}${rec ? '<p class="kit-rec">¡Nuevo récord!</p>' : ''}${medTxt}`,
        [['Jugar de nuevo', () => start()], ['Otros juegos', () => (location.href = 'index.html')]]), 350);
    }
    function togglePause() {
      if (g.state === 'play') { g.state = 'pause'; musicaStop(); if (escena) escena.scene.pause(); showOv('<h2>Pausa</h2>', [['Continuar', togglePause]]); }
      else if (g.state === 'pause') { ov.hidden = true; g.state = 'play'; g.keys.clear(); if (escena) escena.scene.resume(); musicaStart(def.id); }
    }
    function start() {
      ov.style.backgroundImage = '';
      ov.hidden = true; g.state = 'play'; g.t = 0; g._score = 0; parts = [];
      g.keys.clear(); g.pressed.clear(); extraEl.textContent = ''; hud();
      startPhaser(); musicaStart(def.id);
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
    // últimos juegos abiertos (los muestra el lanzador en "Recientes")
    try { const r = JSON.parse(localStorage.getItem('kit-recientes') || '[]').filter(x => x !== def.id); localStorage.setItem('kit-recientes', JSON.stringify([def.id, ...r].slice(0, 12))); } catch (e) { localStorage.removeItem('kit-recientes'); }
    return g;
  }

  return { game, U, SFX, color };
})();
