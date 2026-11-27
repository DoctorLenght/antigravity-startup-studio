const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const { build } = require('../scripts/build.cjs');

test('Build generates dist/ with valid HTML, pure-code SVG logo, and all assets', () => {
  build();
  const html = fs.readFileSync(path.join(DIST, 'antigravity-boot.html'), 'utf8');
  assert(!html.includes('{{'), 'Unreplaced template placeholder found');
  assert(html.includes('id="agArchPath"'), 'Pure-code SVG logo path missing');
  assert(html.includes('AG_STARTUP:reveal') && html.includes('AG_STARTUP:skip'));

  for (const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }
  for (const m of html.matchAll(/(?:src="|url\(")(\.\/[^")]+)/g)) {
    assert(fs.existsSync(path.join(DIST, m[1])), `Missing asset in dist: ${m[1]}`);
  }
});

test('Theme CSS enforces sketch (z=1) underneath color (z=2) for clean bloom order', () => {
  const css = fs.readFileSync(path.join(DIST, 'theme.css'), 'utf8');
  assert.match(css, /\.ag-bg-sketch\s*\{[^}]*z-index:\s*1/);
  assert.match(css, /\.ag-bg-color\s*\{[^}]*z-index:\s*2/);
  assert.match(css, /\.ag-bg-veil\s*\{[^}]*z-index:\s*3/);
});

test('Theme runtime mounts sketch before color and reveals cleanly', () => {
  const runtimeSrc = fs.readFileSync(path.join(DIST, 'theme-runtime.js'), 'utf8');
  new vm.Script(runtimeSrc);
  assert(runtimeSrc.includes("['sketch', assets.sketch], ['color', assets.color]"));
});

test('Electron overlay-host handles native handoff, skip, and cleanup safely', async () => {
  const { attachLoadingOverlay } = require(path.join(DIST, 'overlay-host.cjs'));
  const created = [];
  const removed = [];

  class MockContents extends EventEmitter {
    constructor() { super(); this.expressions = []; this.destroyed = false; }
    isDestroyed() { return this.destroyed; }
    async insertCSS(css) { this.css = css; return 'css-key'; }
    async executeJavaScript(code) { this.expressions.push(code); return true; }
    async loadFile(file, options) { this.file = file; this.options = options; }
    setWindowOpenHandler(fn) { this.popupHandler = fn; }
    close() { this.destroyed = true; }
  }

  class MockView {
    constructor(options) { this.options = options; this.webContents = new MockContents(); created.push(this); }
    setBounds(b) { this.bounds = b; }
    setBackgroundColor(c) { this.background = c; }
  }

  const win = new EventEmitter();
  win.isDestroyed = () => false;
  win.getContentSize = () => [1280, 720];
  win.contentView = { addChildView() {}, removeChildView(v) { removed.push(v); } };

  const hub = new MockContents();
  attachLoadingOverlay(win, { WebContentsView: MockView }, hub, { rootDir: DIST });

  const view = created[0];
  assert.equal(view.options.webPreferences.sandbox, true);
  assert.equal(view.options.webPreferences.nodeIntegration, false);
  assert.equal(view.webContents.options.query.native, '1');

  hub.emit('did-finish-load');
  await new Promise((r) => setImmediate(r));
  assert.equal(removed.length, 0);

  view.webContents.emit('console-message', {}, { message: 'AG_STARTUP:reveal' });
  await new Promise((r) => setTimeout(r, 460));
  assert.equal(removed.length, 1);
  assert(hub.expressions.some((x) => x === 'window.__agStartupTheme?.reveal(true)'));

  win.emit('closed');
  assert.equal(win.listenerCount('resize'), 0);
  assert.equal(hub.listenerCount('did-finish-load'), 0);
});
