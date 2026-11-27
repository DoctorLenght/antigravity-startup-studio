const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ASSETS = path.join(ROOT, 'assets');
const SRC = path.join(ROOT, 'src');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function build() {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  fs.mkdirSync(DIST, { recursive: true });

  // 复制素材到 dist/
  for (const key of ['cosmos', 'sketch', 'wallpaper']) {
    const file = config.assets[key];
    const srcPath = path.join(ASSETS, file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing required asset: assets/${file}`);
    }
    fs.copyFileSync(srcPath, path.join(DIST, file));
  }

  // 生成配置化 antigravity-boot.html
  let html = fs.readFileSync(path.join(SRC, 'boot.template.html'), 'utf8');
  const replacements = {
    '{{BRAND}}': escapeHtml(config.brand),
    '{{BRAND_SUB}}': escapeHtml(config.brandSub),
    '{{SYSTEM_VERSION}}': escapeHtml(config.systemVersion),
    '{{OPERATOR}}': escapeHtml(config.operator),
    '{{UID}}': escapeHtml(config.uid),
    '{{LEVEL}}': escapeHtml(config.level),
    '{{COSMOS}}': `./${config.assets.cosmos}`,
    '{{SKETCH}}': `./${config.assets.sketch}`,
    '{{WALLPAPER}}': `./${config.assets.wallpaper}`,
    '{{TIMINGS_JSON}}': JSON.stringify(config.timingsMs)
  };
  for (const [token, value] of Object.entries(replacements)) {
    html = html.split(token).join(value);
  }
  fs.writeFileSync(path.join(DIST, 'antigravity-boot.html'), html, 'utf8');

  // 复制运行时与配置
  for (const file of ['theme.css', 'theme-runtime.js', 'overlay-host.cjs']) {
    fs.copyFileSync(path.join(SRC, file), path.join(DIST, file));
  }
  fs.writeFileSync(path.join(DIST, 'config.json'), JSON.stringify(config, null, 2), 'utf8');

  console.log(`[Build] Output ready at ${DIST}`);
}

if (require.main === module) {
  build();
}

module.exports = { build };
