<div align="center">

# 🚀 Antigravity Startup Studio

**科幻风中英双语启动动画 · 纯代码 SVG 渐变标志 · Web Audio 合成音效 · 线稿→彩图无缝背景套件**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-6366f1?logo=githubpages&logoColor=white)](https://doctorlenght.github.io/antigravity-startup-studio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](#核心特性)
[![Tests](https://img.shields.io/badge/Tests-node%3Atest%20passing-success.svg)](#开发与测试)

**[🌐 在线预览启动动画效果（GitHub Pages）](https://doctorlenght.github.io/antigravity-startup-studio/)**

</div>

---

## ✨ 项目简介

**Antigravity Startup Studio** 是一套轻量、零外部依赖的科幻风格启动动画与工作区背景过渡套件。  
项目以纯原生 **HTML / CSS / JavaScript + SVG + Web Audio API** 实现完整的五阶段反重力启动流程，并在启动结束后通过 **「黑底白线稿展开 → 全彩背景平滑晕染」** 的双层过渡自然衔接至主界面，既支持浏览器直接预览，也提供解耦的 Electron `WebContentsView` 沙箱挂载模块，方便开发者快速复刻与二次定制。

---

## 🌟 核心特性

- **零外部依赖，开箱即用**：无需 `npm install`，仅依赖 Node.js 18+ 标准库即可完成构建、本地预览与自动化测试。
- **纯代码 SVG 渐变标志**：使用贝塞尔曲线与多层径向光晕剪裁还原反重力悬浮拱形标志，告别 PNG 抠图锯齿与生硬切入。
- **内置 Web Audio 科幻音效**：纯前端实时合成确认扫光、神经核心唤醒和弦、权限流高频滴答、双光环锁定提示与欢迎大三和弦，支持一键静音。
- **线稿 → 彩图精准层序**：严格固定 `sketch (z=1)` → `color (z=2)` → `veil (z=3)` 的图层结构，确保彩图展开后稳定停留，不会出现线稿反盖问题。
- **单文件配置化换肤**：操作员名称、编号、权限等级、阶段时长与图片素材全部集中在 [`config.json`](./config.json)，30 秒即可定制成自己的专属启动页。
- **安全沙箱化 Electron 挂载**：内置 [`src/overlay-host.cjs`](./src/overlay-host.cjs)，以 `sandbox: true`、`contextIsolation: true`、`nodeIntegration: false` 独立运行，不接触主界面业务数据与登录态。

---

## 🎬 启动动画流程

```text
[01 / 05] 身份验证 · IDENTITY VERIFICATION
   └─ 展示操作员 / UID / 权限等级，点击「确认身份」或按 Enter 触发纯白能量条扫光
         │
[02 / 05] 正在接收请求 · ACCESS REQUEST RECEIVED
   └─ 深空星云加速跃迁 + 纯代码 SVG 标志四色霓虹描边走笔绘制
         │
[03 / 05] 开始读取权限 · PERMISSION SCAN STARTING
   └─ 标志由虚化实点亮为多层渐变光晕实体 + 右侧十六进制权限遥测流
         │
[04 / 05] 验证完成 · SCAN COMPLETE · VERIFIED
   └─ 双层反向旋转精密轨道光环 + 彗星光点 + 锁定提示音
         │
[05 / 05] WELCOME TO [ ANTIGRAVITY ]
   └─ 打字机标题 + 反白徽标 + 电影感合成器大三和弦
         │
[06] 背景无缝过渡
   ├─ 白图线稿 (assets/sketch.png) 由中心圆环展开描绘
   └─ 全彩壁纸 (assets/wallpaper.png) 在上层平滑晕染覆盖并保持柔和呼吸动态
```

> **快捷键支持**：`Enter` 确认并启动 ｜ `Esc` 立即跳过动画进入最终背景。

---

## ⚡ 快速开始

### 环境要求
- [Node.js](https://nodejs.org/) `>= 18.0.0`（无需安装任何第三方 npm 包）

### 1. 克隆项目
```bash
git clone https://github.com/DoctorLenght/antigravity-startup-studio.git
cd antigravity-startup-studio
```

### 2. 本地一键预览（推荐）
```bash
npm run preview
```
终端启动本地静态服务后，用浏览器打开 **`http://127.0.0.1:4173/`**，点击 **「确认身份 · CONFIRM IDENTITY」** 即可体验完整画面与音效。

### 3. 仅构建发行产物
```bash
npm run build
```
构建完成后会在 `dist/` 目录生成可直接分发的完整文件（`antigravity-boot.html`、`theme.css`、`theme-runtime.js`、`overlay-host.cjs`、`config.json` 及素材图片）。

---

## 🎨 自定义配置指南

### 1. 修改文案、操作员信息与动画节奏
直接编辑项目根目录的 [`config.json`](./config.json)：

```json
{
  "brand": "ANTIGRAVITY",
  "brandSub": "COGNITIVE INTELLIGENCE · 反重力核心",
  "systemVersion": "SYS 2.1.5",
  "operator": "SENSEI",
  "uid": "8842",
  "level": "α · ROOT",
  "assets": {
    "cosmos": "cosmos.png",
    "sketch": "sketch.png",
    "wallpaper": "wallpaper.png"
  },
  "timingsMs": {
    "accessReceived": 820,
    "permissionScan": 2400,
    "verifyRing": 4100,
    "welcome": 5900,
    "handoff": 8400,
    "completeAfterReveal": 3600
  }
}
```

### 2. 替换为你的专属素材
将自己的图片覆盖放入 `assets/` 目录即可（建议 `sketch.png` 与 `wallpaper.png` 保持相同宽高比与构图对齐，线稿图推荐黑底白线）：

| 文件名 | 用途 |
| --- | --- |
| `assets/cosmos.png` | 启动动画前 5 阶段的深空星空背景 |
| `assets/sketch.png` | 过渡阶段展开的黑底白线稿 |
| `assets/wallpaper.png` | 动画结束后最终停留的全彩背景图 |

修改配置或图片后，重新执行 `npm run build` 或 `npm run preview` 即可生效。

---

## 🔌 Electron 桌面应用集成方式

如果你希望将这套启动动画挂载到自己的 Electron 桌面应用中，可直接引入构建后的 `dist/overlay-host.cjs`：

```js
const path = require('node:path');
const electron = require('electron');
const { attachLoadingOverlay } = require('./dist/overlay-host.cjs');

// 在创建主窗口 BrowserWindow 后调用
attachLoadingOverlay(mainWindow, electron, mainWindow.webContents, {
  rootDir: path.join(__dirname, 'dist')
});
```

- **双向同步信号**：`antigravity-boot.html` 在 `?native=1` 模式下会通过控制台消息发出 `AG_STARTUP:start`、`AG_STARTUP:reveal`、`AG_STARTUP:skip`，宿主模块收到后等待主页面 `did-finish-load` 完成再执行淡出销毁，防止白屏。
- **自动降级**：若系统开启了 `prefers-reduced-motion: reduce`，过渡动画会自动缩短并直接展示最终彩图背景。

---

## 📁 目录结构

```text
antigravity-startup-studio/
├── assets/                  # 图片素材目录（cosmos / sketch / wallpaper）
├── src/
│   ├── boot.template.html   # 五阶段启动动画与纯代码 SVG 图标模板
│   ├── theme.css            # 白图→彩图过渡样式与半透明工作区配色
│   ├── theme-runtime.js     # 背景图层挂载与揭幕控制运行时
│   └── overlay-host.cjs     # Electron WebContentsView 沙箱挂载模块
├── scripts/
│   ├── build.cjs            # 读取 config.json 生成 dist/ 产物
│   └── preview.cjs          # 零依赖本地静态预览服务
├── tests/
│   └── startup.test.cjs     # 零外部依赖自动化测试
├── config.json              # 项目配置文件
├── package.json             # 脚本入口
└── LICENSE                  # MIT 开源协议
```

---

## 🧪 开发与测试

项目使用 Node.js 内置测试框架，执行以下命令即可完成自动构建与全量校验：

```bash
npm test
```

测试覆盖：
1. 构建流程、模板变量替换完整性、纯代码 SVG 标志与素材存在性；
2. 嵌入脚本语法校验（`node:vm`）；
3. CSS 与运行时图层顺序校验（`sketch` 底层 → `color` 上层 → `veil` 遮罩）；
4. Electron `overlay-host` 沙箱参数、交接、跳过与窗口关闭清理。

---

## ❓ 常见问题

**Q：打开页面后没有听到声音？**  
A：现代浏览器限制自动播放音频。点击第一页的 **「确认身份 · CONFIRM IDENTITY」** 按钮（或按 `Enter`）即属于用户交互，会自动解锁并播放全部 Web Audio 音效；右上角可随时开关音效。

**Q：为什么 `dist/` 目录没有被提交到仓库？**  
A：`dist/` 属于构建产物，已加入 `.gitignore`。克隆仓库后运行 `npm run build` 或 `npm run preview` 会自动重新生成。

---

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Star、Fork 与二次创作。
