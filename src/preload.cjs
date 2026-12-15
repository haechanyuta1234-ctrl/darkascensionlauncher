const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('darkAscension', {
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  checkUpdate: () => ipcRenderer.invoke('app:check-update'),
  downloadUpdate: () => ipcRenderer.invoke('app:download-update'),
  installUpdate: () => ipcRenderer.invoke('app:install-update'),
  saveOffline: name => ipcRenderer.invoke('account:save-offline', name),
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: config => ipcRenderer.invoke('config:save', config),
  openFolder: () => ipcRenderer.invoke('launcher:open-folder'),
  status: () => ipcRenderer.invoke('launcher:status'),
  onPackProgress: cb => ipcRenderer.on('pack:progress', (_e,v)=>cb(v)),
  onUpdateAvailable: cb => ipcRenderer.on('app:update-available', (_e,v)=>cb(v)),
  onUpdateProgress: cb => ipcRenderer.on('app:update-progress', (_e,v)=>cb(v)),
  onUpdateReady: cb => ipcRenderer.on('app:update-ready', cb),
  onUpdateError: cb => ipcRenderer.on('app:update-error', (_e,v)=>cb(v))
});
