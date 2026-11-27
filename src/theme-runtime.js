function installAntigravityTheme(assets, options) {
  if (window.__agStartupTheme) return Promise.resolve(true);
  const completeDelayMs = (options && options.completeDelayMs) || 3600;

  const backdrop = document.createElement('div');
  backdrop.id = 'ag-startup-background';
  backdrop.setAttribute('aria-hidden', 'true');

  // 先挂载线稿白图，再挂载彩图，确保彩图始终在白图之上平滑晕染
  for (const [name, src] of [['sketch', assets.sketch], ['color', assets.color]]) {
    const image = document.createElement('img');
    image.className = 'ag-bg-' + name;
    image.src = src;
    image.alt = '';
    image.draggable = false;
    backdrop.appendChild(image);
  }

  const veil = document.createElement('div');
  veil.className = 'ag-bg-veil';
  backdrop.appendChild(veil);

  document.body.prepend(backdrop);
  document.documentElement.classList.add('ag-startup-theme');

  let queued = false;
  function clearSurfaces() {
    queued = false;
    const markers = document.querySelectorAll('.agy-home,[data-testid="agent-input-box"],.browser-hole-opaque');
    for (const marker of markers) {
      for (let el = marker; el && el.id !== 'root'; el = el.parentElement) {
        if (el.closest('[role="dialog"],.monaco-editor,.xterm,[data-testid="sidecar-iframe"]')) break;
        if (el.clientWidth > innerWidth * 0.5 && el.clientHeight > innerHeight * 0.55) {
          el.classList.add('ag-startup-clear');
        }
      }
    }
  }

  const observer = new MutationObserver(() => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(clearSurfaces);
    }
  });
  observer.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  clearSurfaces();

  let revealed = false;
  window.__agStartupTheme = {
    reveal(animate = true) {
      if (revealed) return;
      revealed = true;
      clearSurfaces();
      backdrop.classList.add(animate ? 'ag-reveal' : 'ag-immediate');
      window.dispatchEvent(new Event('ag-startup-revealed'));
      if (animate) {
        setTimeout(() => backdrop.classList.add('ag-complete'), completeDelayMs);
      } else {
        backdrop.classList.add('ag-complete');
      }
    }
  };

  return Promise.all([...backdrop.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)))
    .then(() => new Promise((resolve) => {
      if (document.querySelector('.agy-shell')) return resolve(true);
      const ready = new MutationObserver(() => {
        if (document.querySelector('.agy-shell')) {
          ready.disconnect();
          resolve(true);
        }
      });
      ready.observe(document.body, { subtree: true, childList: true });
      setTimeout(() => {
        ready.disconnect();
        resolve(true);
      }, 12000);
    }));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { installAntigravityTheme };
}
