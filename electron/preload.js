const { contextBridge } = require('electron')

// Exponer una API segura si en el futuro necesitamos comunicación
contextBridge.exposeInMainWorld('appInfo', {
  version: process.versions.electron
})
