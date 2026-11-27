'use strict';
/* =========================================================
   Pizzería Pixel — versión de escritorio (Electron)
   Carga el juego web copiado en ./app (npm run copy).
   ========================================================= */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const SMOKE = process.env.PP_SMOKE === '1';   // prueba automática: abre, verifica y cierra

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 640, minHeight: 400,
    backgroundColor: '#1b1020', autoHideMenuBar: true, title: 'Pizzería Pixel',
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  // Links externos (lista de deseos) en el navegador, nunca dentro del juego
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  // F11 = pantalla completa
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  const errors = [];
  win.webContents.on('console-message', e => { if (e.level === 'error') errors.push(e.message); });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  if (SMOKE) {
    win.webContents.once('did-finish-load', () => setTimeout(async () => {
      const info = await win.webContents.executeJavaScript('JSON.stringify({ phase, title: document.title, canvas: !!document.getElementById("game"), lang: LANG })');
      console.log('SMOKE', info, 'errores:', errors.length ? errors : 'ninguno');
      app.exit(errors.length ? 1 : 0);
    }, 1500));
  }
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
