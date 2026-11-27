const fs = require('node:fs');
const path = require('node:path');

function loadDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase().replace('.', '') || 'png';
  const mime = ext === 'jpg' ? 'jpeg' : ext;
  return `data:image/${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

/**
 * 在 Electron BrowserWindow 上挂载独立的沙箱化启动动画 WebContentsView，
 * 并在动画完成后平滑交接给主界面背景主题（白图线稿 → 彩图晕染）。
 */
exports.attachLoadingOverlay = function attachLoadingOverlay(win, electron, hubContents, options = {}) {
  const rootDir = options.rootDir || __dirname;
  const configPath = path.join(rootDir, 'config.json');
  const config = fs.existsSync(configPath)
    ? JSON.parse(fs.readFileSync(configPath, 'utf8'))
    : { assets: { sketch: 'sketch.png', wallpaper: 'wallpaper.png' }, timingsMs: { completeAfterReveal: 3600 } };

  const resolveAsset = (name) => {
    const direct = path.join(rootDir, name);
    if (fs.existsSync(direct)) return direct;
    return path.join(rootDir, 'assets', name);
  };

  const sketch = loadDataUri(resolveAsset(config.assets.sketch));
  const color = loadDataUri(resolveAsset(config.assets.wallpaper));
  const css = fs.readFileSync(path.join(rootDir, 'theme.css'), 'utf8');
  const runtime = fs.readFileSync(path.join(rootDir, 'theme-runtime.js'), 'utf8');
  const bootHtml = path.join(rootDir, 'antigravity-boot.html');
  const completeDelayMs = config.timingsMs?.completeAfterReveal || 3600;

  const view = new electron.WebContentsView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  view.setBackgroundColor?.('#00000000');

  const isAlive = () => !win.isDestroyed?.() && !view.webContents.isDestroyed?.();
  let done = false;
  let animationDone = false;
  let skip = false;
  let themeReady = false;
  let revealing = false;

  const timers = new Set();
  const later = (fn, ms) => {
    const timer = setTimeout(fn, ms);
    timers.add(timer);
    return timer;
  };

  const syncBounds = () => {
    if (isAlive()) {
      const [width, height] = win.getContentSize();
      view.setBounds({ x: 0, y: 0, width, height });
    }
  };

  function cleanup() {
    if (done) return;
    done = true;
    for (const timer of timers) clearTimeout(timer);
    win.off?.('resize', syncBounds);
    try {
      if (!win.isDestroyed?.()) win.contentView.removeChildView(view);
    } catch {}
    if (!view.webContents.isDestroyed?.()) view.webContents.close();
  }

  async function reveal() {
    if (done || revealing || !animationDone || !themeReady) return;
    revealing = true;
    try {
      await hubContents.executeJavaScript(`window.__agStartupTheme?.reveal(${JSON.stringify(!skip)})`);
      if (isAlive()) {
        await view.webContents.executeJavaScript('document.documentElement.classList.add("native-handoff")');
      }
      later(cleanup, 400);
    } catch {
      cleanup();
    }
  }

  async function installTheme() {
    if (hubContents.isDestroyed?.() || win.isDestroyed?.()) return;
    try {
      await hubContents.insertCSS(css);
      await hubContents.executeJavaScript(
        `${runtime}\n;installAntigravityTheme(${JSON.stringify({ color, sketch })}, ${JSON.stringify({ completeDelayMs })})`
      );
      themeReady = true;
      if (done) {
        await hubContents.executeJavaScript('window.__agStartupTheme?.reveal(false)');
      } else {
        await reveal();
      }
    } catch {
      if (animationDone) cleanup();
    }
  }

  view.webContents.on('console-message', (...args) => {
    const msg =
      args.find((a) => a && typeof a === 'object' && typeof a.message === 'string')?.message ||
      args.find((a) => typeof a === 'string' && a.startsWith('AG_STARTUP:'));

    if (msg === 'AG_STARTUP:start') {
      later(() => {
        animationDone = true;
        skip = true;
        if (themeReady) void reveal();
        else cleanup();
      }, 30000);
    }
    if (msg === 'AG_STARTUP:reveal' || msg === 'AG_STARTUP:skip') {
      animationDone = true;
      skip = msg.endsWith(':skip');
      void reveal();
      later(() => {
        if (!done && !themeReady) cleanup();
      }, 20000);
    }
  });

  view.webContents.on('render-process-gone', () => {
    void hubContents.executeJavaScript('window.__agStartupTheme?.reveal(false)').catch(() => {});
    cleanup();
  });

  view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.contentView.addChildView(view);
  syncBounds();
  win.on('resize', syncBounds);
  win.once('closed', () => {
    hubContents.off?.('did-finish-load', installTheme);
    cleanup();
  });
  hubContents.on('did-finish-load', installTheme);

  view.webContents.loadFile(bootHtml, { query: { native: '1' } }).catch(() => cleanup());
};
