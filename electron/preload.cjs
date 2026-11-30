// Puente seguro entre las ventanas y el proceso principal.
// Las paginas no tienen acceso a Node: solo a estos metodos.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('puente', {
  pedirEstado: () => ipcRenderer.invoke('estado:pedir'),
  accion: (tipo, datos) => ipcRenderer.invoke('accion', tipo, datos),
  alDatos: (funcion) => {
    const escucha = (_evento, datos) => funcion(datos)
    ipcRenderer.on('datos', escucha)
    return () => ipcRenderer.removeListener('datos', escucha)
  },
  menu: (etiquetas) => ipcRenderer.invoke('barra:menu', etiquetas),
  etiquetasTray: (etiquetas) => ipcRenderer.invoke('etiquetas:tray', etiquetas),
  panelAlternar: () => ipcRenderer.invoke('panel:alternar'),
  panelCerrar: () => ipcRenderer.invoke('panel:cerrar'),
  nativo: () => ipcRenderer.invoke('nativo')
})
