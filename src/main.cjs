const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { autoUpdater } = require('electron-updater');

const GAME_VERSION = '1.20.1';
const FORGE_VERSION = '47.4.28'; // Confirmaremos la versión definitiva del servidor.
const GAME_DIR = path.join(app.getPath('appData'), '.dark-ascension');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1120, height: 720, minWidth: 900, minHeight: 620,
    frame: false, title: 'Dark Ascension Launcher', autoHideMenuBar: true,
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

ipcMain.on('window:minimize', () => win?.minimize());
ipcMain.on('window:toggle-maximize', () => { if (!win) return; if (win.isMaximized()) win.unmaximize(); else win.maximize(); });
ipcMain.on('window:close', () => win?.close());

ipcMain.handle('app:check-update', async () => {
  try { const r=await autoUpdater.checkForUpdates(); return {ok:true,version:r?.updateInfo?.version || null}; }
  catch(e) { return {ok:false,error:e.message}; }
});
ipcMain.handle('app:download-update', async () => { await autoUpdater.downloadUpdate(); return {ok:true}; });
ipcMain.handle('app:install-update', () => autoUpdater.quitAndInstall());
ipcMain.handle('config:get', () => {
  const p = path.join(app.getPath('userData'), 'launcher-config.json');
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return { host: '', port: '25565', name: '' }; }
});
ipcMain.handle('config:save', (_e, config) => {
  if (!config || typeof config !== 'object') throw new Error('Configuración inválida.');
  const host = String(config.host || '').trim().slice(0, 253);
  const port = String(config.port || '25565');
  const name = String(config.name || '').trim().slice(0, 16);
  if (port && (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)) throw new Error('Puerto inválido.');
  const clean = { host, port: port || '25565', name };
  const p = path.join(app.getPath('userData'), 'launcher-config.json');
  fs.writeFileSync(p, JSON.stringify(clean, null, 2));
  return clean;
});
ipcMain.handle('account:save-offline', (_e, name) => {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) throw new Error('Usá un nombre de 3 a 16 caracteres (letras, números o _).');
  const p=path.join(app.getPath('userData'),'offline-profile.json');
  fs.writeFileSync(p,JSON.stringify({type:'offline',name},null,2));
  return {ok:true,name};
});
ipcMain.handle('launcher:open-folder', () => { fs.mkdirSync(GAME_DIR,{recursive:true}); return shell.openPath(GAME_DIR); });
ipcMain.handle('launcher:status', () => ({minecraft:GAME_VERSION,forge:FORGE_VERSION,gameDir:GAME_DIR}));
