(() => {
  // ====== CFG & storage ======
  const DEFAULT_CFG = {
    height: 60,
    opacity: 0.19,
    color: "#973030",
    reverseColor: true,
    enabled: true,
    hotkeyToggle: { enabled: true, alt: true, ctrl: false,  key: "q" }
  };

  const LS_KEY = "__reading_ruler_cfg__";
  const api = (typeof chrome !== "undefined" && chrome.storage) ? chrome.storage : null;

  async function loadCfg() {
    if (api?.sync) {
      return new Promise(res => api.sync.get([LS_KEY], d => res({ ...DEFAULT_CFG, ...(d[LS_KEY] || {}) })));
    }
    try { return { ...DEFAULT_CFG, ...(JSON.parse(localStorage.getItem(LS_KEY) || "{}")) }; }
    catch { return { ...DEFAULT_CFG }; }
  }
  async function saveCfg(next) {
    if (api?.sync) return new Promise(res => api.sync.set({ [LS_KEY]: next }, res));
    localStorage.setItem(LS_KEY, JSON.stringify(next));
  }

  // ====== State ======
  let cfg;
  let lastY = null;

  // ====== Canvas overlay ======
  let canvas, ctx;
  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "rrc-canvas";
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0 0 0 0",
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: "2147483647",
      //mixBlendMode: "difference",
      display: "block"
    });
    document.documentElement.appendChild(canvas);
    ctx = canvas.getContext("2d");
    onResize();
  }
  function onResize() {
    if (!canvas) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width  = Math.floor(innerWidth  * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.opacity = String(cfg.opacity);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function redraw() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!cfg.enabled || lastY == null) return;
    const y = lastY - cfg.height / 2;
    ctx.fillStyle = cfg.color;
    
    if (cfg.reverseColor) canvas.style.mixBlendMode = "difference";
    else canvas.style.mixBlendMode = "normal";

    ctx.fillRect(0, y, innerWidth, cfg.height);
  }

  // ====== Handlers ======
  function applyConfig(nextCfg) {
    cfg = { ...cfg, ...nextCfg };
    if (canvas) canvas.style.opacity = String(cfg.opacity);
    redraw();
    saveCfg(cfg);
  }

  function setEnabled(v) {
    cfg.enabled = !!v;
    if (!cfg.enabled) ctx && ctx.clearRect(0, 0, innerWidth, innerHeight);
    else redraw();
    // persist enabled immediately
    saveCfg(cfg);
  }

  function onMove(e) { lastY = e.clientY; if (cfg.enabled) redraw(); }
  function onWheel() { if (lastY == null) { lastY = innerHeight / 2; if (cfg.enabled) redraw(); } }

  function onKey(e) {
    const k = e.key?.toLowerCase();
    if (!k) return;
    const hotkey = cfg.hotkeyToggle || DEFAULT_CFG.hotkeyToggle;
    if (
        hotkey.enabled &&
        e.altKey === !!hotkey.alt &&
        e.ctrlKey === !!hotkey.ctrl &&
        k === hotkey.key
    ) {
        setEnabled(!cfg.enabled);
        e.preventDefault(); 
        e.stopPropagation();
    }
  }

  // ====== Init ======
  (async function init() {
    cfg = await loadCfg();
    ensureCanvas();

    addEventListener("mousemove", onMove, { passive: true });
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("resize", onResize, { passive: true });
    addEventListener("keydown", onKey, true);

    if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
      chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg?.type === "rr/apply" && msg.cfg) {
          applyConfig(msg.cfg);
          sendResponse(true);

        } else if (msg?.type === "rr/setEnabled") {
          setEnabled(!!msg.enabled);
          sendResponse(true);
        } else if (msg?.type === "rr/toggle") {
          setEnabled(!cfg.enabled);
          sendResponse(true);
        }
      });
    }

    // isolate blending from browser UI
    const root = document.documentElement;
    if (getComputedStyle(root).isolation !== "isolate") root.style.isolation = "isolate";

    // first paint if user moves nothing
    lastY = innerHeight / 2;
    redraw();
  })();
})();
