(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,91238,e=>{"use strict";var t=e.i(73332),s=e.i(78026),i=e.i(46165);e.s(["default",0,function(){let e,n,o,r=(0,s.c)(4),[a,c]=(0,i.useState)("");return r[0]===Symbol.for("react.memo_cache_sentinel")?(e=()=>{var e;let t=window.location.origin+window.location.pathname.replace(/\/live2d\/?$/,"");c((e=`${t}/live2d/live2d.model3.json`,`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; font-family: system-ui, sans-serif; }
  #stage { position: relative; width: 100%; height: 100%; }
  #status { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center; color: #8b93a1; font-size: 14px; }
  #status.is-error { color: #ef4444; }
</style>
</head>
<body>
<div id="stage"></div>
<div id="status">加载 Live2D 模型中…</div>
<script>
(function () {
  const scripts = ${JSON.stringify(["https://cdnjs.cloudflare.com/ajax/libs/pixi.js/6.2.0/browser/pixi.min.js","https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js","https://cdn.jsdelivr.net/npm/pixi-live2d-display@0.4.0/dist/cubism4.min.js"])};
  const pending = new Map();

  function loadScript(src) {
    if (pending.has(src)) return pending.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve();
      s.onerror = () => {
        pending.delete(src);
        s.remove();
        reject(new Error('Failed to load script: ' + src));
      };
      document.head.appendChild(s);
    });
    pending.set(src, p);
    return p;
  }

  async function boot() {
    const statusEl = document.getElementById('status');
    const stageEl = document.getElementById('stage');
    try {
      for (const src of scripts) {
        await loadScript(src);
      }
      if (!window.PIXI || !window.PIXI.live2d || !window.PIXI.live2d.Live2DModel) {
        throw new Error('PIXI.live2d.Live2DModel unavailable');
      }
      const width = stageEl.clientWidth || 500;
      const height = stageEl.clientHeight || 500;
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      stageEl.appendChild(canvas);
      const app = new window.PIXI.Application({ view: canvas, width, height, backgroundAlpha: 0 });
      const model = await window.PIXI.live2d.Live2DModel.from(${JSON.stringify(e)});
      app.stage.addChild(model);
      model.anchor.set(0.5, 0.5);
      model.x = width / 2;
      model.y = height / 2;
      model.scale.set(0.25, 0.25);
      statusEl.remove();
    } catch (err) {
      statusEl.className = 'is-error';
      statusEl.textContent = err && err.message ? err.message : String(err);
    }
  }
  boot();
})();
</script>
</body>
</html>`))},n=[],r[0]=e,r[1]=n):(e=r[0],n=r[1]),(0,i.useEffect)(e,n),r[2]!==a?(o=(0,t.jsx)("div",{className:"live2d-display relative aspect-square w-full overflow-hidden",children:a?(0,t.jsx)("iframe",{title:"Live2D 隔离预览画布",sandbox:"allow-scripts",referrerPolicy:"no-referrer",srcDoc:a,className:"block h-full w-full border-0 bg-transparent"}):(0,t.jsx)("div",{className:"text-secondary absolute inset-0 flex items-center justify-center",children:"初始化隔离沙箱…"})}),r[2]=a,r[3]=o):o=r[3],o}])},24301,e=>{"use strict";e.i(73332),e.i(46165),e.i(22458),e.s([])}]);