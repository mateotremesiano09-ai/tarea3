'use strict';
/* =========================================================
   Arranque, bucle principal y entrada (mouse, táctil, teclado)
   ========================================================= */

let lastT = performance.now(), hudAcc = 0, saveAcc = 0, errShown = false;

function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  try {
    if (phase === 'title' && R && !gameActive) attractTick(dt);
    if (phase === 'day' && !paused && R) {
      // con la puerta cerrada el tiempo corre 2,5x: mismo resultado, menos espera mirando el local cerrado
      const sub = dt * speed * (R.closing ? 2.5 : 1), n = Math.ceil(sub / 0.02);   // pasos chicos: x3 no rompe la simulación
      for (let i = 0; i < n && phase === 'day' && !paused; i++) update(sub / n);
      saveAcc += dt;
      if (saveAcc > 3) { saveAcc = 0; persist(); }
    }
    draw();
  } catch (err) {
    console.error(err);
    paused = true;
    if (!errShown) { errShown = true; toast(tr('Error inesperado: {m}', { m: err.message })); }
  }
  hudAcc += dt;
  if (hudAcc > 0.1) { hudAcc = 0; updateHud(); }
  requestAnimationFrame(loop);
}

// Vitrina del título: el local atiende solo, en silencio y sin guardar nada
function attractTick(dt) {
  ATTRACT = true;
  try {
    R.midAt = -1; R.criticAt = -1;
    update(dt);
    if (R.t > 95) R.t = 22;                                   // nunca llega a cerrar
    for (const k of neededIngs()) if (stockQty(k) < 15) addStock(k, 40);
    for (const c of R.customers) if (c.pat < c.maxPat * 0.35) c.pat = c.maxPat * 0.7;   // nadie se enoja
  } finally { ATTRACT = false; }
}

// ---------- Canvas: tocar personas y mesas ----------
function canvasPos(e) {
  const rc = cv.getBoundingClientRect();
  return {
    x: (e.clientX - rc.left - cv.clientLeft) / cv.clientWidth * W,
    y: (e.clientY - rc.top - cv.clientTop) / cv.clientHeight * H,
  };
}
cv.addEventListener('pointerdown', e => {
  if (overlay === 'peek') { endPeek(); return; }
  ac();
  const p = canvasPos(e);
  if (overlay === 'edit') { ED.hover = tileAt(p.x, p.y); if (!modal) editorClick(p.x, p.y); return; }
  clickAt(p.x, p.y);
});
cv.addEventListener('pointermove', e => {
  const p = canvasPos(e);
  if (overlay === 'edit') { ED.hover = tileAt(p.x, p.y); cv.style.cursor = 'crosshair'; return; }
  if (phase !== 'day' || !R || e.pointerType !== 'mouse') return;
  R.hover = modal || overlay ? null : entityAt(p.x, p.y);
  cv.style.cursor = R.hover ? 'pointer' : 'default';
});
cv.addEventListener('pointerleave', () => { if (R) R.hover = null; ED.hover = null; cv.style.cursor = 'default'; });

// ---------- Panel ----------
panel.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  act(b.dataset.a, b.dataset.v);
});
panel.addEventListener('input', e => {
  if (e.target.dataset.draft === 'name') { DRAFT.name = cleanName(e.target.value); return; }   // sin re-dibujar: no pierde el foco
  const k = e.target.dataset.cfg;
  if (k === 'music' || k === 'sfx') { CFG[k] = Number(e.target.value) / 100; ac(); applyVolume(); saveCfg(); if (k === 'sfx') SFX.pop(); }
});
panel.addEventListener('change', e => {
  if (e.target.dataset.cfg === 'tutorial') { CFG.tutorial = e.target.checked; saveCfg(); }
});
$('importFile').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  importSave(f, s => {
    if (!s) { toast(tr('Ese archivo no es una partida válida.')); SFX.bad(); return; }
    overlay = null;
    startFromSave(s);
    save();
    toast(tr('Partida importada: día {d}', { d: s.day }));
  });
});

// ---------- HUD ----------
function togglePause() {
  ac();
  if (phase !== 'day' || modal || overlay) return;
  if (hintOpen) { closeHint(); paused = false; } else paused = !paused;
  updateHud();
}
$('bPause').onclick = togglePause;
document.querySelectorAll('.spd').forEach(b => b.onclick = () => {
  ac();
  speed = Number(b.dataset.spd);
  document.querySelectorAll('.spd').forEach(x => x.classList.toggle('on', x === b));
});
$('bTurbo').onclick = () => { ac(); useTurbo(); updateHud(); };
$('bUrgent').onclick = () => { ac(); openUrgent(); };
$('bOpts').onclick = () => { ac(); openOptions(); };
$('bMute').onclick = () => { ac(); CFG.muted = !CFG.muted; applyVolume(); saveCfg(); updateHud(); };
$('bMusic').onclick = () => { ac(); CFG.musicOn = !CFG.musicOn; applyVolume(); saveCfg(); updateHud(); };
$('hintOk').onclick = () => { ac(); closeHint(); };
$('hintSkip').onclick = () => { CFG.tutorial = false; saveCfg(); closeHint(); toast(tr('Tutorial desactivado (lo podés volver a activar en Opciones).')); };

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if ((e.code === 'Space' || e.code === 'Enter') && modal && modal.portrait) { e.preventDefault(); advanceStory(); return; }
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') document.querySelector(`.spd[data-spd="${e.code.slice(-1)}"]`).click();
  else if (e.code === 'KeyT') { ac(); useTurbo(); }
  else if (e.code === 'Escape') {
    if (hintOpen) closeHint();
    else if (overlay === 'peek') endPeek();
    else if (overlay === 'edit') { if (ED.held) { cancelHeld(); renderEditBar(); } else closeEditor(); }
    else if (overlay === 'urgent') act('urgentClose');
    else if (overlay === 'options' || phase === 'options') act('optBack');
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (phase === 'day') paused = true; persist(); }
});
window.addEventListener('pagehide', persist);

// ---------- Inicio ----------
// Idioma: ?lang=xx en la URL > el elegido en Opciones > el del navegador
const qLang = (location.search.match(/[?&]lang=(\w+)/) || [])[1];
const wantLang = qLang || CFG.lang || (/^es/i.test(navigator.language || 'es') ? 'es' : 'en');
LANG = wantLang === 'es' || LANGS[wantLang] ? wantLang : 'es';
document.documentElement.lang = LANG;
applyStaticTexts();
// Sensación de juego: clic con sonidito en todos los botones y sin el menú del navegador con el botón derecho
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) SFX.ui(); }, true);
document.addEventListener('contextmenu', e => { if (!e.target.closest('input')) e.preventDefault(); });
document.addEventListener('fullscreenchange', () => { if (phase === 'options' || overlay === 'options') renderPanel(); });
goTitle();
// Ícono de la pestaña: la pizza pixel del juego (en vez de un emoji)
(() => {
  const small = makeCanvas(16, 16);
  withCtx(small.getContext('2d'), () => drawPizza(1, 1, 'muzza'));
  $('favicon').href = upscale(small, 2).toDataURL();
})();
// El canvas se adapta a la pantalla (tamaño, zoom, pantalla completa, panel lateral)
fitCanvas();
if (window.ResizeObserver) new ResizeObserver(fitCanvas).observe(cv);
window.addEventListener('resize', fitCanvas);
requestAnimationFrame(loop);

// Acceso para pruebas automáticas: solo con ?debug en la URL
if (/[?&]debug\b/.test(location.search)) {
  window.__pp = {
    get S() { return S; }, get R() { return R; }, get phase() { return phase; }, get modal() { return modal; },
    act, update, clickAt, cleanTable, giveFaina, useTurbo, closeHint, CFG,
    resolveModal(i) { const b = modalEl.querySelector(`[data-m="${i}"]`); if (b) b.click(); },
  };
}
