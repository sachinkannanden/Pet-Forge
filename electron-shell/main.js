const { app, BrowserWindow, Tray, Menu, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;
let clickThroughEnabled = false;

// Render the 64x64 sprite frame at this scale so it's actually legible on a real
// desktop instead of a tiny 192px box.
const DISPLAY_SCALE = 4;

function loadAnimationConfig() {
  const configPath = path.join(__dirname, 'assets', 'animation-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw);
}

function createWindow() {
  const config = loadAnimationConfig();
  const frameW = (config.frameSize && config.frameSize.width) || 64;
  const frameH = (config.frameSize && config.frameSize.height) || 64;

  const winW = frameW * DISPLAY_SCALE;
  const winH = frameH * DISPLAY_SCALE;

  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: winW,
    height: winH,
    x: screenW - winW - 40,
    y: screenH - winH - 40,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 'screen-saver' level keeps the pet above fullscreen apps/taskbar on both Win/Mac.
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'build-assets', 'tray-icon.png');
  tray = new Tray(iconPath);
  tray.setToolTip('PetForge Companion');
  refreshTrayMenu();
}

function refreshTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    {
      label: clickThroughEnabled ? '✓ Click-Through Enabled' : 'Enable Click-Through',
      click: () => {
        clickThroughEnabled = !clickThroughEnabled;
        if (mainWindow) {
          // { forward: true } still lets the renderer see mousemove for hover effects
          // while real clicks pass through to whatever is behind the pet.
          mainWindow.setIgnoreMouseEvents(clickThroughEnabled, { forward: true });
        }
        refreshTrayMenu();
      },
    },
    { type: 'separator' },
    {
      label: 'Quit PetForge Companion',
      click: () => app.quit(),
    },
  ]);
  tray.setContextMenu(menu);
}

ipcMain.handle('get-animation-config', () => loadAnimationConfig());

ipcMain.handle('get-sprite-sheet-url', () => {
  const spritePath = path.join(__dirname, 'assets', 'sprite-sheet.png');
  // file:// URL, forward slashes required even on Windows.
  return 'file://' + spritePath.replace(/\\/g, '/');
});

ipcMain.handle('get-window-bounds', () => {
  if (!mainWindow) return null;
  return mainWindow.getBounds();
});

ipcMain.handle('get-screen-work-area', () => {
  if (!mainWindow) return screen.getPrimaryDisplay().workArea;
  // Use the display the window currently lives on, not always the primary one —
  // matters on multi-monitor setups.
  const [x, y] = mainWindow.getPosition();
  const display = screen.getDisplayNearestPoint({ x, y });
  return display.workArea;
});

// Renderer drives the roam/idle state machine; main process owns the actual OS
// window position. This keeps window movement clamped to the visible screen area
// no matter what the renderer asks for.
ipcMain.on('move-window-by', (event, delta) => {
  if (!mainWindow) return;
  const dx = Number(delta && delta.dx) || 0;
  const dy = Number(delta && delta.dy) || 0;

  const [x, y] = mainWindow.getPosition();
  const [winW, winH] = mainWindow.getSize();
  const display = screen.getDisplayNearestPoint({ x, y });
  const area = display.workArea;

  const minX = area.x;
  const maxX = area.x + area.width - winW;
  const minY = area.y;
  const maxY = area.y + area.height - winH;

  const newX = Math.min(maxX, Math.max(minX, x + dx));
  const newY = Math.min(maxY, Math.max(minY, y + dy));

  mainWindow.setPosition(Math.round(newX), Math.round(newY));

  // Tell the renderer whether it actually hit an edge (vs. moved freely) so it can
  // turn around instead of pushing uselessly against the screen boundary.
  event.sender.send('window-move-result', {
    x: newX,
    y: newY,
    hitLeft: newX <= minX,
    hitRight: newX >= maxX,
    hitTop: newY <= minY,
    hitBottom: newY >= maxY,
  });
});

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
