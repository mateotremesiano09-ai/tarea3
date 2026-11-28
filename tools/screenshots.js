'use strict';
/* =========================================================
   Genera capturas 1920x1080 para la tienda (Steam, itch.io).
   Uso:  node tools/screenshots.js
   Requiere Playwright (npm i -D playwright && npx playwright install chromium).
   Las capturas quedan en marketing/screenshots/.
   ========================================================= */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'marketing', 'screenshots');
const URL = lang => 'file://' + path.join(ROOT, 'index.html') + '?debug&lang=' + lang;

// Cada escena prepara el juego dentro de la página y devuelve; después se saca la foto
const SCENES = [
  {
    file: '01-dia-lleno.png', lang: 'es',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('campaign', 2);
      while (modal) modalEl.querySelector('button:not([disabled])').click();
      S.regulars = { jenny: 99 };   // sin diálogos de recompensa en medio de la foto
      buildAll({ ovens: 2, area: 1, tables: 4 });
      S.cash = 9000; S.wood = true; S.decor = 2; S.waiters = 1;
      for (const t of ['rocola', 'bebidas', 'farol', 'planta', 'planta']) { const it = autoPlace(t); if (it) S.layout.push(it); }
      for (const k of TOPS) if (!S.ings.includes(k)) S.ings.push(k);
      DRAFT.tops = ['palmitos', 'rucula']; DRAFT.name = 'La Rambla'; act('createRecipe');
      for (const k in ING) S.stock[k] = [{ q: ['masa', 'queso', 'salsa'].includes(k) ? 70 : 22, age: 0 }];   // entra en la heladera grande
      S.fridge = 2; S.weather = 'sol'; S.day = 9; S.totalSales = 2600; S.rep = 4.1;
      act('open');
      for (let i = 0; i < 1100; i++) { while (modal) modalEl.querySelector('button:not([disabled])').click(); update(0.05); }
      speed = 0; closeHint();
    },
  },
  {
    file: '02-noche-con-lluvia.png', lang: 'es',
    setup: () => {
      speed = 1; S.weather = 'lluvia';
      for (const k of ['masa', 'queso', 'salsa']) S.stock[k] = [{ q: 60, age: 0 }];
      for (let i = 0; i < 900; i++) { while (modal) modalEl.querySelector('button:not([disabled])').click(); if (phase !== 'day') break; update(0.05); }
      speed = 0; closeHint();
    },
  },
  {
    file: '03-creador-de-recetas.png', lang: 'es',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('free'); buildAll({ tables: 2 });
      S.cash = 3000; act('learn', 'fuga'); act('learn', 'pepe');
      for (const k of ['panceta', 'anana', 'rucula', 'palmitos']) S.ings.push(k);
      DRAFT.tops = ['anana', 'jamon']; DRAFT.name = 'La Polémica';
      tab = 'menu'; renderPanel(); closeHint();
      panel.scrollTop = panel.scrollHeight;
    },
  },
  {
    file: '04-editor-del-salon.png', lang: 'es',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('free'); buildAll({});
      S.cash = 5000; S.area = 2;
      for (const t of ['mesa', 'mesa', 'rocola', 'tele', 'planta']) { const it = autoPlace(t); if (it) S.layout.push(it); }
      buildRuntime(); openEditor(); closeHint();
      ED.tool = 'bebidas'; ED.hover = { c: 14, r: 11 }; renderEditBar();
    },
  },
  {
    file: '05-don-pepino.png', lang: 'es',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('campaign', 4);
    },
    wait: 400, keepModal: true,
  },
  {
    file: '07-terreno.png', lang: 'es',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('free');
      act('peek');   // saca el panel para ver el terreno
    },
  },
  {
    file: '06-english.png', lang: 'en',
    setup: () => {
      CFG.tutorial = false; CFG.muted = true;
      newGameStart('campaign', 3);
      while (modal) modalEl.querySelector('button:not([disabled])').click();
      S.regulars = { cacho: 99 };
      buildAll({ ovens: 2, tables: 2 }); S.delivery = true; S.motos = 1;
      S.event = 'partido'; S.wood = true; S.day = 6;
      for (const t of ['tele', 'planta', 'farol']) { const it = autoPlace(t); if (it) S.layout.push(it); }
      for (const k in ING) S.stock[k] = [{ q: ['masa', 'queso', 'salsa'].includes(k) ? 70 : 22, age: 0 }];   // entra en la heladera grande
      S.stock.pepperoni = [{ q: 60, age: 0 }]; S.fridge = 2;
      act('open');
      for (let i = 0; i < 1500; i++) { while (modal) modalEl.querySelector('button:not([disabled])').click(); update(0.05); }
      speed = 0; closeHint();
    },
  },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  let page = null, lang = null;
  for (const sc of SCENES) {
    if (sc.lang !== lang) {
      if (page) await page.close();
      page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      page.on('pageerror', e => errors.push(sc.file + ': ' + e.message));
      await page.goto(URL(sc.lang));
      await page.waitForTimeout(300);
      // la partida arranca en un terreno: para las fotos del local se arma lo básico (como si ya lo hubieran construido)
      await page.evaluate(() => {
        window.buildAll = o => {
          S.built = { local: true, mostrador: true };
          S.ovens = Math.max(S.ovens, o.ovens || 1); S.fridge = Math.max(S.fridge, o.fridge || 0);
          if (o.area) S.area = o.area;
          if (o.tables) S.layout = DEFAULT_TABLES.slice(0, o.tables).map(([c, r]) => ({ t: 'mesa', c, r }));
          buildRuntime();
        };
      });
      lang = sc.lang;
    }
    await page.evaluate(sc.setup);
    await page.waitForTimeout(sc.wait || 800);   // que termine el fundido de la transición
    // foto limpia: sin avisos flotantes (los diálogos de la escena de Don Pepino se dejan a propósito)
    await page.evaluate(keep => {
      toastBox.innerHTML = ''; confettiT0 = -1e9; if (R) R.cardT0 = -1e9;   // sin cartel de "Día N" ni confeti
      if (!keep) while (modal) modalEl.querySelector('button:not([disabled])').click(); }, !!sc.keepModal);
    await page.screenshot({ path: path.join(OUT, sc.file) });
    console.log('✔', sc.file);
  }
  await browser.close();
  if (errors.length) { console.error('Errores:', errors); process.exit(1); }
})();
