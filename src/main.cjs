const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const https = require('node:https');
const crypto = require('node:crypto');
const { autoUpdater } = require('electron-updater');

const GAME_VERSION = '1.20.1';
const FORGE_VERSION = '47.4.28'; // Confirmaremos la versión definitiva del servidor.
const MANIFEST_URL = 'https://raw.githubusercontent.com/TU_USUARIO_GITHUB/DarkAscension-Pack/main/manifest.json';
const GAME_DIR = path.join(app.getPath('appData'), '.dark-ascension');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1050, height: 680, minWidth: 850, minHeight: 570,
    backgroundColor: '#090a0e',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(() => {
  createWindow();
  autoUpdater.autoDownload = false;
  autoUpdater.on('update-available', info => win?.webContents.send('app:update-available', info.version));
  autoUpdater.on('download-progress', p => win?.webContents.send('app:update-progress', Math.round(p.percent)));
  autoUpdater.on('update-downloaded', () => win?.webContents.send('app:update-ready'));
  autoUpdater.on('error', e => win?.webContents.send('app:update-error', e.message));
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

function get(url) {
  return new Promise((resolve, reject) => https.get(url, res => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      res.resume(); return resolve(get(res.headers.location));
    }
    if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
    const chunks=[]; res.on('data', c=>chunks.push(c)); res.on('end',()=>resolve(Buffer.concat(chunks)));
  }).on('error', reject));
}
ipcMain.handle('pack:sync', async () => {
  const manifest = JSON.parse((await get(MANIFEST_URL)).toString('utf8'));
  if (manifest.minecraft !== GAME_VERSION) throw new Error('La versión de Minecraft del manifiesto no coincide.');
  if (!Array.isArray(manifest.files)) throw new Error('Manifiesto inválido.');
  let done=0;
  for (const item of manifest.files) {
    if (!item.path || item.path.includes('..') || path.isAbsolute(item.path)) throw new Error('Ruta inválida en el manifiesto.');
    const target = path.join(GAME_DIR, item.path);
    if (!target.startsWith(GAME_DIR + path.sep)) throw new Error('Ruta fuera de la carpeta del juego.');
    let valid=false;
    try { valid=crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex')===item.sha256; } catch {}
    if (!valid) {
      const data=await get(item.url);
      const hash=crypto.createHash('sha256').update(data).digest('hex');
      if (hash !== item.sha256) throw new Error(`Verificación SHA-256 fallida: ${item.path}`);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target+'.download',data); fs.renameSync(target+'.download',target);
    }
    done++; win?.webContents.send('pack:progress',{done,total:manifest.files.length,file:item.path});
  }
  return {ok:true,files:done,gameDir:GAME_DIR,forge:manifest.forge || FORGE_VERSION};
});
ipcMain.handle('app:check-update', async () => {
  try { const r=await autoUpdater.checkForUpdates(); return {ok:true,version:r?.updateInfo?.version || null}; }
  catch(e) { return {ok:false,error:e.message}; }
});
ipcMain.handle('app:download-update', async () => { await autoUpdater.downloadUpdate(); return {ok:true}; });
ipcMain.handle('app:install-update', () => autoUpdater.quitAndInstall());
ipcMain.handle('account:save-offline', (_e, name) => {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) throw new Error('Usá un nombre de 3 a 16 caracteres (letras, números o _).');
  const p=path.join(app.getPath('userData'),'offline-profile.json');
  fs.writeFileSync(p,JSON.stringify({type:'offline',name},null,2));
  return {ok:true,name};
});
ipcMain.handle('launcher:open-folder', () => { fs.mkdirSync(GAME_DIR,{recursive:true}); return shell.openPath(GAME_DIR); });
ipcMain.handle('launcher:status', () => ({minecraft:GAME_VERSION,forge:FORGE_VERSION,gameDir:GAME_DIR}));
