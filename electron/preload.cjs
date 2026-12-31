const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('felicitaUpdater', {
  getAppVersion: () => ipcRenderer.invoke('updater:version'),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  installUpdate: (downloadUrl) => ipcRenderer.invoke('updater:install', downloadUrl),
});
