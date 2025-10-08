const LS_KEY = "__reading_ruler_cfg__";
const el = id => document.getElementById(id);
const height = el("height");
const color  = el("color");
const op     = el("opacityNumber");   // single range
const on     = el("enableOn");
const off    = el("enableOff");

function activeTab(cb){ chrome.tabs.query({active:true, currentWindow:true}, t => cb(t[0])); }

let cfg = null;
let t = null;
const clampNum = (v,a,b)=>Number.isFinite(v)?Math.min(Math.max(v,a),b):a;
const clampInt = (v,a,b)=>Math.round(clampNum(v,a,b));
function saveApplyDebounced(){
  clearTimeout(t);
  t = setTimeout(() => {
    chrome.storage.sync.set({ [LS_KEY]: cfg }, () => {
      activeTab(tab => chrome.tabs.sendMessage(tab.id, { type: "rr/apply", cfg }));
    });
  }, 60);
}

// live handlers
height.addEventListener("input", () => { if(!cfg) return; cfg.height = clampInt(parseInt(height.value,10),1,200); saveApplyDebounced(); });
color .addEventListener("input", () => { if(!cfg) return; cfg.color  = color.value || "#ffffff"; saveApplyDebounced(); });
op     .addEventListener("input", () => { if(!cfg) return; cfg.opacity= clampNum(parseFloat(op.value),0,1); saveApplyDebounced(); });

on.addEventListener("change", () => {
  if (on.checked && cfg) {
    cfg.enabled = true;
    chrome.storage.sync.set({ [LS_KEY]: cfg }, () =>
      activeTab(tab => chrome.tabs.sendMessage(tab.id, { type: "rr/setEnabled", enabled: true }))
    );
  }
});
off.addEventListener("change", () => {
  if (off.checked && cfg) {
    cfg.enabled = false;
    chrome.storage.sync.set({ [LS_KEY]: cfg }, () =>
      activeTab(tab => chrome.tabs.sendMessage(tab.id, { type: "rr/setEnabled", enabled: false }))
    );
  }
});

// init
(async function init(){
  const d = await chrome.storage.sync.get([LS_KEY]);
  cfg = d[LS_KEY] || { height: 24, opacity: 0.18, color: "#ffffff", enabled: true };

  height.value = cfg.height;
  op.value     = (cfg.opacity ?? 0.18).toString();
  color.value  = cfg.color ?? "#ffffff";
  (cfg.enabled ?? true) ? (on.checked = true) : (off.checked = true);
})();

// ... existing code ...
const demoWOB = document.getElementById("demoLineWOB");
const demoBOW = document.getElementById("demoLineBOW");

function updateDemoFromCfg() {
  if (!cfg) return;
  const h = Math.max(1, Math.min(200, cfg.height || 24));
  const a = Math.max(0, Math.min(1, cfg.opacity ?? 0.18));
  const col = cfg.color || "#ffffff";
  // Same mechanics as extension: color + opacity + difference
  [demoWOB, demoBOW].forEach(el => {
    el.style.height = h + "px";
    el.style.background = col;
    el.style.opacity = String(a);
  });
}

// hook updates
height.addEventListener("input", () => { if(!cfg) return; cfg.height = clampInt(parseInt(height.value,10),1,200); updateDemoFromCfg(); saveApplyDebounced(); });
op    .addEventListener("input", () => { if(!cfg) return; cfg.opacity= clampNum(parseFloat(op.value),0,1); updateDemoFromCfg(); saveApplyDebounced(); });
color .addEventListener("input", () => { if(!cfg) return; cfg.color  = color.value || "#ffffff"; updateDemoFromCfg(); saveApplyDebounced(); });

// after loading cfg in init()
(async function init(){
  const d = await chrome.storage.sync.get([LS_KEY]);
  cfg = d[LS_KEY] || { height: 24, opacity: 0.18, color: "#ffffff", enabled: true };

  height.value = cfg.height;
  op.value     = (cfg.opacity ?? 0.18).toString();
  color.value  = cfg.color ?? "#ffffff";
  (cfg.enabled ?? true) ? (on.checked = true) : (off.checked = true);

  updateDemoFromCfg();   // <<< draw initial demos
})();
