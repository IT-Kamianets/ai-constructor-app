// The desktop shell for Windows, macOS and Linux: one window that loads the built Angular app.
// Build the app first (`npm run build`), then start it with `npm run electron`.
// The page gets no Node.js access: contextIsolation on, nodeIntegration off, sandbox on.

const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');

const INDEX = path.join(__dirname, '..', 'dist', 'ai-constructor-app', 'browser', 'index.html');

function createWindow() {
  const window = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 360,
    minHeight: 480,
    title: 'Agent App',
    backgroundColor: '#f4f4f4',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Links to other sites open in the system browser, never inside the app window.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file:')) {
      event.preventDefault();
      if (/^https?:/.test(url)) void shell.openExternal(url);
    }
  });

  void window.loadFile(INDEX);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
