'use strict';
/* =========================================================
   Salón: grilla de baldosas, caminos (BFS), validación
   y editor de muebles
   ========================================================= */

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ICON = { mesa: '🍽️', planta: '🪴', farol: '🏮', bebidas: '🥤', tele: '📺', rocola: '🎵' };
const tileX = c => c * TILE + 4;
const tileY = r => GY0 + r * TILE + 7;          // altura de los pies dentro de la baldosa
const tileAt = (x, y) => ({ c: Math.floor(x / TILE), r: Math.floor((y - GY0) / TILE) });

function footprint(it) {
  const d = ITEMS[it.t], out = [];
  for (let dc = 0; dc < d.w; dc++) for (let dr = 0; dr < d.h; dr++) out.push([it.c + dc, it.r + dr]);
  return out;
}
// 0 libre · 1 mueble · 2 fuera del local (la fila GR0 es pasillo y siempre está libre)
function buildGrid(layout, area) {
  const g = new Uint8Array(GC * (GR1 + 1));
  for (let r = GR0 + 1; r <= GR1; r++) for (let c = AREA[area].cols; c < GC; c++) g[r * GC + c] = 2;
  for (const it of layout) for (const [c, r] of footprint(it)) if (c >= 0 && c < GC && r >= 0 && r <= GR1) g[r * GC + c] = 1;
  return g;
}
const isFree = (g, c, r) => c >= 0 && c < GC && r >= GR0 && r <= GR1 && g[r * GC + c] === 0;

// Sillas de una mesa: el asiento está en la fila de arriba; "from" = baldosas desde donde se llega
const seatDefs = it => [
  { side: 0, from: [[it.c, it.r - 1], [it.c - 1, it.r]] },
  { side: 1, from: [[it.c + 3, it.r - 1], [it.c + 4, it.r]] },
];

// BFS desde (c0, r0) hasta el pasillo. Devuelve las baldosas [pasillo, ..., (c0, r0)] o null.
function routeFromCorridor(g, c0, r0) {
  if (!isFree(g, c0, r0)) return null;
  const N = GC * (GR1 + 1), prev = new Int16Array(N).fill(-1), seen = new Uint8Array(N);
  const q = [[c0, r0]];
  seen[r0 * GC + c0] = 1;
  for (let qi = 0; qi < q.length; qi++) {
    const [c, r] = q[qi];
    if (r === GR0) {
      const path = [[c, r]];
      for (let i = r * GC + c; prev[i] >= 0;) { i = prev[i]; path.push([i % GC, Math.floor(i / GC)]); }
      return path;
    }
    for (const [dc, dr] of DIRS) {
      const nc = c + dc, nr = r + dr;
      if (isFree(g, nc, nr) && !seen[nr * GC + nc]) { seen[nr * GC + nc] = 1; prev[nr * GC + nc] = r * GC + c; q.push([nc, nr]); }
    }
  }
  return null;
}
const seatRoute = (g, sd) => { for (const [c, r] of sd.from) { const rt = routeFromCorridor(g, c, r); if (rt) return rt; } return null; };

// null si el salón es válido; si no, el motivo (en español, se traduce al mostrarlo)
function layoutProblem(layout, area) {
  const cols = AREA[area].cols, occ = new Set();
  for (const it of layout) {
    if (!ITEMS[it.t]) return 'Mueble desconocido';
    for (const [c, r] of footprint(it)) {
      if (r === GR0) return 'El pasillo tiene que quedar libre';
      if (c < 0 || c >= cols || r < GR0 || r > GR1) return 'Fuera del local';
      const k = r * GC + c;
      if (occ.has(k)) return 'Se superpone con otro mueble';
      occ.add(k);
    }
  }
  const g = buildGrid(layout, area);
  for (const it of layout) if (it.t === 'mesa') for (const sd of seatDefs(it)) if (!seatRoute(g, sd)) return 'Deja una silla sin paso';
  return null;
}

// Arma mesas, sillas y recorridos de la jornada a partir de S.layout
function buildSalon() {
  const g = buildGrid(S.layout, S.area);
  R.tables = []; R.seats = [];
  for (const it of S.layout) {
    if (it.t !== 'mesa') continue;
    const tb = { it, px: it.c * TILE + 18, py: GY0 + it.r * TILE + 9, seats: [] };
    for (const sd of seatDefs(it)) {
      const rt = seatRoute(g, sd);
      const seat = { table: R.tables.length, side: sd.side, x: tb.px + (sd.side ? 13 : -13), y: tb.py + 4, occ: null, dirty: false, route: null, c7: 0 };
      if (rt) { seat.c7 = rt[0][0]; seat.route = rt.map(([c, r]) => ({ x: tileX(c), y: tileY(r) })); }
      tb.seats.push(R.seats.length);
      R.seats.push(seat);
    }
    R.tables.push(tb);
  }
  R.tableClaim = R.tables.map(() => null);
}
const pathToSeat = (c, s) => { const st = R.seats[s]; return [{ x: c.x, y: LANE_Y }, { x: tileX(st.c7), y: LANE_Y }, ...st.route, { x: st.x, y: st.y }]; };
const pathFromSeat = s => { const st = R.seats[s]; return [...st.route.slice().reverse(), { x: tileX(st.c7), y: LANE_Y }, { x: 6, y: LANE_Y }, { x: -14, y: QUEUE_Y + 2 }]; };

const placeProblem = it => layoutProblem(S.layout.concat([it]), S.area);
function autoPlace(type) {
  const tries = type === 'mesa' ? DEFAULT_TABLES.slice() : [];
  for (let r = GR0 + 1; r <= GR1; r++) for (let c = 0; c < GC; c++) tries.push([c, r]);
  for (const [c, r] of tries) { const it = { t: type, c, r }; if (!placeProblem(it)) return it; }
  return null;
}

// ---------- Editor ----------
const ED = { tool: 'mesa', held: null, from: null, hover: null, msg: '' };
const itemAt = (c, r) => S.layout.find(it => footprint(it).some(([fc, fr]) => fc === c && fr === r));
const editCandidate = (type, tile) => ({ t: type, c: tile.c - Math.floor((ITEMS[type].w - 1) / 2), r: tile.r });

function openEditor() {
  overlay = 'edit';
  ED.tool = 'mesa'; ED.held = null; ED.hover = null; ED.msg = '';
  hidePanel();
  renderEditBar();
  hint('editor');
}
function cancelHeld() {
  if (!ED.held) return;
  S.layout.push({ ...ED.held, c: ED.from.c, r: ED.from.r });
  ED.held = null;
}
function closeEditor() {
  cancelHeld();
  overlay = null;
  buildRuntime();
  checkAch();
  save();
  renderEditBar();
  renderPanel();
}
function editorClick(x, y) {
  const tile = tileAt(x, y);
  if (ED.held) {
    const it = editCandidate(ED.held.t, tile), p = placeProblem(it);
    if (p) { ED.msg = tr(p); SFX.bad(); } else { S.layout.push(it); ED.held = null; ED.msg = tr('Mueble ubicado.'); SFX.place(); }
  } else if (ED.tool === 'move' || ED.tool === 'sell') {
    const it = itemAt(tile.c, tile.r);
    if (!it) return;
    S.layout.splice(S.layout.indexOf(it), 1);
    if (ED.tool === 'move') { ED.held = it; ED.from = { c: it.c, r: it.r }; ED.msg = tr('Tocá dónde ponerlo.'); SFX.pop(); }
    else { const back = Math.floor(ITEMS[it.t].cost / 2); S.cash += back; ED.msg = tr('Vendido por {p}.', { p: fmt(back) }); SFX.coin(); }
  } else if (ITEMS[ED.tool]) {
    const it = editCandidate(ED.tool, tile), p = placeProblem(it);
    if (p) { ED.msg = tr(p); SFX.bad(); }
    else if (spend(ITEMS[ED.tool].cost)) { S.layout.push(it); SFX.place(); ED.msg = tr('¡Listo! {n} ubicado.', { n: tr(ITEMS[ED.tool].n) }); }
  }
  renderEditBar();
}
function renderEditBar() {
  const bar = $('editbar');
  document.body.classList.toggle('editing', overlay === 'edit');
  if (overlay !== 'edit') { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
  const next = AREA[S.area + 1];
  const tool = (k, label, dis = false, ttl = '') => `<button data-ed="${k}" class="${ED.tool === k && !ED.held ? 'on' : ''}"${dis ? ' disabled' : ''}${ttl ? ` title="${esc(ttl)}"` : ''}>${label}</button>`;
  bar.innerHTML = `<div class="ed-row">${Object.keys(ITEMS).map(k => tool(k, `${ICON[k]} ${tr(ITEMS[k].n)} ${fmt(ITEMS[k].cost)}`, S.cash < ITEMS[k].cost, ITEMS[k].d ? tr(ITEMS[k].d) : '')).join('')}
      ${tool('move', '✋ ' + tr('Mover'))}${tool('sell', '💲 ' + tr('Vender (50%)'))}</div>
    <div class="ed-row"><span class="grow">${esc(ED.held ? tr('Tocá dónde ponerlo.') : ED.msg || tr('Elegí un mueble y tocá el piso del salón.'))}</span>
      <span>🍽️ ${tablesCount()} · ✨ ${tr('Ambiente')} ${ambiance()} · <b class="gold">${fmt(S.cash)}</b></span>
      ${next ? tool('area', `🧱 ${tr(next.n)} ${fmt(next.cost)}`, S.cash < next.cost) : ''}
      <button data-ed="done" class="big">✔ ${tr('Listo')}</button></div>`;
  bar.classList.remove('hidden');
}
$('editbar').addEventListener('click', e => {
  const b = e.target.closest('[data-ed]');
  if (!b || b.disabled) return;
  ac();
  const v = b.dataset.ed;
  if (v === 'done') { closeEditor(); return; }
  if (v === 'area') {
    const next = AREA[S.area + 1];
    if (next && spend(next.cost)) { S.area++; ED.msg = tr('¡Salón ampliado!'); SFX.fanfare(); }
  } else { cancelHeld(); ED.tool = v; ED.msg = ''; }
  renderEditBar();
});

// Dibujo del editor encima del salón
function drawEditor() {
  cx.fillStyle = 'rgba(60,30,40,.28)';
  const y0 = GY0 + (GR0 + 1) * TILE, y1 = GY0 + (GR1 + 1) * TILE, x1 = AREA[S.area].cols * TILE;
  for (let c = 0; c <= AREA[S.area].cols; c++) cx.fillRect(c * TILE, y0, 1, y1 - y0);
  for (let r = GR0 + 1; r <= GR1 + 1; r++) cx.fillRect(0, GY0 + r * TILE, x1, 1);
  cx.fillStyle = 'rgba(116,185,255,.18)';
  cx.fillRect(0, GY0 + GR0 * TILE, GC * TILE, TILE);   // pasillo
  if (!ED.hover) return;
  const type = ED.held ? ED.held.t : ED.tool;
  if (ITEMS[type]) {
    const it = editCandidate(type, ED.hover), ok = !placeProblem(it), d = ITEMS[type];
    cx.globalAlpha = 0.75;
    drawItem(it);
    cx.globalAlpha = 1;
    cx.fillStyle = ok ? 'rgba(46,204,113,.35)' : 'rgba(231,76,60,.45)';
    cx.fillRect(it.c * TILE, GY0 + it.r * TILE, d.w * TILE, d.h * TILE);
  } else {
    const it = itemAt(ED.hover.c, ED.hover.r);
    if (it) {
      const d = ITEMS[it.t];
      cx.fillStyle = ED.tool === 'sell' ? 'rgba(231,76,60,.45)' : 'rgba(247,197,72,.4)';
      cx.fillRect(it.c * TILE, GY0 + it.r * TILE, d.w * TILE, d.h * TILE);
    }
  }
}
