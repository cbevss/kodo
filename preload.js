'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kodoHost', {
  version: () => ipcRenderer.invoke('kodo:version'),
  exportSave: (text) => ipcRenderer.invoke('kodo:export', text),
  importSave: () => ipcRenderer.invoke('kodo:import')
});
