'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kodoHost', {
  version: () => ipcRenderer.invoke('kodo:version'),
  exportSave: (text) => ipcRenderer.invoke('kodo:export', text),
  importSave: () => ipcRenderer.invoke('kodo:import'),
  updateState: () => ipcRenderer.invoke('kodo:update-state'),
  updateCheck: (auto, manual) => ipcRenderer.invoke('kodo:update-check', { auto: auto === true, manual: manual === true }),
  updateAuto: (on) => ipcRenderer.invoke('kodo:update-auto', on === true),
  updateInstall: () => ipcRenderer.invoke('kodo:update-install'),
  onUpdate: (fn) => { ipcRenderer.on('kodo:update', (_e, state) => fn(state)); }
});
