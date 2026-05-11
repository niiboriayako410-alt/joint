const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  processExcel: (filePath) => ipcRenderer.invoke('process-excel', filePath),
  saveZip: (folders) => ipcRenderer.invoke('save-zip', folders),
  selectFile: () => ipcRenderer.invoke('select-file')
});
