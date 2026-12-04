// Test de diversión automático: un bot juega cada juego y se miden señales de "jugo" (game feel).
// Uso (necesita Playwright):  node tools/diversion.js [ids...]   (sin ids, prueba los 100)
// Escribe diversion.json en la carpeta actual y muestra el ranking (de menos a más divertido según el bot).
// Ojo: el bot juega al azar, así que los juegos de estrategia o memoria salen más bajos de lo que son.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const RAIZ = 'file://' + path.resolve(__dirname, '..');
const SEG = 20, PARALELO = 4;

async function medir(b, id) {
  const p = await b.newPage({ viewport: { width: 900, height: 760 } });
  const errores = [];
  p.on('pageerror', e => errores.push(String(e)));
  await p.goto(RAIZ + '/jugar.html?j=' + id);
  await p.waitForTimeout(500);
  try { await p.click('.kit-play', { timeout: 1500 }); } catch (e) {}
  await p.waitForTimeout(300);
  // contadores enganchados a las funciones del kit
  await p.evaluate(() => {
    const g = window.kitGame, c = window.__div = { sfx: 0, burst: 0, float: 0, spr: new Set(), scoreCambios: 0, ultScore: 0, finales: 0 };
    for (const k of ['sfx', 'tone']) { const o = g[k]; g[k] = function (...a) { c.sfx++; return o.apply(this, a); }; }
    for (const k of ['burst', 'shake']) { const o = g[k]; g[k] = function (...a) { c.burst++; return o.apply(this, a); }; }
    { const o = g.float; g.float = function (...a) { c.float++; return o.apply(this, a); }; }
    { const o = g.spr; g.spr = function (k, ...a) { c.spr.add(k); return o.call(this, k, ...a); }; }
    if (g.texto) { const o = g.texto; g.texto = function (...a) { c.float++; return o.apply(this, a); }; }
    setInterval(() => { if (g._score !== c.ultScore) { c.scoreCambios++; c.ultScore = g._score; } }, 100);
  });
  const box = await p.locator('.kit-stage').boundingBox();
  const fotos = [], toques = [];
  const teclas = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', '1', '2', '3', 'a', 'd', 'w'];
  const t0 = Date.now();
  let i = 0;
  while (Date.now() - t0 < SEG * 1000) {
    const accion = i % 2 === 0; // se alternan medio segundo con acciones y medio sin, para medir la respuesta
    if (accion) {
      const r = Math.random();
      if (r < 0.45) { const k = teclas[Math.floor(Math.random() * teclas.length)]; await p.keyboard.down(k); await p.waitForTimeout(120); await p.keyboard.up(k); }
      else if (r < 0.85) await p.mouse.click(box.x + box.width * (0.1 + Math.random() * 0.8), box.y + box.height * (0.1 + Math.random() * 0.8));
      else { const x = box.x + box.width * Math.random(), y = box.y + box.height * Math.random(); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 80, y - 60, { steps: 5 }); await p.mouse.up(); }
    }
    await p.waitForTimeout(accion ? 200 : 380);
    // si terminó la partida, se cuenta y se vuelve a jugar (los juegos que terminan muy rápido aburren)
    if (await p.isVisible('.kit-ov .kit-play')) { await p.evaluate(() => window.__div.finales++); await p.click('.kit-ov .kit-play'); await p.waitForTimeout(300); }
    try { fotos.push((await (await p.$('.kit-stage canvas')).screenshot({ type: 'jpeg', quality: 60 })).toString('base64')); toques.push(accion); } catch (e) {}
    i++;
  }
  const c = await p.evaluate(() => ({ ...window.__div, spr: window.__div.spr.size }));
  // diferencia entre fotos consecutivas, calculada en el navegador a 64x48
  const difs = await p.evaluate(async fotos => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const k = cv.getContext('2d');
    const px = async b64 => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); k.drawImage(im, 0, 0, 64, 48); return k.getImageData(0, 0, 64, 48).data; };
    const out = []; let ant = await px(fotos[0]);
    for (let j = 1; j < fotos.length; j++) { const d = await px(fotos[j]); let n = 0; for (let q = 0; q < d.length; q += 4) if (Math.abs(d[q] - ant[q]) + Math.abs(d[q + 1] - ant[q + 1]) + Math.abs(d[q + 2] - ant[q + 2]) > 40) n++; out.push(n / (64 * 48)); ant = d; }
    return out;
  }, fotos);
  const prom = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const conT = difs.filter((_, j) => toques[j + 1]), sinT = difs.filter((_, j) => !toques[j + 1]);
  await p.close();
  return { id, movimiento: prom(difs), respuesta: prom(conT) - prom(sinT), feedbackMin: (c.sfx + c.burst * 2 + c.float * 2) * 60 / SEG, progresoMin: c.scoreCambios * 60 / SEG, variedad: c.spr, finales: c.finales, errores: errores.length };
}

(async () => {
  let ids = process.argv.slice(2);
  if (!ids.length) { global.window = {}; eval(fs.readFileSync(path.join(__dirname, '..', 'lista.js'), 'utf8')); ids = window.LISTA.map(j => j.id); }
  const b = await chromium.launch(), res = [];
  for (let k = 0; k < ids.length; k += PARALELO) {
    res.push(...(await Promise.all(ids.slice(k, k + PARALELO).map(id => medir(b, id).catch(e => ({ id, error: String(e) }))))));
    process.stdout.write(`${res.length}/${ids.length}\n`);
  }
  await b.close();
  // nota 0-100: cada métrica pasada a percentil y ponderada; terminar la partida muy seguido resta
  const d = res.filter(x => !x.error), K = { movimiento: 0.25, respuesta: 0.25, feedbackMin: 0.25, progresoMin: 0.15, variedad: 0.1 };
  const pct = k => { const v = d.map(x => x[k]).sort((a, b) => a - b); return x => v.indexOf(x[k]) / Math.max(1, v.length - 1); };
  const P = Object.fromEntries(Object.keys(K).map(k => [k, pct(k)]));
  for (const x of d) x.nota = Math.round(100 * Object.entries(K).reduce((s, [k, w]) => s + P[k](x) * w, 0) - Math.max(0, x.finales - 3) * 3);
  d.sort((a, b) => a.nota - b.nota);
  for (const x of d) console.log(String(x.nota).padStart(3), x.id);
  fs.writeFileSync('diversion.json', JSON.stringify(d, null, 1));
})();
