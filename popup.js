// if LS_KEY is already loaded, skip loading
if (typeof (LS_KEY) == 'undefined') {

    const LS_KEY = "__reading_ruler_cfg__";
    const el = id => document.getElementById(id);
    const height = el("height");
    const color = el("color");
    const reverseColor = el("reverseColor");
    const op = el("opacityNumber");   // single range
    const on = el("enableOn");
    const off = el("enableOff");
    const hotkeyToggleEnabled = el("hotkeyToggleEnabled");
    const hotkeyToggleCtrl = el("hotkeyToggleCtrl");
    const hotkeyToggleAlt = el("hotkeyToggleAlt");
    const hotkeyToggleKey = el("hotkeyToggleKey");

    function activeTab(cb) { chrome.tabs.query({ active: true, currentWindow: true }, t => cb(t[0])); }

    let cfg = null;
    let t = null;
    const clampNum = (v, a, b) => Number.isFinite(v) ? Math.min(Math.max(v, a), b) : a;
    const clampInt = (v, a, b) => Math.round(clampNum(v, a, b));
    function saveApplyDebounced() {
        clearTimeout(t);
        t = setTimeout(() => {
            chrome.storage.sync.set({ [LS_KEY]: cfg }, () => {
                activeTab(tab => chrome.tabs.sendMessage(tab.id, { type: "rr/apply", cfg }));
            });
        }, 60);
    }

    // disable hotkey shortcuts if hotkey not enabled
    const setHotKeyInputsEnabled = () => {
        const v = hotkeyToggleEnabled.checked;
        hotkeyToggleCtrl.disabled = !v;
        hotkeyToggleAlt.disabled = !v;
        hotkeyToggleKey.disabled = !v;
    }

    // live handlers
    height.addEventListener("input", () => { if (!cfg) return; cfg.height = clampInt(parseInt(height.value, 10), 1, 200); saveApplyDebounced(); });
    color.addEventListener("input", () => { if (!cfg) return; cfg.color = color.value || "#ffffff"; saveApplyDebounced(); });
    reverseColor.addEventListener("change", () => {
        if (!cfg) return;
        cfg.reverseColor = reverseColor.checked;
        saveApplyDebounced();
    });
    op.addEventListener("input", () => { if (!cfg) return; cfg.opacity = clampNum(parseFloat(op.value), 0, 1); saveApplyDebounced(); });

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
    hotkeyToggleEnabled.addEventListener("change", () => {
        if (!cfg) return;
        cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" };
        cfg.hotkeyToggle.enabled = hotkeyToggleEnabled.checked;
        setHotKeyInputsEnabled();
        saveApplyDebounced();
    });
    hotkeyToggleCtrl.addEventListener("change", () => {
        if (!cfg) return;
        cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" };
        cfg.hotkeyToggle.ctrl = hotkeyToggleCtrl.checked;
        saveApplyDebounced();
    });
    hotkeyToggleAlt.addEventListener("change", () => {
        if (!cfg) return;
        cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" };
        cfg.hotkeyToggle.alt = hotkeyToggleAlt.checked;
        saveApplyDebounced();
    });
    hotkeyToggleKey.addEventListener("input", () => {
        if (!cfg) return;
        const v = (hotkeyToggleKey.value || "q").substring(0, 1).toLowerCase();
        hotkeyToggleKey.value = v;
        cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" };
        cfg.hotkeyToggle.key = v;
        saveApplyDebounced();
    });

    // init
    (async function init() {
        const d = await chrome.storage.sync.get([LS_KEY]);
        cfg = d[LS_KEY] || { height: 60, opacity: 0.19, color: "#973030", enabled: true };

        height.value = cfg.height;
        op.value = (cfg.opacity ?? 0.19).toString();
        color.value = cfg.color ?? "#973030";
        reverseColor.checked = cfg.reverseColor ?? true;
        (cfg.enabled ?? true) ? (on.checked = true) : (off.checked = true);
        hotkeyToggleEnabled.checked = cfg.hotkeyToggle?.enabled ?? true;
        hotkeyToggleCtrl.checked = cfg.hotkeyToggle?.ctrl ?? true;
        hotkeyToggleAlt.checked = cfg.hotkeyToggle?.alt ?? true;
        hotkeyToggleKey.value = (cfg.hotkeyToggle?.key ?? "q").substring(0, 1).toLowerCase();
        setHotKeyInputsEnabled();
    })();


    // hook updates
    height.addEventListener("input", () => { if (!cfg) return; cfg.height = clampInt(parseInt(height.value, 10), 1, 200); saveApplyDebounced(); });
    op.addEventListener("input", () => { if (!cfg) return; cfg.opacity = clampNum(parseFloat(op.value), 0, 1); saveApplyDebounced(); });
    color.addEventListener("input", () => { if (!cfg) return; cfg.color = color.value || "#ffffff"; saveApplyDebounced(); });
    reverseColor.addEventListener("change", () => { if (!cfg) return; cfg.reverseColor = reverseColor.checked; saveApplyDebounced(); });
    hotkeyToggleEnabled.addEventListener("change", () => { if (!cfg) return; cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" }; cfg.hotkeyToggle.enabled = hotkeyToggleEnabled.checked; saveApplyDebounced(); });
    hotkeyToggleCtrl.addEventListener("change", () => { if (!cfg) return; cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" }; cfg.hotkeyToggle.ctrl = hotkeyToggleCtrl.checked; saveApplyDebounced(); });
    hotkeyToggleAlt.addEventListener("change", () => { if (!cfg) return; cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" }; cfg.hotkeyToggle.alt = hotkeyToggleAlt.checked; saveApplyDebounced(); });
    hotkeyToggleKey.addEventListener("input", () => { if (!cfg) return; const v = (hotkeyToggleKey.value || "q").substring(0, 1).toLowerCase(); hotkeyToggleKey.value = v; cfg.hotkeyToggle = cfg.hotkeyToggle || { enabled: true, alt: true, ctrl: true, key: "q" }; cfg.hotkeyToggle.key = v; saveApplyDebounced(); });

}