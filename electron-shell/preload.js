const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petforge', {
  getAnimationConfig: () => ipcRenderer.invoke('get-animation-config'),
  getSpriteSheetUrl: () => ipcRenderer.invoke('get-sprite-sheet-url'),
  getWindowBounds: () => ipcRenderer.invoke('get-window-bounds'),
  getScreenWorkArea: () => ipcRenderer.invoke('get-screen-work-area'),
  moveWindowBy: (dx, dy) => ipcRenderer.send('move-window-by', { dx, dy }),
  onWindowMoveResult: (callback) => {
    ipcRenderer.on('window-move-result', (_event, result) => callback(result));
  },
});
