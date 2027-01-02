// =========================================================================
// ZWROTY v2.1 — FILMBANDIT.STUDIO (app.js — CZĘŚĆ 1 z 2)
// =========================================================================
const SUPABASE_URL = "https://jmnsdixlspqjkgnctxgm.supabase.co";
const SUPABASE_KEY = "sb_publishable_gZeOOBP4n2Kj_eIbw-gzEA_H2tzaxT9";
const AI_ENDPOINT = "/api/ai";
const SETTINGS_KEY = "fb_zwroty_settings_v2";
const PIN_KEY = "fb_zwroty_pin";
const INSTALL_HIDE_KEY = "fb_zwroty_hide_install_v1";
const FINANCE_OPEN_KEY = "fb_zwroty_fin_drawer_v1";
const FINANCE_CAL_KEY = "fb_zwroty_fin_inc_cal_v1";
const UNFILED_FOLDER_ID = "__UNFILED__";
const ADMIN_EMAILS = ["wwaszop@gmail.com", "marcin@filmbandit.studio"];

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ===== 8 ORYGINALNYCH MOTYWÓW Z STYLES.CSS + LUXURY =====
const THEMES = [
  {
    id: "apple-light",
    name: "Apple Light",
    light: true,
    meta: "#eef1f7",
    dots: ["#eef1f7", "#007aff", "#5856d6"],
    palette: [
      "linear-gradient(135deg,#007aff,#5856d6)",
      "linear-gradient(135deg,#34c759,#0f9d58)",
      "linear-gradient(135deg,#ff9500,#ff3b30)",
      "linear-gradient(135deg,#af52de,#5856d6)",
      "linear-gradient(135deg,#00c7be,#007aff)",
      "linear-gradient(135deg,#ff2d55,#ff6482)",
      "linear-gradient(135deg,#5ac8fa,#007aff)",
      "linear-gradient(135deg,#475569,#1e293b)"
    ]
  },
  {
    id: "studio-light",
    name: "Studio Light",
    light: true,
    meta: "#f7f4ee",
    dots: ["#f7f4ee", "#ea580c", "#0d9488"],
    palette: [
      "linear-gradient(135deg,#ea580c,#c2410c)",
      "linear-gradient(135deg,#0d9488,#0f766e)",
      "linear-gradient(135deg,#ca8a04,#a16207)",
      "linear-gradient(135deg,#d97706,#b45309)",
      "linear-gradient(135deg,#2563eb,#1d4ed8)",
      "linear-gradient(135deg,#be123c,#9f1239)",
      "linear-gradient(135deg,#4d7c0f,#3f6212)",
      "linear-gradient(135deg,#44403c,#1c1917)"
    ]
  },
  {
    id: "apple-dark",
    name: "Apple Dark",
    light: false,
    meta: "#0b0c10",
    dots: ["#0b0c10", "#0a84ff", "#5e5ce6"],
    palette: [
      "linear-gradient(135deg,#0a84ff,#5e5ce6)",
      "linear-gradient(135deg,#30d158,#059669)",
      "linear-gradient(135deg,#ff9f0a,#d97706)",
      "linear-gradient(135deg,#bf5af2,#7c3aed)",
      "linear-gradient(135deg,#64d2ff,#0284c7)",
      "linear-gradient(135deg,#ff375f,#be123c)",
      "linear-gradient(135deg,#5ac8fa,#2563eb)",
      "linear-gradient(135deg,#334155,#0f172a)"
    ]
  },
  {
    id: "gta6",
    name: "GTA VI / Vice",
    light: false,
    meta: "#110722",
    dots: ["#110722", "#ff2d95", "#00f0ff"],
    palette: [
      "linear-gradient(135deg,#ff2d95,#7928ca)",
      "linear-gradient(135deg,#00d2ff,#3a7bd5)",
      "linear-gradient(135deg,#ff9233,#ff2d95)",
      "linear-gradient(135deg,#8e2de2,#4a00e0)",
      "linear-gradient(135deg,#00f0ff,#0072ff)",
      "linear-gradient(135deg,#f953c6,#b91d73)",
      "linear-gradient(135deg,#fc4a1a,#f7b733)",
      "linear-gradient(135deg,#11998e,#38ef7d)"
    ]
  },
  {
    id: "horror",
    name: "Horror",
    light: false,
    meta: "#090305",
    dots: ["#090305", "#e50914", "#ff6b6b"],
    palette: [
      "linear-gradient(135deg,#e50914,#7f1d1d)",
      "linear-gradient(135deg,#991b1b,#450a0a)",
      "linear-gradient(135deg,#b91c1c,#18181b)",
      "linear-gradient(135deg,#52525b,#09090b)",
      "linear-gradient(135deg,#be123c,#4c0519)",
      "linear-gradient(135deg,#b45309,#451a03)",
      "linear-gradient(135deg,#3f3f46,#18181b)",
      "linear-gradient(135deg,#dc2626,#450a0a)"
    ]
  },
  {
    id: "barbie",
    name: "Barbie",
    light: false,
    meta: "#2d0822",
    dots: ["#2d0822", "#ff2da0", "#ff9ce3"],
    palette: [
      "linear-gradient(135deg,#ff2da0,#be185d)",
      "linear-gradient(135deg,#f472b6,#db2777)",
      "linear-gradient(135deg,#c026d3,#86198f)",
      "linear-gradient(135deg,#ec4899,#9d174d)",
      "linear-gradient(135deg,#a855f7,#7e22ce)",
      "linear-gradient(135deg,#fb7185,#e11d48)",
      "linear-gradient(135deg,#f43f5e,#be123c)",
      "linear-gradient(135deg,#d946ef,#a21caf)"
    ]
  },
  {
    id: "sincity",
    name: "Sin City",
    light: false,
    meta: "#060607",
    dots: ["#060607", "#e11d48", "#f4f4f5"],
    palette: [
      "linear-gradient(135deg,#e11d48,#881337)",
      "linear-gradient(135deg,#27272a,#09090b)",
      "linear-gradient(135deg,#52525b,#18181b)",
      "linear-gradient(135deg,#be123c,#18181b)",
      "linear-gradient(135deg,#3f3f46,#09090b)",
      "linear-gradient(135deg,#71717a,#27272a)",
      "linear-gradient(135deg,#9f1239,#4c0519)",
      "linear-gradient(135deg,#18181b,#000000)"
    ]
  },
  {
    id: "hud",
    name: "HUD Tactical",
    light: false,
    meta: "#07110d",
    dots: ["#07110d", "#10b981", "#f59e0b"],
    palette: [
      "linear-gradient(135deg,#10b981,#065f46)",
      "linear-gradient(135deg,#f59e0b,#92400e)",
      "linear-gradient(135deg,#059669,#064e3b)",
      "linear-gradient(135deg,#0d9488,#115e59)",
      "linear-gradient(135deg,#65a30d,#365314)",
      "linear-gradient(135deg,#0284c7,#075985)",
      "linear-gradient(135deg,#d97706,#78350f)",
      "linear-gradient(135deg,#1e293b,#064e3b)"
    ]
  },
  {
    id: "luxury",
    name: "LUXURY",
    light: false,
    meta: "#06070b",
    dots: ["#06070b", "#d4af37", "#386cc6"],
    palette: [
      "linear-gradient(135deg,rgba(212,175,55,0.82),rgba(92,68,18,0.90))",
      "linear-gradient(135deg,rgba(56,108,198,0.82),rgba(19,35,74,0.90))",
      "linear-gradient(135deg,rgba(148,163,184,0.78),rgba(30,41,59,0.90))",
      "linear-gradient(135deg,rgba(16,185,129,0.78),rgba(6,78,59,0.90))",
      "linear-gradient(135deg,rgba(190,24,93,0.78),rgba(80,7,36,0.90))",
      "linear-gradient(135deg,rgba(124,58,237,0.78),rgba(46,16,101,0.90))",
      "linear-gradient(135deg,rgba(180,83,9,0.80),rgba(69,26,3,0.90))",
      "linear-gradient(135deg,rgba(51,65,85,0.84),rgba(15,23,42,0.92))"
    ]
  }
];

const WORKER_COLORS = [
  "#007aff", "#22c55e", "#f59e0b", "#ef4444",
  "#a855f7", "#ec4899", "#06b6d4", "#d4af37",
  "#84cc16", "#f97316", "#6366f1", "#14b8a6"
];

const CSV_COLUMNS = [
  { key: "project", label: "Projekt", basic: true },
  { key: "folder", label: "Kafelek / Sklep", basic: true },
  { key: "name", label: "Nazwa rzeczy", basic: true },
  { key: "status", label: "Status", basic: true },
  { key: "quantity", label: "Ilość", basic: true },
  { key: "price", label: "Cena jedn. (zł)", basic: true },
  { key: "line_total", label: "Wartość razem (zł)", basic: true },
  { key: "doc_type", label: "Typ dokumentu", basic: true },
  { key: "doc_number", label: "Nr faktury / kwitu", basic: true },
  { key: "payment_method", label: "Forma płatności", basic: true },
  { key: "purchase_date", label: "Data zakupu", basic: true },
  { key: "return_deadline", label: "Termin zwrotu", basic: true },
  { key: "category", label: "Kategoria", basic: false },
  { key: "size", label: "Rozmiar", basic: false },
  { key: "color", label: "Kolor", basic: false },
  { key: "ean", label: "Kod EAN", basic: false },
  { key: "tags", label: "Tagi", basic: false },
  { key: "notes", label: "Notatki / Opis AI", basic: false },
  { key: "image_url", label: "Link do zdjęcia rzeczy", basic: false },
  { key: "receipt_url", label: "Link do zdjęcia faktury", basic: false }
];

const ENTRY_TYPE_META = {
  advance: { label: "Zaliczka", ico: "💼", sign: "+" },
  expense: { label: "Inny koszt", ico: "⛽", sign: "−" },
  deposit: { label: "Kaucja", ico: "🔐", sign: "−" },
  refund:  { label: "Zwrot kasy", ico: "↩️", sign: "−" }
};

const ADV_CATEGORIES = {
  zaliczka: "💼 Zaliczka",
  paliwo: "⛽ Paliwo",
  kurier: "📦 Kurier / InPost",
  parking: "🅿️ Parking",
  dieta: "☕ Dieta / catering",
  wypozyczenie: "🎬 Wypożyczenie",
  drobne: "🛠️ Drobne zakupy",
  rozliczenie: "↩️ Rozliczenie",
  inne: "📌 Inne"
};

// ===== STAN APLIKACJI =====
const state = {
  user: null,
  isAdmin: false,
  authMode: "login",
  projects: [],
  currentProjectId: null,
  currentRole: "owner",
  folders: [],
  items: [],
  receipts: [],
  advances: [],
  members: [],
  calWorkers: [],
  workLogs: [],

  // Nawigacja i widoki
  activeView: "items",
  activeFolderId: null,
  statusFilter: "all",
  searchQuery: "",
  selectMode: false,
  selectedIds: new Set(),
  folderReorderMode: false,
  itemReorderMode: false,

  // Centrum rozliczeń
  advFilter: "all",
  includeCalendarInFinance: localStorage.getItem(FINANCE_CAL_KEY) === "1",
  advancePhotoData: null,
  advancePhotoCleared: false,

  // Kalendarz
  calOpen: false,
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  calSelectedDates: new Set(),
  calWorkerColor: WORKER_COLORS[0],

  // Formularze tymczasowe
  projectColor: "",
  projectPhotoData: null,
  projectPhotoCleared: false,
  folderColor: "",
  folderPhotoData: null,
  folderPhotoCleared: false,
  itemPhotoData: null,
  receiptPhotoData: null,
  receiptScanRows: [],
  detailItemId: null,

  // Batch & Burst
  batchItems: [],
  burstPhotos: [],
  burstStream: null,

  // Share / PWA / EAN
  pendingShareData: null,
  currentShareUrl: "",
  deferredInstallPrompt: null,
  eanScanner: null,
  eanCallback: null,
  pendingPinAction: null,
  aiConfigured: false,

  settings: {
    theme: "apple-light",
    gridCols: 3,
    customColors: null
  }
};

// ===== HELPERY DOM I FORMATOWANIA =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtMoney(n) {
  const num = Number(n) || 0;
  const loc = window.I18N ? window.I18N.getLocale() : "pl-PL";
  return num.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " zł";
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDaysISO(baseISO, days) {
  const d = baseISO ? new Date(baseISO + "T12:00:00") : new Date();
  d.setDate(d.getDate() + (Number(days) || 0));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysUntil(dateISO) {
  if (!dateISO) return null;
  const today = new Date(todayISO() + "T00:00:00");
  const target = new Date(dateISO + "T00:00:00");
  return Math.round((target - today) / 86400000);
}

function statusLabel(st) {
  const map = {
    kupione: window.t("st_kupione", "Kupione"),
    na_planie: window.t("st_na_planie", "Na planie"),
    do_zwrotu: window.t("st_do_zwrotu", "Do zwrotu"),
    zwrocone: window.t("st_zwrocone", "Zwrócone"),
    zostaje: window.t("st_zostaje", "Zostaje")
  };
  return map[st] || st || "Kupione";
}

function payMethodLabel(m) {
  const map = {
    gotowka: window.t("pay_gotowka", "💵 Gotówka"),
    przelew: window.t("pay_przelew", "🏦 Przelew"),
    karta: window.t("pay_karta", "💳 Karta"),
    blik: "📱 BLIK"
  };
  return map[m] || m || "💵 Gotówka";
}

function canWrite() {
  return ["owner", "full", "full_no_finance"].includes(state.currentRole);
}

function canSeeFinance() {
  return ["owner", "full"].includes(state.currentRole);
}

function getCurrentProject() {
  return state.projects.find((p) => p.id === state.currentProjectId) || null;
}

let toastTimer = null;
function showToast(msg, ms = 2600) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

function openModal(id) {
  closeAllMenus();
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

function closeAllMenus() {
  $$(".dropdown-menu.open").forEach((m) => m.classList.remove("open"));
  $$(".menu-trigger[aria-expanded='true']").forEach((b) => b.setAttribute("aria-expanded", "false"));
  $$(".has-open-menu").forEach((el) => el.classList.remove("has-open-menu"));
}

function openMenuElement(menu, trigger) {
  menu.classList.add("open");
  trigger.setAttribute("aria-expanded", "true");
  let parent = menu.parentElement;
  while (parent && parent !== document.body) {
    if (
      parent.matches(
        ".top-header, #project-panel, #active-folder-banner, .dashboard-segment, .folder-actions-bar, .filter-bar-row"
      )
    ) {
      parent.classList.add("has-open-menu");
    }
    parent = parent.parentElement;
  }
}

function openImageViewer(url, title = "Podgląd") {
  if (!url) return;
  $("#image-viewer-title").textContent = title;
  $("#image-viewer-img").src = url;
  $("#image-viewer").classList.add("open");
}

// ===== KOMPRESJA I UPLOAD ZDJĘĆ =====
async function compressImageFile(fileOrBlob, maxDim = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Nie udało się odczytać zdjęcia."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Niepoprawny format obrazu."));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64 = dataUrl.split(",")[1];
        canvas.toBlob((blob) => resolve({ dataUrl, base64, blob }), "image/jpeg", quality);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

async function uploadImageAsset(compressed, folderPrefix = "misc") {
  if (!compressed) return null;
  if (typeof compressed === "string") return compressed;
  const { blob, dataUrl } = compressed;
  try {
    const fileName = `${folderPrefix}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
    for (const bucket of ["photos", "zwroty", "images"]) {
      const { error } = await sb.storage.from(bucket).upload(fileName, blob, {
        contentType: "image/jpeg",
        upsert: true
      });
      if (!error) {
        const { data } = sb.storage.from(bucket).getPublicUrl(fileName);
        if (data?.publicUrl) return data.publicUrl;
      }
    }
  } catch (e) {
    console.warn("Storage fallback to dataUrl:", e);
  }
  return dataUrl;
}

// ===== AI ENDPOINT + PIN =====
function getSavedPin() {
  return localStorage.getItem(PIN_KEY) || "";
}

function updatePinMenuUI() {
  const hasPin = Boolean(getSavedPin());
  const ico = $("#pin-menu-ico");
  const lbl = $("#pin-menu-label");
  if (ico) ico.textContent = hasPin ? "🔓" : "🔒";
  if (lbl) lbl.textContent = hasPin ? window.t("menu_pin_ok", "PIN zapisany (AI aktywne)") : window.t("menu_pin", "PIN do Skanera AI");
  const inp = $("#settings-pin-input");
  if (inp) inp.value = getSavedPin();
}

async function checkAIStatus() {
  const pill = $("#ai-status-pill");
  try {
    const res = await fetch(AI_ENDPOINT);
    const j = await res.json();
    state.aiConfigured = Boolean(j.configured);
    if (pill) {
      pill.textContent = state.aiConfigured
        ? `✅ Skaner AI gotowy (${j.model || "Gemini"})`
        : "⚠️ Brak GEMINI_API_KEY w Cloudflare";
    }
  } catch {
    state.aiConfigured = false;
    if (pill) pill.textContent = "⚠️ Brak połączenia z /api/ai";
  }
}

function ensurePinThen(fn) {
  if (getSavedPin()) {
    fn();
  } else {
    state.pendingPinAction = fn;
    $("#pin-input").value = "";
    openModal("modal-pin");
    setTimeout(() => $("#pin-input")?.focus(), 120);
  }
}

async function logAIUsage(action) {
  try {
    if (!state.user) return;
    await sb.from("ai_usage_logs").insert({
      user_id: state.user.id,
      user_email: state.user.email,
      project_id: state.currentProjectId || null,
      action
    });
  } catch {}
}

async function callAI(action, payload = {}) {
  const pin = getSavedPin();
  if (!pin) throw new Error("Wymagany PIN do Skanera AI.");
  const res = await fetch(AI_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, pin, ...payload })
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    localStorage.removeItem(PIN_KEY);
    updatePinMenuUI();
    throw new Error("Niepoprawny PIN do Skanera AI.");
  }
  if (!res.ok || !json.ok) {
    throw new Error(json.error || `Błąd AI (${res.status})`);
  }
  if (action !== "verify_pin") logAIUsage(action);
  return json.data;
}

// ===== MOTYWY (8 ORYGINALNYCH + LUXURY) I SWATCHE =====
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.settings = { ...state.settings, ...parsed };
    }
  } catch {}
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
}

function getActiveThemeObj() {
  return THEMES.find((t) => t.id === state.settings.theme) || THEMES[0];
}

function applyTheme() {
  const theme = getActiveThemeObj();
  document.body.setAttribute("data-theme", theme.id);
  document.body.classList.toggle("is-light", Boolean(theme.light));
  const meta = $("#metaThemeColor");
  if (meta) meta.setAttribute("content", theme.meta);

  const root = document.documentElement.style;
  if (state.settings.customColors) {
    root.setProperty("--bg-base", state.settings.customColors.bg);
    root.setProperty("--accent", state.settings.customColors.accent);
    root.setProperty("--accent-2", state.settings.customColors.accent2);
  } else {
    root.removeProperty("--bg-base");
    root.removeProperty("--accent");
    root.removeProperty("--accent-2");
  }
  renderThemesGrid();
}

function renderThemesGrid() {
  const grid = $("#themes-grid");
  if (!grid) return;
  grid.innerHTML = THEMES.map((t) => {
    const active = t.id === state.settings.theme ? "active" : "";
    return `
      <button type="button" class="theme-card ${active}" data-pick-theme="${t.id}">
        <div class="theme-dots">
          ${t.dots.map((d) => `<span class="theme-dot" style="background:${d}"></span>`).join("")}
        </div>
        <div class="theme-card-name">${esc(t.name)}</div>
      </button>
    `;
  }).join("");
}

function renderColorSwatches(containerId, palette, selectedValue, onSelect, allowEmpty = false) {
  const el = document.getElementById(containerId);
  if (!el) return;
  let html = "";
  if (allowEmpty) {
    html += `<button type="button" class="swatch ${!selectedValue ? "selected" : ""}" data-val="" title="Domyślny" style="background:linear-gradient(135deg,#94a3b8,#475569);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:900">✕</button>`;
  }
  html += palette.map((c) => {
    const sel = selectedValue === c ? "selected" : "";
    return `<button type="button" class="swatch ${sel}" data-val="${esc(c)}" style="background:${c}"></button>`;
  }).join("");
  el.innerHTML = html;
  el.querySelectorAll(".swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      el.querySelectorAll(".swatch").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      onSelect(btn.getAttribute("data-val") || "");
    });
  });
}

// ===== AUTORYZACJA (E-MAIL + HASŁO) =====
function setAuthMode(mode) {
  state.authMode = mode;
  $("#auth-tab-login").classList.toggle("active", mode === "login");
  $("#auth-tab-register").classList.toggle("active", mode === "register");
  $("#auth-name-wrap").classList.toggle("hidden", mode !== "register");
  $("#btn-auth-submit").textContent =
    mode === "register"
      ? window.t("auth_btn_register", "Załóż konto i wejdź")
      : window.t("auth_btn_login", "Zaloguj się");
  $("#auth-password").setAttribute("autocomplete", mode === "register" ? "new-password" : "current-password");
  $("#auth-error").classList.add("hidden");
}

function showAuthError(msg) {
  const el = $("#auth-error");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = $("#auth-email").value.trim().toLowerCase();
  const password = $("#auth-password").value;
  const name = $("#auth-name").value.trim();
  const btn = $("#btn-auth-submit");
  $("#auth-error").classList.add("hidden");

  if (!email || password.length < 6) {
    showAuthError("Podaj poprawny e-mail i hasło (min. 6 znaków).");
    return;
  }

  btn.disabled = true;
  try {
    if (state.authMode === "register") {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { name: name || email.split("@")[0] } }
      });
      if (error) throw error;
      if (!data.session) {
        const { error: signInErr } = await sb.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
      }
      showToast("Konto utworzone! Witamy w ekipie.");
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showToast("Zalogowano.");
    }
  } catch (err) {
    showAuthError(err?.message || "Błąd logowania. Sprawdź dane.");
  } finally {
    btn.disabled = false;
  }
}

async function onUserAuthenticated(user) {
  state.user = user;
  state.isAdmin = ADMIN_EMAILS.includes((user?.email || "").toLowerCase());
  document.body.classList.toggle("is-admin", state.isAdmin);
  $("#auth-overlay").classList.remove("open");

  const displayName = user?.user_metadata?.name || (user?.email || "").split("@")[0] || "Użytkownik";
  $("#menu-user-name").textContent = displayName;
  $("#menu-user-email").textContent = user?.email || "";

  try {
    await sb.rpc("sync_my_memberships");
  } catch (e) {
    console.warn("sync_my_memberships:", e);
  }

  await loadProjects();
  checkSharedHash();
  maybeShowWelcomeInstall();
}

function onUserSignedOut() {
  state.user = null;
  state.isAdmin = false;
  state.projects = [];
  state.currentProjectId = null;
  document.body.classList.remove("is-admin", "no-finance", "read-only");
  $("#auth-overlay").classList.add("open");
}

function applyRoleClasses() {
  document.body.classList.toggle("no-finance", !canSeeFinance());
  document.body.classList.toggle("read-only", !canWrite());
}

// ===== PROJEKTY (KOLOR + ZDJĘCIE TŁA + ROLA) =====
async function loadProjects(selectId = null) {
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .eq("archived", false)
    .order("created_at", { ascending: false });

  if (error) {
    showToast("Błąd ładowania projektów: " + error.message);
    return;
  }

  state.projects = data || [];
  const sel = $("#project-select");

  if (!state.projects.length) {
    sel.innerHTML = `<option value="">Brak projektów — utwórz pierwszy</option>`;
    state.currentProjectId = null;
    state.currentRole = "owner";
    applyRoleClasses();
    applyProjectTheme();
    state.folders = [];
    state.items = [];
    state.receipts = [];
    state.advances = [];
    state.calWorkers = [];
    state.workLogs = [];
    renderAllProjectViews();
    return;
  }

  const savedProj = localStorage.getItem("fb_last_project_id");
  const targetId =
    selectId ||
    (state.projects.some((p) => p.id === state.currentProjectId) ? state.currentProjectId : null) ||
    (state.projects.some((p) => p.id === savedProj) ? savedProj : null) ||
    state.projects[0].id;

  sel.innerHTML = state.projects
    .map((p) => `<option value="${p.id}">${esc(p.name)}${p.client ? " — " + esc(p.client) : ""}</option>`)
    .join("");
  sel.value = targetId;

  await switchProject(targetId);
}

async function switchProject(projectId) {
  state.currentProjectId = projectId;
  state.activeFolderId = null;
  state.selectMode = false;
  state.selectedIds.clear();
  state.calSelectedDates.clear();
  localStorage.setItem("fb_last_project_id", projectId || "");

  const proj = getCurrentProject();
  if (proj && proj.owner_id === state.user?.id) {
    state.currentRole = "owner";
  } else if (projectId) {
    const { data: roleRes } = await sb.rpc("get_project_role", { p_project_id: projectId });
    state.currentRole = roleRes || "view_no_finance";
  } else {
    state.currentRole = "owner";
  }

  applyRoleClasses();
  applyProjectTheme();
  await loadProjectData();
}

function applyProjectTheme() {
  const proj = getCurrentProject();
  const panel = $("#project-panel");
  const bgImg = $("#project-bg-img");
  if (!panel) return;

  if (proj?.color) {
    panel.style.setProperty("--active-project-bg", proj.color);
    panel.classList.add("has-project-color");
  } else {
    panel.style.removeProperty("--active-project-bg");
    panel.classList.remove("has-project-color");
  }

  if (proj?.image_url && bgImg) {
    bgImg.src = proj.image_url;
    bgImg.classList.remove("hidden");
    panel.classList.add("has-project-photo");
  } else if (bgImg) {
    bgImg.src = "";
    bgImg.classList.add("hidden");
    panel.classList.remove("has-project-photo");
  }
}

async function loadProjectData() {
  if (!state.currentProjectId) return;
  const pid = state.currentProjectId;

  const queries = [
    sb.from("folders").select("*").eq("project_id", pid).order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    sb.from("items").select("*").eq("project_id", pid).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    sb.from("receipts").select("*").eq("project_id", pid).order("purchase_date", { ascending: false }).order("created_at", { ascending: false }),
    sb.from("calendar_workers").select("*").eq("project_id", pid).order("created_at", { ascending: true }),
    sb.from("work_logs").select("*").eq("project_id", pid).order("work_date", { ascending: true })
  ];

  if (canSeeFinance()) {
    queries.push(
      sb.from("advances").select("*").eq("project_id", pid).order("advance_date", { ascending: false }).order("created_at", { ascending: false })
    );
  }

  const results = await Promise.all(queries);
  state.folders = results[0].data || [];
  state.items = results[1].data || [];
  state.receipts = results[2].data || [];
  state.calWorkers = results[3].data || [];
  state.workLogs = results[4].data || [];
  state.advances = canSeeFinance() ? results[5]?.data || [] : [];

  renderAllProjectViews();
}

function renderAllProjectViews() {
  renderFinancePanel();
  if (typeof renderFoldersGrid === "function") renderFoldersGrid();
  if (typeof renderActiveFolderUI === "function") renderActiveFolderUI();
  if (typeof renderItemsList === "function") renderItemsList();
  if (typeof renderReceiptsList === "function") renderReceiptsList();
  if (state.calOpen) renderCalendar();
}

function openProjectModal(editExisting = false) {
  const proj = editExisting ? getCurrentProject() : null;
  state.projectPhotoData = null;
  state.projectPhotoCleared = false;

  $("#proj-id").value = proj?.id || "";
  $("#proj-name").value = proj?.name || "";
  $("#proj-client").value = proj?.client || "";
  $("#proj-dept").value = proj?.department || "kostiumy";
  $("#proj-days").value = proj?.default_return_days || 30;
  $("#proj-budget").value = proj?.budget || "";
  $("#project-modal-title").textContent = proj ? "Edytuj projekt, kolor i tło" : "Nowy projekt / produkcja";
  $("#btn-save-project").textContent = proj ? "💾 Zapisz zmiany" : "Utwórz projekt";
  $("#btn-delete-project").classList.toggle("hidden", !proj || state.currentRole !== "owner");

  state.projectColor = proj?.color || "";
  renderColorSwatches("project-color-swatches", getActiveThemeObj().palette, state.projectColor, (val) => {
    state.projectColor = val;
  }, true);

  if (proj?.image_url) {
    $("#proj-preview-img").src = proj.image_url;
    $("#proj-preview-wrap").classList.remove("hidden");
    $("#btn-proj-clear-photo").classList.remove("hidden");
  } else {
    $("#proj-preview-wrap").classList.add("hidden");
    $("#btn-proj-clear-photo").classList.add("hidden");
  }

  openModal("modal-project");
}

async function handleSaveProject(e) {
  e.preventDefault();
  const id = $("#proj-id").value;
  const payload = {
    name: $("#proj-name").value.trim(),
    client: $("#proj-client").value.trim() || null,
    department: $("#proj-dept").value,
    default_return_days: Number($("#proj-days").value) || 30,
    budget: $("#proj-budget").value ? Number($("#proj-budget").value) : null,
    color: state.projectColor || null
  };
  if (!payload.name) return;

  if (state.projectPhotoData) {
    payload.image_url = await uploadImageAsset(state.projectPhotoData, "projects");
  } else if (state.projectPhotoCleared) {
    payload.image_url = null;
  }

  const res = id
    ? await sb.from("projects").update(payload).eq("id", id).select().single()
    : await sb.from("projects").insert(payload).select().single();

  if (res.error) {
    showToast("Błąd zapisu projektu: " + res.error.message);
    return;
  }
  closeModal("modal-project");
  showToast(id ? "Zapisano projekt." : "Utworzono projekt.");
  await loadProjects(res.data.id);
}

async function handleDeleteProject() {
  const proj = getCurrentProject();
  if (!proj) return;
  if (!confirm(`Usunąć projekt „${proj.name}” wraz ze wszystkimi kafelkami, rzeczami i fakturami?`)) return;
  const { error } = await sb.from("projects").delete().eq("id", proj.id);
  if (error) {
    showToast("Nie udało się usunąć projektu: " + error.message);
    return;
  }
  closeModal("modal-project");
  showToast("Projekt usunięty.");
  await loadProjects();
}

// ===== CENTRUM ROZLICZEŃ PROJEKTU (EDYCJA + ZALICZKI + KOSZTY + KAUCJE + ZWROTY + KALENDARZ) =====
function initFinanceDrawerState() {
  const isOpen = localStorage.getItem(FINANCE_OPEN_KEY) === "1";
  setFinanceDrawerOpen(isOpen, false);
  const chk = $("#fin-include-calendar");
  if (chk) chk.checked = state.includeCalendarInFinance;
}

function setFinanceDrawerOpen(open, persist = true) {
  const drawer = $("#project-finance-drawer");
  const btn = $("#btn-toggle-finance-panel");
  if (!drawer || !btn) return;
  drawer.classList.toggle("hidden", !open);
  btn.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  if (persist) localStorage.setItem(FINANCE_OPEN_KEY, open ? "1" : "0");
}

function computeProjectFinances() {
  let spentItems = 0;
  let toReturn = 0;
  let returned = 0;
  let urgentCount = 0;

  for (const it of state.items) {
    const val = (Number(it.price) || 0) * (Number(it.quantity) || 1);
    spentItems += val;
    if (it.status === "do_zwrotu") toReturn += val;
    if (it.status === "zwrocone") returned += val;
    if (it.status !== "zwrocone" && it.status !== "zostaje") {
      const d = daysUntil(it.return_deadline);
      if (d !== null && d <= 5) urgentCount++;
    }
  }

  const methods = {
    gotowka: { in: 0, out: 0 },
    przelew: { in: 0, out: 0 },
    karta: { in: 0, out: 0 },
    blik: { in: 0, out: 0 }
  };

  let receiptsTotal = 0;
  for (const r of state.receipts) {
    const amt = Number(r.total_amount) || 0;
    receiptsTotal += amt;
    const m = methods[r.payment_method] ? r.payment_method : "gotowka";
    methods[m].out += amt;
  }

  let advancesSum = 0;
  let extraExpensesSum = 0;
  let activeDepositsSum = 0;
  let returnedDepositsSum = 0;
  let refundsToProdSum = 0;

  for (const a of state.advances) {
    const amt = Number(a.amount) || 0;
    const type = a.entry_type || "advance";
    const m = methods[a.payment_method] ? a.payment_method : "gotowka";

    if (type === "advance") {
      advancesSum += amt;
      methods[m].in += amt;
    } else if (type === "expense") {
      extraExpensesSum += amt;
      methods[m].out += amt;
    } else if (type === "deposit") {
      if (a.is_returned) {
        returnedDepositsSum += amt;
      } else {
        activeDepositsSum += amt;
        methods[m].out += amt;
      }
    } else if (type === "refund") {
      refundsToProdSum += amt;
      methods[m].out += amt;
    }
  }

  const calendarTotal = state.workLogs.reduce((s, l) => s + (Number(l.total_amount) || 0), 0);
  const purchaseSpend = Math.max(spentItems, receiptsTotal);
  const totalOut =
    purchaseSpend +
    extraExpensesSum +
    activeDepositsSum +
    refundsToProdSum +
    (state.includeCalendarInFinance ? calendarTotal : 0);

  const proj = getCurrentProject();
  const baseBudget = Number(proj?.budget) || 0;
  const totalIn = advancesSum > 0 ? advancesSum : baseBudget;
  const balance = totalIn - totalOut;
  const pct = totalIn > 0 ? Math.round((totalOut / totalIn) * 100) : 0;

  return {
    baseBudget,
    spentItems,
    receiptsTotal,
    purchaseSpend,
    extraExpensesSum,
    activeDepositsSum,
    returnedDepositsSum,
    refundsToProdSum,
    calendarTotal,
    totalOut,
    toReturn,
    returned,
    urgentCount,
    advancesSum,
    totalIn,
    balance,
    pct,
    methods
  };
}

function renderFinancePanel() {
  if (!canSeeFinance()) return;
  const f = computeProjectFinances();

  $("#stat-spent").textContent = fmtMoney(f.totalOut);
  $("#stat-toreturn").textContent = fmtMoney(f.toReturn);
  $("#stat-returned").textContent = fmtMoney(f.returned);
  $("#stat-urgent").textContent = String(f.urgentCount);
  $("#stat-urgent-card")?.classList.toggle("urgent", f.urgentCount > 0);

  const toggleSummary = $("#finance-toggle-summary");
  if (toggleSummary) {
    toggleSummary.textContent =
      f.totalIn > 0 || f.totalOut > 0
        ? `💰 ${fmtMoney(f.totalOut)} / ${fmtMoney(f.totalIn)} • Saldo ${f.balance >= 0 ? "+" : ""}${fmtMoney(f.balance)}`
        : window.t("fin_toggle", "💰 Centrum rozliczeń i zaliczek");
  }

  $("#adv-budget-chip-val").textContent = `Budżet: ${fmtMoney(f.baseBudget)}`;
  $("#adv-total-in").textContent = fmtMoney(f.totalIn);
  $("#adv-total-out").textContent = fmtMoney(f.totalOut);
  $("#adv-balance-label").textContent =
    f.balance >= 0
      ? window.t("adv_bal_left", "Saldo do wydania")
      : window.t("adv_bal_over", "Dopłata (przekroczono)");
  $("#adv-balance-val").textContent = fmtMoney(Math.abs(f.balance));
  $("#adv-balance-val").style.color = f.balance >= 0 ? "var(--success)" : "var(--danger)";
  $("#adv-deposits-val").textContent = fmtMoney(f.activeDepositsSum);
  $("#adv-forecast-val").textContent = fmtMoney(f.toReturn + f.returned);
  $("#adv-calendar-val").textContent = fmtMoney(f.calendarTotal);

  const badge = $("#adv-percent-badge");
  const fill = $("#adv-bar-fill");
  badge.textContent = `${f.pct}%`;
  badge.className = "badge " + (f.pct >= 100 ? "dl-danger" : f.pct >= 80 ? "dl-soon" : "dl-ok");
  fill.style.width = `${Math.min(100, Math.max(0, f.pct))}%`;
  fill.style.background = f.pct >= 100 ? "#ef4444" : f.pct >= 80 ? "#f59e0b" : "#22c55e";

  // Saldo per metoda płatności
  const methodKeys = ["gotowka", "przelew", "karta", "blik"];
  $("#adv-methods-row").innerHTML = methodKeys.map((k) => {
    const m = f.methods[k];
    const net = m.in - m.out;
    return `
      <div class="adv-method-pill">
        <span>${payMethodLabel(k)}</span>
        <span style="font-size:11px;opacity:0.8">Wpl: ${fmtMoney(m.in)} • Wyd: ${fmtMoney(m.out)}</span>
        <span style="font-size:11.5px;color:${net >= 0 ? "var(--success)" : "var(--danger)"}">Bilans: ${net >= 0 ? "+" : ""}${fmtMoney(net)}</span>
      </div>
    `;
  }).join("");

  // Lista operacji z filtrem i pełną edycją
  $$("#adv-filter-tabs .adv-ftab").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-adv-filter") === state.advFilter);
  });

  const filtered = state.advances.filter((a) => {
    if (state.advFilter === "all") return true;
    return (a.entry_type || "advance") === state.advFilter;
  });

  const list = $("#advances-list");
  if (!filtered.length) {
    list.innerHTML = `<div style="font-size:12px;opacity:0.72;text-align:center;padding:8px 0">Brak wpisów w tej zakładce. Kliknij <b>+ Zaliczka</b>, <b>+ Inny koszt</b> lub <b>+ Kaucja/Zwrot</b>.</div>`;
    return;
  }

  list.innerHTML = filtered.map((a) => {
    const type = a.entry_type || "advance";
    const meta = ENTRY_TYPE_META[type] || ENTRY_TYPE_META.advance;
    const catLbl = a.category && ADV_CATEGORIES[a.category] ? ADV_CATEGORIES[a.category] : "";
    const amountColor =
      type === "advance"
        ? "var(--success)"
        : type === "deposit" && a.is_returned
          ? "var(--text-secondary)"
          : type === "refund"
            ? "#38bdf8"
            : "var(--danger)";

    return `
      <div class="adv-item-row type-${esc(type)} ${a.is_returned ? "is-returned" : ""}">
        <div style="min-width:0;flex:1">
          <div style="font-weight:800;display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            <span>${meta.ico}</span>
            <span style="color:${amountColor}">${meta.sign}${fmtMoney(a.amount)}</span>
            <span style="font-weight:700;opacity:0.8">• ${payMethodLabel(a.payment_method)}</span>
            ${type === "deposit" ? `<span class="badge ${a.is_returned ? "st-zwrocone" : "st-do_zwrotu"}">${a.is_returned ? "Zwrócona" : "Zamrożona"}</span>` : ""}
          </div>
          <div style="font-size:11.5px;opacity:0.78;margin-top:2px">
            ${esc(a.advance_date || "")}${catLbl ? " • " + esc(catLbl) : ""}${a.person_name ? " • " + esc(a.person_name) : ""}${a.description ? " — " + esc(a.description) : ""}
          </div>
        </div>
        <div style="display:flex;gap:4px;flex-shrink:0">
          ${type === "deposit" ? `<button type="button" class="icon-btn" data-toggle-ret="${a.id}" title="${a.is_returned ? "Oznacz jako zamrożoną" : "Oznacz kaucję jako zwróconą"}">${a.is_returned ? "↩️" : "✅"}</button>` : ""}
          ${a.image_url ? `<button type="button" class="icon-btn" data-view-adv-img="${esc(a.image_url)}" title="Potwierdzenie">🖼️</button>` : ""}
          <button type="button" class="icon-btn" data-edit-adv="${a.id}" title="Edytuj wpis">✏️</button>
          <button type="button" class="icon-btn" data-del-adv="${a.id}" title="Usuń" style="color:var(--danger)">🗑️</button>
        </div>
      </div>
    `;
  }).join("");
}

function syncAdvanceTypeFields() {
  const type = $("#adv-entry-type").value;
  $("#adv-returned-wrap").classList.toggle("hidden", type !== "deposit");
}

function openAdvanceModal(advId = null, defaultType = "advance") {
  const existing = advId ? state.advances.find((a) => a.id === advId) : null;
  state.advancePhotoData = null;
  state.advancePhotoCleared = false;

  const type = existing?.entry_type || defaultType || "advance";
  $("#adv-id").value = existing?.id || "";
  $("#adv-entry-type").value = type;
  $("#adv-amount").value = existing ? existing.amount : "";
  $("#adv-date").value = existing?.advance_date || todayISO();
  $("#adv-method").value = existing?.payment_method || "gotowka";

  const defaultCat =
    type === "advance" ? "zaliczka" : type === "deposit" ? "wypozyczenie" : type === "refund" ? "rozliczenie" : "paliwo";
  $("#adv-category").value = existing?.category || defaultCat;
  $("#adv-person").value = existing?.person_name || "";
  $("#adv-desc").value = existing?.description || "";
  $("#adv-is-returned").checked = Boolean(existing?.is_returned);

  $("#adv-modal-title").textContent = existing ? "✏️ Edytuj operację rozliczeniową" : "💼 Nowa operacja rozliczeniowa";
  $("#btn-delete-advance").classList.toggle("hidden", !existing);

  if (existing?.image_url) {
    $("#adv-preview-img").src = existing.image_url;
    $("#adv-preview-wrap").classList.remove("hidden");
    $("#btn-adv-clear-photo").classList.remove("hidden");
  } else {
    $("#adv-preview-wrap").classList.add("hidden");
    $("#btn-adv-clear-photo").classList.add("hidden");
  }

  syncAdvanceTypeFields();
  openModal("modal-advance");
}

async function handleSaveAdvance(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const id = $("#adv-id").value;
  const amount = Number($("#adv-amount").value);
  if (!amount) return;

  const entry_type = $("#adv-entry-type").value || "advance";
  const payload = {
    project_id: state.currentProjectId,
    entry_type,
    amount,
    advance_date: $("#adv-date").value || todayISO(),
    payment_method: $("#adv-method").value || "gotowka",
    category: $("#adv-category").value || null,
    person_name: $("#adv-person").value.trim() || null,
    description: $("#adv-desc").value.trim() || null,
    is_returned: entry_type === "deposit" ? $("#adv-is-returned").checked : false
  };

  if (state.advancePhotoData) {
    payload.image_url = await uploadImageAsset(state.advancePhotoData, "advances");
  } else if (state.advancePhotoCleared) {
    payload.image_url = null;
  }

  let res;
  if (id) {
    res = await sb.from("advances").update(payload).eq("id", id);
  } else {
    payload.created_by = state.user?.id || null;
    res = await sb.from("advances").insert(payload);
  }

  if (res.error) {
    showToast("Błąd zapisu operacji: " + res.error.message);
    return;
  }
  closeModal("modal-advance");
  showToast(id ? "Zapisano zmiany w rozliczeniu." : "Dodano operację do rozliczenia.");
  await loadProjectData();
}

async function toggleDepositReturned(id) {
  const item = state.advances.find((a) => a.id === id);
  if (!item) return;
  const next = !item.is_returned;
  const { error } = await sb.from("advances").update({ is_returned: next }).eq("id", id);
  if (error) showToast("Błąd aktualizacji: " + error.message);
  else {
    showToast(next ? "Kaucja oznaczona jako zwrócona!" : "Kaucja znów zamrożona.");
    await loadProjectData();
  }
}

async function deleteAdvance(id) {
  if (!confirm("Usunąć tę pozycję z rozliczenia?")) return;
  const { error } = await sb.from("advances").delete().eq("id", id);
  if (error) {
    showToast("Błąd usuwania: " + error.message);
    return;
  }
  closeModal("modal-advance");
  showToast("Pozycja usunięta.");
  await loadProjectData();
}

async function quickEditProjectBudget() {
  const proj = getCurrentProject();
  if (!proj) return;
  const val = prompt("Podaj budżet bazowy projektu (zł):", String(proj.budget ?? 0));
  if (val === null) return;
  const num = Number(val.replace(",", "."));
  if (Number.isNaN(num) || num < 0) {
    showToast("Niepoprawna kwota.");
    return;
  }
  const { error } = await sb.from("projects").update({ budget: num }).eq("id", proj.id);
  if (error) showToast("Błąd zapisu budżetu: " + error.message);
  else {
    showToast("Budżet zaktualizowany.");
    await loadProjects(proj.id);
  }
}

async function copyFinanceReport() {
  const proj = getCurrentProject();
  if (!proj) return;
  const f = computeProjectFinances();
  const lines = [
    `RAPORT ROZLICZENIOWY — ${proj.name}${proj.client ? " (" + proj.client + ")" : ""}`,
    `Data: ${todayISO()}`,
    `================================`,
    `Budżet bazowy: ${fmtMoney(f.baseBudget)}`,
    `Zaliczki otrzymane: ${fmtMoney(f.advancesSum)}`,
    `Faktury / Zakupy: ${fmtMoney(f.purchaseSpend)}`,
    `Inne koszty (paliwo/kurier/itp.): ${fmtMoney(f.extraExpensesSum)}`,
    `Kaucje zamrożone: ${fmtMoney(f.activeDepositsSum)} (zwrócone: ${fmtMoney(f.returnedDepositsSum)})`,
    `Zwroty kasy do produkcji: ${fmtMoney(f.refundsToProdSum)}`,
    `Dniówki ekipy (kalendarz): ${fmtMoney(f.calendarTotal)}${state.includeCalendarInFinance ? " [wliczone]" : " [poza saldem]"}`,
    `Do zwrotu w sklepach: ${fmtMoney(f.toReturn)} | Zwrócone: ${fmtMoney(f.returned)}`,
    `--------------------------------`,
    `RAZEM WYDATKI: ${fmtMoney(f.totalOut)}`,
    `${f.balance >= 0 ? "SALDO DO ODDANIA / WYDANIA" : "DOPŁATA ZE ŚRODKÓW WŁASNYCH"}: ${fmtMoney(Math.abs(f.balance))}`,
    ``,
    `Bilans wg formy płatności:`,
    `- Gotówka: ${f.methods.gotowka.in - f.methods.gotowka.out >= 0 ? "+" : ""}${fmtMoney(f.methods.gotowka.in - f.methods.gotowka.out)}`,
    `- Przelew: ${f.methods.przelew.in - f.methods.przelew.out >= 0 ? "+" : ""}${fmtMoney(f.methods.przelew.in - f.methods.przelew.out)}`,
    `- Karta: ${f.methods.karta.in - f.methods.karta.out >= 0 ? "+" : ""}${fmtMoney(f.methods.karta.in - f.methods.karta.out)}`,
    `- BLIK: ${f.methods.blik.in - f.methods.blik.out >= 0 ? "+" : ""}${fmtMoney(f.methods.blik.in - f.methods.blik.out)}`,
    ``,
    `Szczegółowa lista operacji:`
  ];

  if (!state.advances.length) {
    lines.push("- brak wpisanych operacji");
  } else {
    state.advances.forEach((a, i) => {
      const m = ENTRY_TYPE_META[a.entry_type || "advance"] || ENTRY_TYPE_META.advance;
      lines.push(
        `${i + 1}. [${m.label}] ${a.advance_date || ""} | ${m.sign}${fmtMoney(a.amount)} | ${a.payment_method}${a.person_name ? " | " + a.person_name : ""}${a.description ? " | " + a.description : ""}${a.entry_type === "deposit" ? (a.is_returned ? " [ZWRÓCONA]" : " [ZAMROŻONA]") : ""}`
      );
    });
  }
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    showToast("Skopiowano pełny raport dla produkcji!");
  } catch {
    prompt("Skopiuj raport:", lines.join("\n"));
  }
}

// ===== EKIPA PROJEKTU I 3 POZIOMY UPRAWNIEŃ =====
async function openMembersModal() {
  if (!state.currentProjectId) return;
  openModal("modal-members");
  await loadMembersList();
}

async function loadMembersList() {
  const list = $("#members-list");
  list.innerHTML = `<div class="loader-box"><div class="spinner"></div>Ładowanie ekipy…</div>`;
  const { data, error } = await sb
    .from("project_members")
    .select("*")
    .eq("project_id", state.currentProjectId)
    .order("created_at", { ascending: true });

  if (error) {
    list.innerHTML = `<div class="empty-state">Błąd: ${esc(error.message)}</div>`;
    return;
  }
  state.members = data || [];
  if (!state.members.length) {
    list.innerHTML = `<div class="empty-state" style="padding:14px">Jeszcze nikt poza właścicielem nie jest przypisany do tego projektu.</div>`;
    return;
  }

  list.innerHTML = state.members.map((m) => `
    <div class="member-row">
      <div style="min-width:0;flex:1">
        <div style="font-weight:800;font-size:13.5px">${esc(m.display_name || m.email)}</div>
        <div style="font-size:11.5px;color:var(--text-secondary)">${esc(m.email)} ${m.user_id ? "• ✅ aktywne konto" : "• ⏳ czeka na rejestrację"}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;width:100%;margin-top:6px">
        <select class="form-input" data-member-role-id="${m.id}" style="flex:1;height:36px;font-size:12px">
          <option value="full" ${m.role === "full" ? "selected" : ""}>1. Pełny dostęp (+ rozliczenia)</option>
          <option value="full_no_finance" ${m.role === "full_no_finance" ? "selected" : ""}>2. Pełny (bez rozliczeń)</option>
          <option value="view_no_finance" ${m.role === "view_no_finance" ? "selected" : ""}>3. Tylko podgląd (bez rozliczeń)</option>
        </select>
        <button type="button" class="btn-danger btn-sm" data-del-member="${m.id}">Usuń</button>
      </div>
    </div>
  `).join("");
}

async function handleAddMember(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const email = $("#member-email").value.trim().toLowerCase();
  const display_name = $("#member-name").value.trim() || null;
  const role = $("#member-role").value;
  if (!email) return;

  const { error } = await sb.from("project_members").upsert(
    { project_id: state.currentProjectId, email, display_name, role },
    { onConflict: "project_id,email" }
  );
  if (error) {
    showToast("Błąd dodawania osoby: " + error.message);
    return;
  }
  $("#member-email").value = "";
  $("#member-name").value = "";
  showToast("Dodano osobę do projektu.");
  await loadMembersList();
}

// ===== KALENDARZ PRACY KIEROWNIKA =====
function toggleCalendarPanel(forceState = null) {
  state.calOpen = forceState !== null ? forceState : !state.calOpen;
  $("#calendar-panel").classList.toggle("hidden", !state.calOpen);
  $("#btn-toggle-calendar").classList.toggle("active", state.calOpen);
  if (state.calOpen) renderCalendar();
}

function renderCalendar() {
  const loc = window.I18N ? window.I18N.getLocale() : "pl-PL";
  const monthDate = new Date(state.calYear, state.calMonth, 1);
  $("#cal-month-label").textContent = monthDate.toLocaleDateString(loc, { month: "long", year: "numeric" });

  const legend = $("#cal-workers-legend");
  if (!state.calWorkers.length) {
    legend.innerHTML = `<div style="font-size:12px;color:var(--text-secondary)">${esc(window.t("cal_no_workers", "Dodaj pierwszą osobę (+ Osoba), przypisz jej kolor kropki i stawkę dniówki."))}</div>`;
  } else {
    legend.innerHTML = state.calWorkers.map((w) => `
      <button type="button" class="cal-worker-pill" data-edit-worker="${w.id}" title="Edytuj osobę">
        <span class="cal-dot" style="background:${esc(w.color)}"></span>
        <span>${esc(w.name)}</span>
        ${canSeeFinance() && Number(w.default_day_rate) > 0 ? `<span style="opacity:0.7;font-size:11px">${Number(w.default_day_rate)} zł</span>` : ""}
      </button>
    `).join("");
  }

  const workerMap = new Map(state.calWorkers.map((w) => [w.id, w]));
  const logsByDate = new Map();
  for (const l of state.workLogs) {
    if (!logsByDate.has(l.work_date)) logsByDate.set(l.work_date, []);
    logsByDate.get(l.work_date).push(l);
  }

  const firstDow = (new Date(state.calYear, state.calMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const today = todayISO();

  let gridHtml = "";
  for (let i = 0; i < firstDow; i++) gridHtml += `<div class="cal-day empty"></div>`;

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${state.calYear}-${String(state.calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayLogs = logsByDate.get(iso) || [];
    const isSel = state.calSelectedDates.has(iso);
    const isToday = iso === today;

    const dotsHtml = dayLogs.map((l) => {
      const w = workerMap.get(l.worker_id);
      return `<span class="cal-dot" style="background:${esc(w?.color || "#007aff")}" title="${esc(w?.name || "")}"></span>`;
    }).join("");

    gridHtml += `
      <button type="button" class="cal-day ${isSel ? "selected" : ""} ${isToday ? "today" : ""}" data-cal-date="${iso}">
        <span class="cal-day-num">${day}</span>
        <span class="cal-day-dots">${dotsHtml}</span>
      </button>
    `;
  }

  $("#cal-grid").innerHTML = gridHtml;
  $("#btn-cal-clear-sel").classList.toggle("hidden", state.calSelectedDates.size === 0);
  renderCalendarDetails(workerMap, logsByDate);
}

function renderCalendarDetails(workerMap, logsByDate) {
  const box = $("#cal-details-box");
  const selected = Array.from(state.calSelectedDates).sort();

  if (!selected.length) {
    box.innerHTML = `<div style="font-size:12.5px;color:var(--text-secondary);text-align:center">${esc(window.t("cal_hint", "Kliknij dzień w kalendarzu, żeby dodać pracowników. Kliknij kilka dni (np. 5, 8, 12), żeby zsumować dniówki i kwoty."))}</div>`;
    return;
  }

  if (selected.length === 1) {
    const dateISO = selected[0];
    const logs = logsByDate.get(dateISO) || [];
    let html = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
        <strong style="font-size:14px">📅 ${esc(dateISO)}</strong>
        ${canWrite() ? `<button type="button" class="btn-primary btn-sm" id="btn-cal-add-log-day">${esc(window.t("cal_add_log", "+ Dodaj osobę w tym dniu"))}</button>` : ""}
      </div>
    `;
    if (!logs.length) {
      html += `<div style="font-size:12.5px;color:var(--text-secondary)">${esc(window.t("cal_day_empty", "Nikt jeszcze nie ma wpisu w tym dniu."))}</div>`;
    } else {
      let daySum = 0;
      html += logs.map((l) => {
        const w = workerMap.get(l.worker_id);
        daySum += Number(l.total_amount) || 0;
        return `
          <div class="cal-log-card">
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:6px;font-weight:800;font-size:13.5px">
                <span class="cal-dot" style="background:${esc(w?.color || "#007aff")}"></span>
                <span>${esc(w?.name || "Pracownik")}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px">
                Dniówka: ${Number(l.day_fraction)} • Godz: ${Number(l.hours)}h • Pod: ${Number(l.subhours)}h • Nad: ${Number(l.overtime_hours)}h
                ${l.notes ? " • " + esc(l.notes) : ""}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
              ${canSeeFinance() ? `<strong style="font-size:13.5px">${fmtMoney(l.total_amount)}</strong>` : ""}
              ${canWrite() ? `<button type="button" class="icon-btn" data-edit-log="${l.id}" title="Edytuj">✏️</button>` : ""}
            </div>
          </div>
        `;
      }).join("");
      if (canSeeFinance()) {
        html += `<div style="text-align:right;font-size:13px;font-weight:900;margin-top:6px">${esc(window.t("cal_total_team", "RAZEM EKIPA"))}: ${fmtMoney(daySum)}</div>`;
      }
    }
    box.innerHTML = html;
    return;
  }

  const summary = new Map();
  let grandTotal = 0;
  for (const d of selected) {
    for (const l of logsByDate.get(d) || []) {
      if (!summary.has(l.worker_id)) {
        const w = workerMap.get(l.worker_id);
        summary.set(l.worker_id, {
          name: w?.name || "Pracownik",
          color: w?.color || "#007aff",
          days: 0, hours: 0, subhours: 0, overtime: 0, amount: 0
        });
      }
      const row = summary.get(l.worker_id);
      row.days += Number(l.day_fraction) || 0;
      row.hours += Number(l.hours) || 0;
      row.subhours += Number(l.subhours) || 0;
      row.overtime += Number(l.overtime_hours) || 0;
      row.amount += Number(l.total_amount) || 0;
      grandTotal += Number(l.total_amount) || 0;
    }
  }

  const datesShort = selected.map((d) => d.slice(8) + "." + d.slice(5, 7)).join(", ");
  let html = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
      <div>
        <strong style="font-size:13.5px">📊 ${esc(window.t("cal_multi_title", "Podsumowanie wybranych dni"))} (${selected.length})</strong>
        <div style="font-size:11.5px;color:var(--text-secondary)">${esc(datesShort)}</div>
      </div>
      ${canWrite() ? `<button type="button" class="btn-primary btn-sm" id="btn-cal-add-log-day">${esc(window.t("cal_add_log_multi", "+ Dodaj wpis dla wybranych dni"))}</button>` : ""}
    </div>
  `;

  if (!summary.size) {
    html += `<div style="font-size:12.5px;color:var(--text-secondary)">Brak wpisów pracy w zaznaczonych dniach.</div>`;
  } else {
    html += `
      <table class="cal-sum-table">
        <thead>
          <tr>
            <th>${esc(window.t("cal_col_person", "Osoba"))}</th>
            <th class="num">${esc(window.t("cal_col_days", "Dni"))}</th>
            <th class="num">${esc(window.t("cal_col_hrs", "Godz / Pod / Nad"))}</th>
            ${canSeeFinance() ? `<th class="num">${esc(window.t("cal_col_sum", "Kwota"))}</th>` : ""}
          </tr>
        </thead>
        <tbody>
          ${Array.from(summary.values()).map((r) => `
            <tr>
              <td><span class="cal-dot" style="background:${esc(r.color)};margin-right:5px"></span><b>${esc(r.name)}</b></td>
              <td class="num">${r.days}</td>
              <td class="num">${r.hours} / ${r.subhours} / ${r.overtime}</td>
              ${canSeeFinance() ? `<td class="num"><b>${fmtMoney(r.amount)}</b></td>` : ""}
            </tr>
          `).join("")}
        </tbody>
        ${canSeeFinance() ? `
          <tfoot>
            <tr>
              <td colspan="3" style="font-weight:900">${esc(window.t("cal_total_team", "RAZEM EKIPA"))}</td>
              <td class="num" style="font-weight:900;color:var(--accent)">${fmtMoney(grandTotal)}</td>
            </tr>
          </tfoot>
        ` : ""}
      </table>
    `;
  }
  box.innerHTML = html;
}

function openCalWorkerModal(workerId = null) {
  const w = workerId ? state.calWorkers.find((x) => x.id === workerId) : null;
  $("#cw-id").value = w?.id || "";
  $("#cw-name").value = w?.name || "";
  $("#cw-day-rate").value = w?.default_day_rate ?? 0;
  $("#cw-base-hours").value = w?.default_base_hours ?? 10;
  $("#cw-sub-rate").value = w?.default_subhour_rate ?? 0;
  $("#cw-ot-rate").value = w?.default_overtime_rate ?? 0;
  $("#cal-worker-modal-title").textContent = w ? "✏️ Edytuj osobę w kalendarzu" : "👷 Nowa osoba w kalendarzu";
  $("#btn-delete-cal-worker").classList.toggle("hidden", !w);

  state.calWorkerColor = w?.color || WORKER_COLORS[state.calWorkers.length % WORKER_COLORS.length];
  renderColorSwatches("cw-color-swatches", WORKER_COLORS, state.calWorkerColor, (c) => {
    state.calWorkerColor = c;
  }, false);

  openModal("modal-cal-worker");
}

async function handleSaveCalWorker(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const id = $("#cw-id").value;
  const payload = {
    project_id: state.currentProjectId,
    name: $("#cw-name").value.trim(),
    color: state.calWorkerColor || "#007aff",
    default_day_rate: Number($("#cw-day-rate").value) || 0,
    default_base_hours: Number($("#cw-base-hours").value) || 10,
    default_subhour_rate: Number($("#cw-sub-rate").value) || 0,
    default_overtime_rate: Number($("#cw-ot-rate").value) || 0
  };
  if (!payload.name) return;

  const res = id
    ? await sb.from("calendar_workers").update(payload).eq("id", id)
    : await sb.from("calendar_workers").insert(payload);

  if (res.error) {
    showToast("Błąd zapisu osoby: " + res.error.message);
    return;
  }
  closeModal("modal-cal-worker");
  showToast(id ? "Zapisano osobę." : "Dodano osobę do kalendarza.");
  await loadProjectData();
}

async function handleDeleteCalWorker() {
  const id = $("#cw-id").value;
  if (!id || !confirm("Usunąć tę osobę i wszystkie jej wpisy z kalendarza?")) return;
  const { error } = await sb.from("calendar_workers").delete().eq("id", id);
  if (error) showToast("Błąd usuwania: " + error.message);
  else {
    closeModal("modal-cal-worker");
    showToast("Osoba usunięta.");
    await loadProjectData();
  }
}

function updateCalLogTotalPreview() {
  const frac = Number($("#cl-day-fraction").value) || 0;
  const dayRate = Number($("#cl-day-rate").value) || 0;
  const subH = Number($("#cl-subhours").value) || 0;
  const subR = Number($("#cl-sub-rate").value) || 0;
  const otH = Number($("#cl-overtime").value) || 0;
  const otR = Number($("#cl-ot-rate").value) || 0;
  const total = frac * dayRate + subH * subR + otH * otR;
  $("#cl-total-preview").textContent = fmtMoney(total);
  return total;
}

function openCalLogModal(logId = null) {
  if (!state.calWorkers.length) {
    showToast("Najpierw dodaj pierwszą osobę do kalendarza.");
    openCalWorkerModal();
    return;
  }
  const log = logId ? state.workLogs.find((x) => x.id === logId) : null;
  const dates = log ? [log.work_date] : Array.from(state.calSelectedDates).sort();
  if (!dates.length) return;

  $("#cl-id").value = log?.id || "";
  $("#cl-dates-label").textContent = dates.join(", ");
  $("#cal-log-modal-title").textContent = log ? "✏️ Edytuj wpis dnia pracy" : "📅 Wpis dnia pracy";
  $("#btn-delete-cal-log").classList.toggle("hidden", !log);

  const sel = $("#cl-worker");
  sel.innerHTML = state.calWorkers.map((w) => `<option value="${w.id}">${esc(w.name)}</option>`).join("");
  sel.value = log?.worker_id || state.calWorkers[0].id;
  sel.disabled = Boolean(log);

  const w = state.calWorkers.find((x) => x.id === sel.value);
  $("#cl-day-fraction").value = log ? log.day_fraction : 1;
  $("#cl-day-rate").value = log ? log.day_rate : (w?.default_day_rate ?? 0);
  $("#cl-hours").value = log ? log.hours : (w?.default_base_hours ?? 10);
  $("#cl-subhours").value = log ? log.subhours : 0;
  $("#cl-overtime").value = log ? log.overtime_hours : 0;
  $("#cl-sub-rate").value = log ? log.subhour_rate : (w?.default_subhour_rate ?? 0);
  $("#cl-ot-rate").value = log ? log.overtime_rate : (w?.default_overtime_rate ?? 0);
  $("#cl-notes").value = log?.notes || "";
  updateCalLogTotalPreview();
  openModal("modal-cal-log");
}

async function handleSaveCalLog(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const logId = $("#cl-id").value;
  const worker_id = $("#cl-worker").value;
  const total_amount = updateCalLogTotalPreview();

  const basePayload = {
    project_id: state.currentProjectId,
    worker_id,
    day_fraction: Number($("#cl-day-fraction").value) || 0,
    day_rate: Number($("#cl-day-rate").value) || 0,
    hours: Number($("#cl-hours").value) || 0,
    subhours: Number($("#cl-subhours").value) || 0,
    subhour_rate: Number($("#cl-sub-rate").value) || 0,
    overtime_hours: Number($("#cl-overtime").value) || 0,
    overtime_rate: Number($("#cl-ot-rate").value) || 0,
    total_amount,
    notes: $("#cl-notes").value.trim() || null
  };

  let res;
  if (logId) {
    res = await sb.from("work_logs").update(basePayload).eq("id", logId);
  } else {
    const dates = Array.from(state.calSelectedDates).sort();
    const rows = dates.map((work_date) => ({ ...basePayload, work_date }));
    res = await sb.from("work_logs").upsert(rows, { onConflict: "project_id,worker_id,work_date" });
  }

  if (res.error) {
    showToast("Błąd zapisu wpisu: " + res.error.message);
    return;
  }
  closeModal("modal-cal-log");
  showToast("Zapisano wpis w kalendarzu.");
  await loadProjectData();
}

async function handleDeleteCalLog() {
  const id = $("#cl-id").value;
  if (!id || !confirm("Usunąć ten wpis z kalendarza?")) return;
  const { error } = await sb.from("work_logs").delete().eq("id", id);
  if (error) showToast("Błąd usuwania: " + error.message);
  else {
    closeModal("modal-cal-log");
    showToast("Wpis usunięty.");
    await loadProjectData();
  }
}
// ===== KONIEC CZĘŚCI 1 z 2 — WKLEJ CZĘŚĆ 2 PONIŻEJ =====
// =========================================================================
// ZWROTY v2.1 — FILMBANDIT.STUDIO (app.js — CZĘŚĆ 2 z 2)
// =========================================================================

// ===== FOLDERY / KAFELKI (ORYGINALNE KLASY ZE STYLES.CSS + ZDJĘCIE POD KOLOREM) =====
function getFolderById(id) {
  return state.folders.find((f) => f.id === id) || null;
}

function getFolderReceipts(folderId) {
  if (!folderId || folderId === UNFILED_FOLDER_ID) {
    return state.receipts.filter((r) => !r.folder_id);
  }
  const directIds = new Set(state.receipts.filter((r) => r.folder_id === folderId).map((r) => r.id));
  for (const it of state.items) {
    if (it.folder_id === folderId && it.receipt_id) directIds.add(it.receipt_id);
  }
  return state.receipts.filter((r) => directIds.has(r.id));
}

function applyGridColsStyle(cols) {
  const c = Math.min(5, Math.max(2, Number(cols) || 3));
  document.documentElement.style.setProperty("--cols", String(c));
  document.documentElement.style.setProperty("--tile-font", c >= 4 ? "12.5px" : c === 3 ? "14.5px" : "16px");
  document.documentElement.style.setProperty("--tile-sub", c >= 4 ? "10px" : "11px");
  const grid = $("#folders-grid");
  if (grid) grid.style.gridTemplateColumns = `repeat(${c}, minmax(0, 1fr))`;
  const slider = $("#grid-slider");
  if (slider) slider.value = String(c);
  const gl = $("#grid-label");
  if (gl) gl.textContent = `${c} ${window.t("lbl_in_row", "w rzędzie")}`;
}

function renderFoldersGrid() {
  const grid = $("#folders-grid");
  if (!grid) return;

  const cols = Number(state.settings.gridCols) || 3;
  applyGridColsStyle(cols);

  const unfiledItems = state.items.filter((i) => !i.folder_id);
  const palette = getActiveThemeObj().palette;

  if (!state.folders.length && !unfiledItems.length) {
    grid.style.gridTemplateColumns = "1fr";
    grid.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">📁</div>
        <div style="font-weight:800;margin-bottom:4px">Brak kafelków w tym projekcie</div>
        <div style="font-size:12.5px">Kliknij <b>+ Kafelek</b>, żeby dodać sklep, wypożyczalnię albo aktora.</div>
      </div>
    `;
    return;
  }

  let html = state.folders.map((f, idx) => {
    const fItems = state.items.filter((i) => i.folder_id === f.id);
    const fSum = fItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    const bg = f.color || palette[idx % palette.length];
    const urgent = fItems.filter((i) => i.status !== "zwrocone" && i.status !== "zostaje" && daysUntil(i.return_deadline) !== null && daysUntil(i.return_deadline) <= 5).length;

    return `
      <div class="tile ${f.image_url ? "has-photo" : ""}" data-open-folder="${f.id}" style="background:${bg}">
        ${f.image_url ? `<img class="tile-thumb-bg" src="${esc(f.image_url)}" alt="" loading="lazy" />` : ""}
        <div class="tile-shine"></div>
        <div class="tile-top">
          <span class="tile-icon-pill">${esc(f.icon || "📁")}</span>
          <span class="tile-mini-badge">${fItems.length}${urgent ? ` • 🔥${urgent}` : ""}</span>
        </div>
        <div class="tile-body">
          <div class="tile-name">${esc(f.name)}</div>
          ${canSeeFinance() && fSum > 0 ? `<div class="tile-sub">${fmtMoney(fSum)}</div>` : ""}
        </div>
        ${state.folderReorderMode ? `
          <div class="tile-reorder-bar">
            <button type="button" class="reorder-mini-btn" data-move-folder="${f.id}" data-dir="-1">◀</button>
            <button type="button" class="reorder-mini-btn" data-move-folder="${f.id}" data-dir="1">▶</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");

  if (unfiledItems.length) {
    const uSum = unfiledItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    html += `
      <div class="tile tile-unfiled" data-open-folder="${UNFILED_FOLDER_ID}" style="background:linear-gradient(135deg,#475569,#1e293b)">
        <div class="tile-shine"></div>
        <div class="tile-top">
          <span class="tile-icon-pill">📥</span>
          <span class="tile-mini-badge">${unfiledItems.length}</span>
        </div>
        <div class="tile-body">
          <div class="tile-name">Bez folderu</div>
          ${canSeeFinance() && uSum > 0 ? `<div class="tile-sub">${fmtMoney(uSum)}</div>` : ""}
        </div>
      </div>
    `;
  }

  grid.innerHTML = html;
}

function openFolder(folderId) {
  state.activeFolderId = folderId;
  state.selectMode = false;
  state.selectedIds.clear();
  state.itemReorderMode = false;
  state.searchQuery = "";
  const si = $("#search-input");
  if (si) si.value = "";
  renderActiveFolderUI();
  renderItemsList();
}

function exitFolder() {
  state.activeFolderId = null;
  state.selectMode = false;
  state.selectedIds.clear();
  state.itemReorderMode = false;
  updateBulkBar();
  renderActiveFolderUI();
  renderFoldersGrid();
}

function renderActiveFolderUI() {
  const foldersSec = $("#folders-section");
  const banner = $("#active-folder-banner");
  const segItems = $("#segment-items");
  const bannerBgImg = $("#active-folder-bg-img");
  const segBgImg = $("#segment-items-bg-img");

  if (!state.activeFolderId) {
    foldersSec.classList.remove("hidden");
    banner.classList.add("hidden");
    segItems.classList.add("hidden");
    banner.classList.remove("in-folder-theme");
    segItems.classList.remove("in-folder-theme");
    return;
  }

  foldersSec.classList.add("hidden");
  banner.classList.remove("hidden");
  segItems.classList.remove("hidden");

  const isUnfiled = state.activeFolderId === UNFILED_FOLDER_ID;
  const folder = isUnfiled ? null : getFolderById(state.activeFolderId);
  const bg = isUnfiled
    ? "linear-gradient(135deg,#475569,#1e293b)"
    : (folder?.color || getActiveThemeObj().palette[0]);

  banner.style.setProperty("--active-folder-bg", bg);
  segItems.style.setProperty("--active-folder-bg", bg);
  banner.classList.add("in-folder-theme");
  segItems.classList.add("in-folder-theme");

  const photoUrl = folder?.image_url || "";
  [bannerBgImg, segBgImg].forEach((imgEl) => {
    if (!imgEl) return;
    if (photoUrl) {
      imgEl.src = photoUrl;
      imgEl.classList.remove("hidden");
    } else {
      imgEl.src = "";
      imgEl.classList.add("hidden");
    }
  });

  const fItems = getVisibleFolderItems(false);
  const fSum = fItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
  const fRecs = getFolderReceipts(state.activeFolderId);

  $("#active-folder-title").textContent = isUnfiled
    ? "📥 Bez folderu"
    : `${folder?.icon || "📁"} ${folder?.name || "Folder"}`;
  $("#active-folder-meta").textContent = `${fItems.length} szt.${canSeeFinance() ? " • " + fmtMoney(fSum) : ""}${folder?.notes ? " • " + folder.notes : ""}`;
  $("#folder-receipts-count").textContent = String(fRecs.length);
  $("#items-section-title").textContent = `📦 ${isUnfiled ? "Bez folderu" : (folder?.name || "Rzeczy")} (${fItems.length})`;
  $("#active-folder-more-wrap")?.classList.toggle("hidden", isUnfiled || !canWrite());
}

function openFolderModal(folderId = null) {
  const f = folderId ? getFolderById(folderId) : null;
  state.folderPhotoData = null;
  state.folderPhotoCleared = false;

  $("#folder-id").value = f?.id || "";
  $("#folder-name").value = f?.name || "";
  $("#folder-icon").value = f?.icon || "📁";
  $("#folder-notes").value = f?.notes || "";
  $("#folder-modal-title").textContent = f ? "✏️ Edytuj kafelek" : "Nowy kafelek / folder";
  $("#btn-delete-folder").classList.toggle("hidden", !f);

  const pal = getActiveThemeObj().palette;
  state.folderColor = f?.color || pal[state.folders.length % pal.length];
  renderColorSwatches("folder-color-swatches", pal, state.folderColor, (c) => {
    state.folderColor = c;
  }, false);

  if (f?.image_url) {
    $("#folder-preview-img").src = f.image_url;
    $("#folder-preview-wrap").classList.remove("hidden");
    $("#btn-folder-clear-photo").classList.remove("hidden");
  } else {
    $("#folder-preview-wrap").classList.add("hidden");
    $("#btn-folder-clear-photo").classList.add("hidden");
  }
  openModal("modal-folder");
}

async function handleSaveFolder(e) {
  e.preventDefault();
  if (!state.currentProjectId) {
    showToast("Najpierw utwórz lub wybierz projekt.");
    return;
  }
  const id = $("#folder-id").value;
  const payload = {
    project_id: state.currentProjectId,
    name: $("#folder-name").value.trim(),
    icon: $("#folder-icon").value.trim() || "📁",
    color: state.folderColor || getActiveThemeObj().palette[0],
    notes: $("#folder-notes").value.trim() || null
  };
  if (!payload.name) return;

  if (state.folderPhotoData) {
    payload.image_url = await uploadImageAsset(state.folderPhotoData, "folders");
  } else if (state.folderPhotoCleared) {
    payload.image_url = null;
  }

  let res;
  if (id) {
    res = await sb.from("folders").update(payload).eq("id", id);
  } else {
    payload.sort_order = state.folders.length;
    res = await sb.from("folders").insert(payload);
  }
  if (res.error) {
    showToast("Błąd zapisu kafelka: " + res.error.message);
    return;
  }
  closeModal("modal-folder");
  showToast(id ? "Zapisano kafelek." : "Dodano kafelek.");
  await loadProjectData();
}

async function handleDeleteFolder() {
  const id = $("#folder-id").value;
  if (!id) return;
  const f = getFolderById(id);
  if (!confirm(`Usunąć kafelek „${f?.name || ""}”? Rzeczy ze środka trafią do „Bez folderu”.`)) return;

  await sb.from("items").update({ folder_id: null }).eq("folder_id", id);
  await sb.from("receipts").update({ folder_id: null }).eq("folder_id", id);
  const { error } = await sb.from("folders").delete().eq("id", id);
  if (error) {
    showToast("Błąd usuwania: " + error.message);
    return;
  }
  if (state.activeFolderId === id) state.activeFolderId = null;
  closeModal("modal-folder");
  showToast("Kafelek usunięty.");
  await loadProjectData();
}

async function moveFolderOrder(folderId, dir) {
  const idx = state.folders.findIndex((f) => f.id === folderId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= state.folders.length) return;
  const arr = [...state.folders];
  [arr[idx], arr[next]] = [arr[next], arr[idx]];
  state.folders = arr;
  renderFoldersGrid();
  await Promise.all(arr.map((f, i) => sb.from("folders").update({ sort_order: i }).eq("id", f.id)));
}

// ===== LISTA RZECZY W KAFELKU =====
function getVisibleFolderItems(applyFilters = true) {
  let list = state.items.filter((it) => {
    if (state.activeFolderId === UNFILED_FOLDER_ID) return !it.folder_id;
    return it.folder_id === state.activeFolderId;
  });

  if (!applyFilters) return list;

  if (state.statusFilter === "urgent") {
    list = list.filter((it) => it.status !== "zwrocone" && it.status !== "zostaje" && daysUntil(it.return_deadline) !== null && daysUntil(it.return_deadline) <= 5);
  } else if (state.statusFilter !== "all") {
    list = list.filter((it) => it.status === state.statusFilter);
  }

  const q = state.searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((it) => {
      const hay = [
        it.name, it.color, it.size, it.category, it.ean,
        Array.isArray(it.tags) ? it.tags.join(" ") : it.tags,
        it.notes, it.ai_description
      ].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }
  return list;
}

function deadlineBadgeHTML(item) {
  if (!item.return_deadline || item.status === "zwrocone" || item.status === "zostaje") return "";
  const d = daysUntil(item.return_deadline);
  if (d === null) return "";
  if (d < 0) return `<span class="badge dl-danger">Po terminie ${Math.abs(d)}d</span>`;
  if (d <= 5) return `<span class="badge dl-soon">🔥 Zostało ${d}d</span>`;
  return `<span class="badge dl-ok">Zwrot za ${d}d</span>`;
}

function renderItemsList() {
  const listEl = $("#items-list");
  if (!listEl || !state.activeFolderId) return;

  const list = getVisibleFolderItems(true);
  $("#item-reorder-banner").classList.toggle("hidden", !state.itemReorderMode);
  $("#btn-reset-filter").classList.toggle("hidden", state.statusFilter === "all" && !state.searchQuery);

  const filterBtn = $("#btn-filter-menu");
  if (filterBtn) {
    filterBtn.classList.toggle("has-filter", state.statusFilter !== "all");
    filterBtn.classList.toggle("is-urgent", state.statusFilter === "urgent");
  }

  if (!list.length) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">📦</div>
        <div style="font-weight:800">Brak rzeczy w tym widoku</div>
        <div style="font-size:12.5px;opacity:0.82">Dodaj serię zdjęć, zeskanuj fakturę albo zmień filtr.</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = list.map((it) => {
    const checked = state.selectedIds.has(it.id);
    const lineVal = (Number(it.price) || 0) * (Number(it.quantity) || 1);
    const metaParts = [
      it.category || "",
      it.size ? `Rozm. ${it.size}` : "",
      it.color || "",
      Number(it.quantity) > 1 ? `×${it.quantity}` : ""
    ].filter(Boolean);

    return `
      <div class="card item-card ${checked ? "selected-item" : ""}" data-item-id="${it.id}">
        ${state.selectMode ? `<input type="checkbox" class="item-check" data-check-item="${it.id}" ${checked ? "checked" : ""} />` : ""}
        <div class="item-thumb" data-open-item="${it.id}">
          ${it.image_url ? `<img src="${esc(it.image_url)}" alt="" loading="lazy" />` : `<span>👕</span>`}
        </div>
        <div class="item-body" data-open-item="${it.id}">
          <div class="item-top">
            <div class="item-name">${esc(it.name)}</div>
            ${canSeeFinance() ? `<div class="item-price">${fmtMoney(lineVal)}</div>` : ""}
          </div>
          ${metaParts.length ? `<div class="item-meta">${esc(metaParts.join(" • "))}</div>` : ""}
          <div class="item-badges">
            <span class="badge st-${esc(it.status || "kupione")}">${esc(statusLabel(it.status))}</span>
            ${deadlineBadgeHTML(it)}
            ${it.receipt_id ? `<span class="badge dl-ok">🧾 Faktura</span>` : ""}
          </div>
        </div>
        ${state.itemReorderMode ? `
          <div class="item-reorder-col">
            <button type="button" class="item-reorder-btn" data-move-item="${it.id}" data-dir="-1">↑</button>
            <button type="button" class="item-reorder-btn" data-move-item="${it.id}" data-dir="1">↓</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

async function moveItemOrder(itemId, dir) {
  const list = getVisibleFolderItems(false);
  const idx = list.findIndex((i) => i.id === itemId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= list.length) return;
  [list[idx], list[next]] = [list[next], list[idx]];
  await Promise.all(list.map((it, i) => sb.from("items").update({ sort_order: i }).eq("id", it.id)));
  await loadProjectData();
}

// ===== SZCZEGÓŁY RZECZY + FORMULARZ DODAWANIA / EDYCJI =====
function openItemDetail(itemId) {
  const it = state.items.find((x) => x.id === itemId);
  if (!it) return;
  state.detailItemId = it.id;

  $("#detail-title").textContent = it.name || "Szczegóły rzeczy";
  if (it.image_url) {
    $("#detail-photo-img").src = it.image_url;
    $("#detail-photo-box").classList.remove("hidden");
  } else {
    $("#detail-photo-box").classList.add("hidden");
  }

  $$("#detail-status-chips .status-chip").forEach((ch) => {
    ch.classList.toggle("selected", ch.getAttribute("data-st") === it.status);
  });

  const folder = getFolderById(it.folder_id);
  const rec = state.receipts.find((r) => r.id === it.receipt_id);
  const kvs = [
    ["Kafelek", folder ? `${folder.icon || "📁"} ${folder.name}` : "Bez folderu"],
    ["Status", statusLabel(it.status)],
    ...(canSeeFinance() ? [["Cena / Wartość", `${fmtMoney(it.price)} × ${it.quantity || 1} = ${fmtMoney((Number(it.price) || 0) * (Number(it.quantity) || 1))}`]] : []),
    ["Kategoria", it.category || "—"],
    ["Rozmiar / Kolor", [it.size, it.color].filter(Boolean).join(" / ") || "—"],
    ["Termin zwrotu", it.return_deadline || "—"],
    ["Kod EAN", it.ean || "—"],
    ["Faktura / Sklep", rec ? `${rec.store_name || ""}${rec.document_number ? " (" + rec.document_number + ")" : ""}` : "—"]
  ];

  $("#detail-kv-grid").innerHTML = kvs.map(([k, v]) => `
    <div class="detail-kv"><div class="detail-kv-l">${esc(k)}</div><div class="detail-kv-v">${esc(v)}</div></div>
  `).join("");

  const tags = Array.isArray(it.tags) ? it.tags : (it.tags ? String(it.tags).split(",") : []);
  $("#detail-tags-wrap").innerHTML = tags.filter(Boolean).map((tg) => `<span class="badge dl-ok" style="margin:2px">#${esc(String(tg).trim())}</span>`).join("");

  const noteText = [it.notes, it.ai_description].filter(Boolean).join("\n");
  if (noteText) {
    $("#detail-notes-box").textContent = noteText;
    $("#detail-notes-box").classList.remove("hidden");
  } else {
    $("#detail-notes-box").classList.add("hidden");
  }

  const recBtn = $("#btn-detail-receipt");
  if (rec?.image_url) {
    recBtn.classList.remove("hidden");
    recBtn.onclick = () => openImageViewer(rec.image_url, `Faktura: ${rec.store_name || ""}`);
  } else {
    recBtn.classList.add("hidden");
  }

  openModal("modal-detail");
}

function populateFolderSelect(selectEl, selectedId = "") {
  if (!selectEl) return;
  selectEl.innerHTML =
    `<option value="">📥 Bez folderu</option>` +
    state.folders.map((f) => `<option value="${f.id}">${esc((f.icon || "📁") + " " + f.name)}</option>`).join("");
  selectEl.value = selectedId && selectedId !== UNFILED_FOLDER_ID ? selectedId : "";
}

function populateReceiptSelect(selectEl, selectedId = "") {
  if (!selectEl) return;
  selectEl.innerHTML =
    `<option value="">— Brak przypisanej faktury —</option>` +
    state.receipts.map((r) => `<option value="${r.id}">${esc(r.store_name || "Dokument")} (${esc(r.purchase_date || "")}${canSeeFinance() && r.total_amount ? " • " + fmtMoney(r.total_amount) : ""})</option>`).join("");
  selectEl.value = selectedId || "";
}

function openItemModal(itemId = null, prefill = {}) {
  const it = itemId ? state.items.find((x) => x.id === itemId) : null;
  state.itemPhotoData = null;

  $("#item-id").value = it?.id || "";
  $("#item-modal-title").textContent = it ? "✏️ Edytuj przedmiot" : "Dodaj przedmiot";
  $("#btn-delete-item").classList.toggle("hidden", !it);

  $("#item-name").value = it?.name || prefill.name || "";
  $("#item-price").value = it?.price ?? prefill.price ?? 0;
  $("#item-qty").value = it?.quantity ?? 1;
  $("#item-size").value = it?.size || "";
  $("#item-category").value = it?.category || "odzież";
  $("#item-color").value = it?.color || "";
  $("#item-ean").value = it?.ean || prefill.ean || "";
  const projDays = getCurrentProject()?.default_return_days || 30;
  $("#item-deadline").value = it?.return_deadline || addDaysISO(todayISO(), projDays);
  $("#item-tags").value = Array.isArray(it?.tags) ? it.tags.join(", ") : (it?.tags || "");
  $("#item-notes").value = it?.notes || it?.ai_description || "";

  const st = it?.status || "kupione";
  $("#item-status").value = st;
  $$("#item-status-chips .status-chip").forEach((c) => c.classList.toggle("selected", c.getAttribute("data-st") === st));

  populateFolderSelect($("#item-folder-select"), it ? it.folder_id : state.activeFolderId);
  populateReceiptSelect($("#item-receipt-select"), it?.receipt_id || "");

  const rec = state.receipts.find((r) => r.id === (it?.receipt_id || ""));
  $("#item-linked-receipt-box").classList.toggle("hidden", !rec?.image_url);

  if (it?.image_url) {
    $("#item-preview-img").src = it.image_url;
    $("#item-preview-wrap").classList.remove("hidden");
  } else {
    $("#item-preview-wrap").classList.add("hidden");
  }

  openModal("modal-item");
}

async function handleSaveItem(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const id = $("#item-id").value;
  const tagsRaw = $("#item-tags").value.split(",").map((s) => s.trim()).filter(Boolean);

  const payload = {
    project_id: state.currentProjectId,
    folder_id: $("#item-folder-select").value || null,
    receipt_id: $("#item-receipt-select").value || null,
    name: $("#item-name").value.trim(),
    status: $("#item-status").value || "kupione",
    price: Number($("#item-price").value) || 0,
    quantity: Math.max(1, Number($("#item-qty").value) || 1),
    size: $("#item-size").value.trim() || null,
    category: $("#item-category").value || "odzież",
    color: $("#item-color").value.trim() || null,
    ean: $("#item-ean").value.trim() || null,
    return_deadline: $("#item-deadline").value || null,
    tags: tagsRaw,
    notes: $("#item-notes").value.trim() || null
  };
  if (!payload.name) return;

  if (state.itemPhotoData) {
    payload.image_url = await uploadImageAsset(state.itemPhotoData, "items");
  }

  const res = id
    ? await sb.from("items").update(payload).eq("id", id)
    : await sb.from("items").insert({ ...payload, sort_order: state.items.length });

  if (res.error) {
    showToast("Błąd zapisu rzeczy: " + res.error.message);
    return;
  }
  closeModal("modal-item");
  showToast(id ? "Zapisano zmiany." : "Dodano przedmiot.");
  await loadProjectData();
}

async function deleteItemById(id) {
  if (!id || !confirm("Usunąć ten przedmiot?")) return;
  const { error } = await sb.from("items").delete().eq("id", id);
  if (error) {
    showToast("Błąd usuwania: " + error.message);
    return;
  }
  closeModal("modal-item");
  closeModal("modal-detail");
  showToast("Usunięto przedmiot.");
  await loadProjectData();
}

// ===== BULK ACTIONS =====
function updateBulkBar() {
  const bar = $("#bulk-bar");
  if (!bar) return;
  bar.classList.toggle("open", state.selectMode);
  $("#bulk-count-label").textContent = `${window.t("bulk_selected", "Zaznaczono:")} ${state.selectedIds.size}`;
}

function openFolderPickerModal(title, onPick) {
  $("#bulk-modal-title").textContent = title;
  const body = $("#bulk-modal-body");
  body.innerHTML = [
    `<button type="button" class="btn-secondary" style="width:100%;margin-bottom:7px;justify-content:flex-start" data-pick-f="">📥 Bez folderu</button>`,
    ...state.folders.map((f) => `<button type="button" class="btn-secondary" style="width:100%;margin-bottom:7px;justify-content:flex-start" data-pick-f="${f.id}">${esc((f.icon || "📁") + " " + f.name)}</button>`)
  ].join("");
  body.querySelectorAll("[data-pick-f]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      closeModal("modal-bulk-action");
      await onPick(btn.getAttribute("data-pick-f") || null);
    });
  });
  openModal("modal-bulk-action");
}

function openStatusPickerModal(onPick) {
  $("#bulk-modal-title").textContent = "Zmień status zaznaczonych";
  const body = $("#bulk-modal-body");
  const sts = ["kupione", "na_planie", "do_zwrotu", "zwrocone", "zostaje"];
  body.innerHTML = sts.map((st) => `
    <button type="button" class="btn-secondary" style="width:100%;margin-bottom:7px" data-pick-st="${st}">${esc(statusLabel(st))}</button>
  `).join("");
  body.querySelectorAll("[data-pick-st]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      closeModal("modal-bulk-action");
      await onPick(btn.getAttribute("data-pick-st"));
    });
  });
  openModal("modal-bulk-action");
}

async function copyItemsToFolder(ids, targetFolderId) {
  const srcItems = state.items.filter((i) => ids.includes(i.id));
  if (!srcItems.length) return;
  const rows = srcItems.map((it) => ({
    project_id: state.currentProjectId,
    folder_id: targetFolderId,
    receipt_id: it.receipt_id,
    name: it.name,
    status: it.status,
    price: it.price,
    quantity: it.quantity,
    size: it.size,
    category: it.category,
    color: it.color,
    ean: it.ean,
    return_deadline: it.return_deadline,
    tags: it.tags,
    notes: it.notes,
    ai_description: it.ai_description,
    image_url: it.image_url
  }));
  const { error } = await sb.from("items").insert(rows);
  if (error) showToast("Błąd kopiowania: " + error.message);
  else {
    showToast(`Skopiowano ${rows.length} szt.`);
    await loadProjectData();
  }
}

// ===== FAKTURY / RACHUNKI (SKAN AI + RĘCZNE POZYCJE) =====
function renderReceiptsList() {
  const listEl = $("#receipts-list");
  if (!listEl) return;

  if (!state.receipts.length) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">🧾</div>
        <div style="font-weight:800;margin-bottom:4px">${esc(window.t("inv_empty_t", "Brak faktur i rachunków"))}</div>
        <div style="font-size:12.5px">${esc(window.t("inv_empty_d", "Dodaj pierwszą fakturę AI albo wpisz ją ręcznie."))}</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = state.receipts.map((r) => {
    const folder = getFolderById(r.folder_id);
    const linkedCount = state.items.filter((i) => i.receipt_id === r.id).length;
    const typeLabel = r.document_type === "faktura" ? "Faktura VAT" : r.document_type === "kaucja" ? "Kaucja" : "Paragon";
    return `
      <div class="card" style="margin-bottom:10px">
        <div style="display:flex;gap:10px;align-items:flex-start">
          ${r.image_url ? `<img src="${esc(r.image_url)}" data-view-rec-img="${esc(r.image_url)}" data-view-rec-title="${esc(r.store_name || "Faktura")}" style="width:62px;height:62px;object-fit:cover;border-radius:12px;cursor:pointer;flex-shrink:0" />` : `<div style="width:52px;height:52px;border-radius:12px;background:rgba(128,128,128,0.14);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">🧾</div>`}
          <div style="flex:1;min-width:0">
            <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
              <strong style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.store_name || "Dokument")}</strong>
              ${canSeeFinance() ? `<strong style="font-size:14.5px;color:var(--accent);white-space:nowrap">${fmtMoney(r.total_amount)}</strong>` : ""}
            </div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">
              ${esc(typeLabel)}${r.document_number ? " • " + esc(r.document_number) : ""} • ${esc(r.purchase_date || "")}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;font-size:11.5px">
              <span class="badge dl-ok">${payMethodLabel(r.payment_method)}</span>
              ${folder ? `<span class="badge dl-ok">${esc((folder.icon || "📁") + " " + folder.name)}</span>` : ""}
              <span class="badge dl-ok">📦 ${linkedCount} poz.</span>
              ${r.return_deadline ? `<span class="badge dl-ok">Zwrot: ${esc(r.return_deadline)}</span>` : ""}
            </div>
            ${r.notes ? `<div style="font-size:12px;opacity:0.82;margin-top:5px">${esc(r.notes)}</div>` : ""}
            <div class="btn-row" style="margin-top:8px;gap:6px">
              ${r.image_url ? `<button type="button" class="btn-secondary btn-sm" data-view-rec-img="${esc(r.image_url)}" data-view-rec-title="${esc(r.store_name || "Faktura")}">👁️ Podgląd</button>` : ""}
              ${canWrite() ? `<button type="button" class="btn-secondary btn-sm" data-edit-rec="${r.id}">✏️ Edytuj / Dopisz</button>` : ""}
              ${canWrite() ? `<button type="button" class="btn-danger btn-sm" data-del-rec="${r.id}">🗑️</button>` : ""}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderScanRows() {
  const container = $("#scan-items-container");
  if (!container) return;
  if (!state.receiptScanRows.length) {
    container.innerHTML = `<div style="font-size:12px;color:var(--text-secondary);padding:6px 0">Brak pozycji — kliknij <b>+ Dopisz pozycję</b>, żeby dodać ręcznie pozycje do faktury.</div>`;
    return;
  }
  container.innerHTML = state.receiptScanRows.map((row, idx) => `
    <div class="scan-item-row" data-scan-idx="${idx}">
      <div style="display:flex;gap:6px;margin-bottom:6px">
        <input class="form-input scan-r-name" data-idx="${idx}" value="${esc(row.name || "")}" placeholder="Nazwa pozycji *" style="flex:1;height:36px;font-size:13px" />
        <button type="button" class="btn-danger btn-sm" data-rem-scan="${idx}">✕</button>
      </div>
      <div class="grid-3" style="gap:6px">
        <input class="form-input scan-r-price finance-only" data-idx="${idx}" type="number" step="0.01" value="${row.price ?? 0}" placeholder="Cena" style="height:34px;font-size:12.5px" />
        <input class="form-input scan-r-qty" data-idx="${idx}" type="number" min="1" value="${row.quantity ?? 1}" placeholder="Ilość" style="height:34px;font-size:12.5px" />
        <input class="form-input scan-r-size" data-idx="${idx}" value="${esc(row.size || "")}" placeholder="Rozm./Uwaga" style="height:34px;font-size:12.5px" />
      </div>
    </div>
  `).join("");
}

function recalcReceiptTotalFromRows() {
  if (!state.receiptScanRows.length) return;
  const sum = state.receiptScanRows.reduce((s, r) => s + (Number(r.price) || 0) * (Number(r.quantity) || 1), 0);
  if (sum > 0) $("#rec-total").value = sum.toFixed(2);
}

function openReceiptModal({ mode = "manual", receipt = null, aiData = null, photo = null } = {}) {
  state.receiptPhotoData = photo || null;
  const projDays = getCurrentProject()?.default_return_days || 30;

  $("#receipt-review-loader").classList.add("hidden");
  $("#form-receipt-save").classList.remove("hidden");
  $("#rec-edit-id").value = receipt?.id || "";
  $("#receipt-modal-title").textContent = receipt
    ? "✏️ Edytuj fakturę / dopisz pozycje"
    : mode === "ai"
      ? "🧾 Skan faktury (AI)"
      : "✍️ Dodaj fakturę ręcznie";

  const existingPhoto = photo?.dataUrl || receipt?.image_url || "";
  if (existingPhoto) {
    $("#rec-preview-img").src = existingPhoto;
    $("#rec-preview-wrap").classList.remove("hidden");
  } else {
    $("#rec-preview-wrap").classList.add("hidden");
  }
  $("#rec-manual-photo-row").classList.remove("hidden");

  $("#rec-store").value = aiData?.store_name || receipt?.store_name || (state.activeFolderId && state.activeFolderId !== UNFILED_FOLDER_ID ? (getFolderById(state.activeFolderId)?.name || "") : "");
  $("#rec-type").value = aiData?.document_type || receipt?.document_type || "faktura";
  $("#rec-payment-method").value = aiData?.payment_method || receipt?.payment_method || "gotowka";
  const pDate = aiData?.purchase_date || receipt?.purchase_date || todayISO();
  $("#rec-date").value = pDate;
  const sugDays = aiData?.suggested_return_days || projDays;
  $("#rec-deadline").value = receipt?.return_deadline || addDaysISO(pDate, sugDays);
  $("#rec-total").value = aiData?.total_amount ?? receipt?.total_amount ?? "";
  $("#rec-number").value = aiData?.document_number || receipt?.document_number || "";
  $("#rec-notes").value = receipt?.notes || "";

  populateFolderSelect($("#rec-folder-select"), receipt ? receipt.folder_id : state.activeFolderId);
  $("#rec-edit-sync-items-wrap").classList.toggle("hidden", !receipt);

  state.receiptScanRows = Array.isArray(aiData?.items)
    ? aiData.items.map((x) => ({
        name: x.name || "",
        price: Number(x.price) || 0,
        quantity: Number(x.quantity) || 1,
        size: x.size || "",
        category: x.category || "odzież",
        color: x.color || "",
        ean: x.ean || ""
      }))
    : [];

  $("#rec-items-heading").textContent = receipt
    ? "Dopisz nowe pozycje ręcznie do tej faktury"
    : "Pozycje na fakturze (możesz dopisywać ręcznie)";
  renderScanRows();
  openModal("modal-receipt-review");
}

async function startAIScanReceipt(file) {
  if (!file) return;
  openModal("modal-receipt-review");
  $("#receipt-review-loader").classList.remove("hidden");
  $("#form-receipt-save").classList.add("hidden");
  $("#receipt-loader-msg").textContent = "Kompresuję zdjęcie i wysyłam do AI…";

  try {
    const comp = await compressImageFile(file, 1500, 0.82);
    const projDays = getCurrentProject()?.default_return_days || 30;
    const aiData = await callAI("scan_receipt", {
      imageBase64: comp.base64,
      defaultReturnDays: projDays
    });
    openReceiptModal({ mode: "ai", aiData, photo: comp });
  } catch (err) {
    closeModal("modal-receipt-review");
    showToast("Błąd skanowania AI: " + err.message, 4000);
  }
}

async function handleSaveReceipt(e) {
  e.preventDefault();
  if (!state.currentProjectId) return;
  const editId = $("#rec-edit-id").value;
  const folderId = $("#rec-folder-select").value || null;

  const payload = {
    project_id: state.currentProjectId,
    folder_id: folderId,
    store_name: $("#rec-store").value.trim(),
    document_type: $("#rec-type").value || "faktura",
    payment_method: $("#rec-payment-method").value || "gotowka",
    purchase_date: $("#rec-date").value || todayISO(),
    return_deadline: $("#rec-deadline").value || null,
    total_amount: Number($("#rec-total").value) || 0,
    document_number: $("#rec-number").value.trim() || null,
    notes: $("#rec-notes").value.trim() || null
  };
  if (!payload.store_name) return;

  if (state.receiptPhotoData) {
    payload.image_url = await uploadImageAsset(state.receiptPhotoData, "receipts");
  }

  let recId = editId;
  if (editId) {
    const { error } = await sb.from("receipts").update(payload).eq("id", editId);
    if (error) {
      showToast("Błąd zapisu faktury: " + error.message);
      return;
    }
    if ($("#rec-edit-sync-items").checked) {
      await sb.from("items").update({ folder_id: folderId }).eq("receipt_id", editId);
    }
  } else {
    const { data, error } = await sb.from("receipts").insert(payload).select().single();
    if (error) {
      showToast("Błąd dodawania faktury: " + error.message);
      return;
    }
    recId = data.id;
  }

  const validRows = state.receiptScanRows.filter((r) => (r.name || "").trim());
  if (validRows.length && recId) {
    const itemRows = validRows.map((r, i) => ({
      project_id: state.currentProjectId,
      folder_id: folderId,
      receipt_id: recId,
      name: r.name.trim(),
      price: Number(r.price) || 0,
      quantity: Math.max(1, Number(r.quantity) || 1),
      size: r.size || null,
      category: r.category || "odzież",
      color: r.color || null,
      ean: r.ean || null,
      status: "kupione",
      return_deadline: payload.return_deadline,
      sort_order: state.items.length + i
    }));
    await sb.from("items").insert(itemRows);
  }

  closeModal("modal-receipt-review");
  showToast(editId ? "Faktura zaktualizowana." : `Zapisano fakturę${validRows.length ? ` (+${validRows.length} poz.)` : ""}.`);
  await loadProjectData();
}

async function deleteReceiptById(id) {
  if (!confirm("Usunąć tę fakturę? Powiązane rzeczy zostaną w kafelku bez przypisanej faktury.")) return;
  await sb.from("items").update({ receipt_id: null }).eq("receipt_id", id);
  const { error } = await sb.from("receipts").delete().eq("id", id);
  if (error) showToast("Błąd usuwania: " + error.message);
  else {
    showToast("Faktura usunięta.");
    await loadProjectData();
  }
}

function openFolderReceiptsModal() {
  if (!state.activeFolderId) return;
  const f = state.activeFolderId === UNFILED_FOLDER_ID ? null : getFolderById(state.activeFolderId);
  $("#folder-receipts-title").textContent = `🧾 Faktury: ${f ? f.name : "Bez folderu"}`;
  const recs = getFolderReceipts(state.activeFolderId);
  const list = $("#folder-receipts-list");

  if (!recs.length) {
    list.innerHTML = `<div class="empty-state" style="padding:18px">Brak podpiętych faktur w tym kafelku.</div>`;
  } else {
    list.innerHTML = recs.map((r) => `
      <div class="card" style="padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="min-width:0">
          <div style="font-weight:800">${esc(r.store_name || "Faktura")} ${canSeeFinance() ? "• " + fmtMoney(r.total_amount) : ""}</div>
          <div style="font-size:11.5px;color:var(--text-secondary)">${esc(r.purchase_date || "")} • ${payMethodLabel(r.payment_method)} ${r.document_number ? "• " + esc(r.document_number) : ""}</div>
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0">
          ${r.image_url ? `<button type="button" class="icon-btn" data-view-rec-img="${esc(r.image_url)}" data-view-rec-title="${esc(r.store_name || "Faktura")}">👁️</button>` : ""}
          ${canWrite() ? `<button type="button" class="icon-btn" data-edit-rec="${r.id}">✏️</button>` : ""}
        </div>
      </div>
    `).join("");
  }
  openModal("modal-folder-receipts");
}

// ===== SERIA Z APARATU (BURST CAMERA) + HURTOWY IMPORT (BATCH) =====
async function openBurstCamera() {
  state.burstPhotos = [];
  const f = state.activeFolderId && state.activeFolderId !== UNFILED_FOLDER_ID ? getFolderById(state.activeFolderId) : null;
  $("#burst-folder-badge").textContent = f ? `${f.icon || "📁"} ${f.name}` : "📁 Bez folderu";
  renderBurstThumbs();
  $("#modal-camera-burst").classList.add("open");
  $("#burst-fallback").classList.add("hidden");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
      audio: false
    });
    state.burstStream = stream;
    $("#burst-video").srcObject = stream;
  } catch {
    $("#burst-fallback").classList.remove("hidden");
  }
}

function closeBurstCamera() {
  if (state.burstStream) {
    state.burstStream.getTracks().forEach((t) => t.stop());
    state.burstStream = null;
  }
  $("#burst-video").srcObject = null;
  $("#modal-camera-burst").classList.remove("open");
}

function renderBurstThumbs() {
  const n = state.burstPhotos.length;
  $("#burst-count-badge").textContent = `📸 ${n} szt.`;
  const doneBtn = $("#btn-burst-done");
  doneBtn.disabled = n === 0;
  doneBtn.textContent = `Gotowe (${n}) →`;

  const wrap = $("#burst-thumbs");
  if (!n) {
    wrap.innerHTML = `<span style="font-size:12px;color:rgba(255,255,255,0.55)">Klikaj spust — możesz zrobić 10–20 zdjęć pod rząd…</span>`;
    return;
  }
  wrap.innerHTML = state.burstPhotos.map((p, i) => `
    <div class="burst-thumb-wrap">
      <img src="${p.dataUrl}" alt="" />
      <button type="button" class="burst-thumb-del" data-del-burst="${i}">×</button>
    </div>
  `).join("");
  wrap.scrollLeft = wrap.scrollWidth;
}

function snapBurstPhoto() {
  const video = $("#burst-video");
  if (!video || !video.videoWidth) {
    $("#input-burst-fallback").click();
    return;
  }
  const flash = $("#burst-flash");
  flash.classList.add("flash");
  setTimeout(() => flash.classList.remove("flash"), 140);

  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
  const base64 = dataUrl.split(",")[1];
  canvas.toBlob((blob) => {
    state.burstPhotos.push({ dataUrl, base64, blob });
    renderBurstThumbs();
  }, "image/jpeg", 0.78);
}

function openBatchModal(initialPhotos = []) {
  if (initialPhotos.length) {
    const startIdx = state.batchItems.length;
    initialPhotos.forEach((p, idx) => {
      state.batchItems.push({
        photo: p,
        name: `Rzecz #${startIdx + idx + 1}`,
        category: $("#batch-category")?.value || "odzież",
        color: "",
        size: "",
        tags: [],
        notes: ""
      });
    });
  }
  populateFolderSelect($("#batch-folder-select"), state.activeFolderId);
  const projDays = getCurrentProject()?.default_return_days || 30;
  if (!$("#batch-deadline").value) $("#batch-deadline").value = addDaysISO(todayISO(), projDays);
  renderBatchList();
  openModal("modal-batch");
}

function renderBatchList() {
  $("#batch-count-title").textContent = `Wybrane zdjęcia (${state.batchItems.length})`;
  const list = $("#batch-list");
  if (!state.batchItems.length) {
    list.innerHTML = `<div class="empty-state" style="padding:14px">Dodaj zdjęcia aparatem lub z galerii.</div>`;
    return;
  }
  list.innerHTML = state.batchItems.map((b, i) => `
    <div class="batch-photo-row">
      <div class="batch-photo-top" style="margin-bottom:0">
        <img class="batch-thumb" src="${b.photo.dataUrl}" alt="" />
        <div style="flex:1;min-width:0">
          <input class="form-input batch-item-name" data-bidx="${i}" value="${esc(b.name)}" style="height:34px;font-size:13px;margin-bottom:5px" />
          <input class="form-input batch-item-note" data-bidx="${i}" value="${esc(b.notes || "")}" placeholder="Uwagi / kolor / rozmiar" style="height:30px;font-size:11.5px" />
        </div>
        <button type="button" class="btn-danger btn-sm" data-del-batch="${i}">✕</button>
      </div>
    </div>
  `).join("");
}

async function runBatchAIDescribe() {
  if (!state.batchItems.length) return;
  const wrap = $("#batch-progress-wrap");
  const txt = $("#batch-progress-text");
  const fill = $("#batch-progress-fill");
  wrap.classList.remove("hidden");

  const fId = $("#batch-folder-select").value;
  const folderName = getFolderById(fId)?.name || "";
  const hint = $("#batch-prefix").value.trim() || $("#batch-common-note").value.trim();

  for (let i = 0; i < state.batchItems.length; i++) {
    txt.textContent = `AI opisuje ${i + 1} / ${state.batchItems.length}…`;
    fill.style.width = `${Math.round(((i + 1) / state.batchItems.length) * 100)}%`;
    try {
      const data = await callAI("tag_item", {
        imageBase64: state.batchItems[i].photo.base64,
        folderName,
        batchHint: hint
      });
      if (data?.name) state.batchItems[i].name = data.name;
      if (data?.category) state.batchItems[i].category = data.category;
      if (data?.color) state.batchItems[i].color = data.color;
      if (data?.size) state.batchItems[i].size = data.size;
      if (Array.isArray(data?.tags)) state.batchItems[i].tags = data.tags;
      if (data?.ai_description) state.batchItems[i].notes = data.ai_description;
      renderBatchList();
    } catch (err) {
      showToast("Błąd AI: " + err.message);
      break;
    }
  }
  wrap.classList.add("hidden");
  showToast("Gotowe! Sprawdź opisy i zapisz.");
}

async function saveAllBatchItems() {
  if (!state.currentProjectId || !state.batchItems.length) return;
  const btn = $("#btn-batch-save-all");
  btn.disabled = true;
  const wrap = $("#batch-progress-wrap");
  const txt = $("#batch-progress-text");
  const fill = $("#batch-progress-fill");
  wrap.classList.remove("hidden");

  try {
    const folder_id = $("#batch-folder-select").value || null;
    const status = $("#batch-status").value || "kupione";
    const defCat = $("#batch-category").value || "odzież";
    const price = Number($("#batch-price").value) || 0;
    const return_deadline = $("#batch-deadline").value || null;

    const rows = [];
    for (let i = 0; i < state.batchItems.length; i++) {
      txt.textContent = `Zapisuję zdjęcie ${i + 1} / ${state.batchItems.length}…`;
      fill.style.width = `${Math.round(((i + 1) / state.batchItems.length) * 100)}%`;
      const b = state.batchItems[i];
      const image_url = await uploadImageAsset(b.photo, "items");
      rows.push({
        project_id: state.currentProjectId,
        folder_id,
        name: (b.name || `Rzecz #${i + 1}`).trim(),
        status,
        category: b.category || defCat,
        price,
        quantity: 1,
        color: b.color || null,
        size: b.size || null,
        tags: b.tags || [],
        notes: b.notes || null,
        return_deadline,
        image_url,
        sort_order: state.items.length + i
      });
    }
    const { error } = await sb.from("items").insert(rows);
    if (error) throw error;

    state.batchItems = [];
    closeModal("modal-batch");
    showToast(`Zapisano ${rows.length} rzeczy!`);
    await loadProjectData();
  } catch (err) {
    showToast("Błąd zapisu serii: " + err.message);
  } finally {
    wrap.classList.add("hidden");
    btn.disabled = false;
  }
}

// ===== AI VISUAL FINDER & SKANER EAN =====
async function runVisualFind(file) {
  if (!file) return;
  const resBox = $("#find-results");
  resBox.innerHTML = `<div class="loader-box"><div class="spinner"></div>AI porównuje zdjęcie z bazą projektu…</div>`;
  try {
    const comp = await compressImageFile(file, 1024, 0.78);
    const candidates = state.items.map((i) => ({
      id: i.id,
      name: i.name,
      category: i.category,
      color: i.color,
      size: i.size,
      tags: i.tags,
      notes: i.notes || i.ai_description
    }));
    const data = await callAI("find_item", { imageBase64: comp.base64, candidates });
    const matches = Array.isArray(data?.matches) ? data.matches : [];
    let html = data?.detected_summary
      ? `<div class="card" style="font-size:13px;margin-bottom:10px"><b>AI rozpoznało:</b> ${esc(data.detected_summary)}</div>`
      : "";

    if (!matches.length) {
      html += `<div class="empty-state">Nie znaleziono pasującej pozycji w tym projekcie.</div>`;
    } else {
      html += matches.map((m) => {
        const it = state.items.find((x) => x.id === m.item_id);
        if (!it) return "";
        const f = getFolderById(it.folder_id);
        return `
          <div class="match-card item-card" data-open-item="${it.id}">
            <div class="item-thumb">${it.image_url ? `<img src="${esc(it.image_url)}" alt="" />` : "👕"}</div>
            <div class="item-body">
              <div class="item-top">
                <div class="item-name">${esc(it.name)}</div>
                <span class="confidence-pill">${Number(m.confidence) || 0}%</span>
              </div>
              <div class="item-meta" style="white-space:normal">${esc(m.reason || "")}</div>
              <div class="item-badges">
                <span class="badge dl-ok">${f ? esc((f.icon || "📁") + " " + f.name) : "Bez folderu"}</span>
                ${it.receipt_id ? `<span class="badge st-kupione">🧾 Faktura</span>` : ""}
              </div>
            </div>
          </div>
        `;
      }).join("");
    }
    resBox.innerHTML = html;
  } catch (err) {
    resBox.innerHTML = `<div class="empty-state">Błąd AI: ${esc(err.message)}</div>`;
  }
}

function startEanScanner(onCode) {
  state.eanCallback = onCode;
  openModal("modal-ean");
  if (typeof window.Html5Qrcode === "undefined") {
    showToast("Biblioteka skanera EAN nie została załadowana.");
    return;
  }
  const scanner = new window.Html5Qrcode("ean-reader");
  state.eanScanner = scanner;
  scanner.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: { width: 250, height: 140 } },
    (decodedText) => {
      stopEanScanner();
      if (state.eanCallback) state.eanCallback(decodedText);
    },
    () => {}
  ).catch((err) => {
    showToast("Brak dostępu do aparatu EAN: " + err);
    stopEanScanner();
  });
}

function stopEanScanner() {
  if (state.eanScanner) {
    state.eanScanner.stop().catch(() => {}).finally(() => {
      try { state.eanScanner.clear(); } catch {}
      state.eanScanner = null;
    });
  }
  closeModal("modal-ean");
}

function lookupByEan(code) {
  const found = state.items.filter((i) => (i.ean || "").trim() === code.trim());
  if (found.length === 1) {
    openItemDetail(found[0].id);
    showToast(`Znaleziono kod EAN: ${code}`);
  } else if (found.length > 1) {
    switchView("find");
    $("#find-results").innerHTML = found.map((it) => `
      <div class="card item-card" data-open-item="${it.id}">
        <div class="item-thumb">${it.image_url ? `<img src="${esc(it.image_url)}" alt="" />` : "🏷️"}</div>
        <div class="item-body">
          <div class="item-name">${esc(it.name)}</div>
          <div class="item-meta">EAN: ${esc(it.ean)}</div>
        </div>
      </div>
    `).join("");
  } else if (canWrite() && confirm(`Nie ma kodu ${code} w projekcie. Dodać nową rzecz z tym kodem EAN?`)) {
    openItemModal(null, { ean: code });
  } else {
    showToast(`Nie znaleziono kodu EAN: ${code}`);
  }
}

// ===== EKSPORT EXCEL (CSV) Z WYBOREM KOLUMN + ZIP + JSON =====
function openCsvExportModal() {
  const grid = $("#csv-cols-grid");
  grid.innerHTML = CSV_COLUMNS.map((c) => `
    <label class="csv-col-opt">
      <input type="checkbox" class="csv-col-chk" value="${c.key}" ${c.basic ? "checked" : ""} />
      <span>${esc(c.label)}</span>
    </label>
  `).join("");
  openModal("modal-csv-export");
}

function csvCell(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

function buildCustomCsvString(selectedKeys, incAdvances = true, incCalendar = true) {
  const proj = getCurrentProject();
  const cols = CSV_COLUMNS.filter((c) => selectedKeys.includes(c.key));
  const folderMap = new Map(state.folders.map((f) => [f.id, f.name]));
  const recMap = new Map(state.receipts.map((r) => [r.id, r]));

  const lines = [];
  lines.push(cols.map((c) => csvCell(c.label)).join(";"));

  for (const it of state.items) {
    const rec = recMap.get(it.receipt_id);
    const valMap = {
      project: proj?.name || "",
      folder: folderMap.get(it.folder_id) || "Bez folderu",
      name: it.name || "",
      status: statusLabel(it.status),
      quantity: it.quantity || 1,
      price: (Number(it.price) || 0).toFixed(2).replace(".", ","),
      line_total: ((Number(it.price) || 0) * (Number(it.quantity) || 1)).toFixed(2).replace(".", ","),
      doc_type: rec?.document_type || "",
      doc_number: rec?.document_number || "",
      payment_method: rec?.payment_method || "",
      purchase_date: rec?.purchase_date || "",
      return_deadline: it.return_deadline || rec?.return_deadline || "",
      category: it.category || "",
      size: it.size || "",
      color: it.color || "",
      ean: it.ean || "",
      tags: Array.isArray(it.tags) ? it.tags.join(", ") : (it.tags || ""),
      notes: [it.notes, it.ai_description].filter(Boolean).join(" | "),
      image_url: it.image_url || "",
      receipt_url: rec?.image_url || ""
    };
    lines.push(cols.map((c) => csvCell(valMap[c.key])).join(";"));
  }

  if (incAdvances && canSeeFinance()) {
    const f = computeProjectFinances();
    lines.push("");
    lines.push(csvCell("=== CENTRUM ROZLICZEŃ PROJEKTU ==="));
    lines.push([csvCell("Budżet bazowy"), csvCell(f.baseBudget.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Suma zaliczek"), csvCell(f.advancesSum.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Faktury / Zakupy"), csvCell(f.purchaseSpend.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Inne koszty pozafakturowe"), csvCell(f.extraExpensesSum.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Kaucje zamrożone"), csvCell(f.activeDepositsSum.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Kaucje zwrócone"), csvCell(f.returnedDepositsSum.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Zwroty kasy do produkcji"), csvCell(f.refundsToProdSum.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Dniówki (kalendarz)"), csvCell(f.calendarTotal.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell("Wydatki razem"), csvCell(f.totalOut.toFixed(2).replace(".", ","))].join(";"));
    lines.push([csvCell(f.balance >= 0 ? "Saldo do wydania / oddania" : "Dopłata"), csvCell(Math.abs(f.balance).toFixed(2).replace(".", ","))].join(";"));

    if (state.advances.length) {
      lines.push([csvCell("Data"), csvCell("Typ"), csvCell("Kategoria"), csvCell("Kwota"), csvCell("Forma"), csvCell("Osoba / Firma"), csvCell("Status kaucji"), csvCell("Opis")].join(";"));
      for (const a of state.advances) {
        const m = ENTRY_TYPE_META[a.entry_type || "advance"] || ENTRY_TYPE_META.advance;
        lines.push([
          csvCell(a.advance_date),
          csvCell(m.label),
          csvCell(a.category || ""),
          csvCell(Number(a.amount || 0).toFixed(2).replace(".", ",")),
          csvCell(a.payment_method || ""),
          csvCell(a.person_name || ""),
          csvCell(a.entry_type === "deposit" ? (a.is_returned ? "Zwrócona" : "Zamrożona") : ""),
          csvCell(a.description || "")
        ].join(";"));
      }
    }
  }

  if (incCalendar && state.workLogs.length) {
    const wMap = new Map(state.calWorkers.map((w) => [w.id, w.name]));
    lines.push("");
    lines.push(csvCell("=== ROZLICZENIE KALENDARZA PRACY ==="));
    lines.push([csvCell("Data"), csvCell("Pracownik"), csvCell("Dniówka"), csvCell("Godziny"), csvCell("Podgodziny"), csvCell("Nadgodziny"), csvCell("Kwota (zł)"), csvCell("Notatka")].join(";"));
    for (const l of state.workLogs) {
      lines.push([
        csvCell(l.work_date),
        csvCell(wMap.get(l.worker_id) || "Pracownik"),
        csvCell(l.day_fraction),
        csvCell(l.hours),
        csvCell(l.subhours),
        csvCell(l.overtime_hours),
        csvCell(Number(l.total_amount || 0).toFixed(2).replace(".", ",")),
        csvCell(l.notes || "")
      ].join(";"));
    }
  }

  return "\uFEFF" + lines.join("\r\n");
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function runCustomCsvExport() {
  const keys = $$(".csv-col-chk:checked").map((c) => c.value);
  if (!keys.length) {
    showToast("Zaznacz przynajmniej jedną kolumnę.");
    return;
  }
  const csv = buildCustomCsvString(keys, $("#csv-inc-advances").checked, $("#csv-inc-calendar").checked);
  const projName = (getCurrentProject()?.name || "projekt").replace(/[^a-z0-9_-]+/gi, "_");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `ZWROTY_${projName}_${todayISO()}.csv`);
  closeModal("modal-csv-export");
  showToast("Pobrano plik Excel (CSV)!");
}

async function runZipExport() {
  if (typeof window.JSZip === "undefined") {
    showToast("Biblioteka ZIP jeszcze się ładuje — spróbuj za sekundę.");
    return;
  }
  const proj = getCurrentProject();
  if (!proj) return;
  const wrap = $("#zip-progress-wrap");
  const txt = $("#zip-progress-text");
  const fill = $("#zip-progress-fill");
  wrap.classList.remove("hidden");

  try {
    const zip = new window.JSZip();
    zip.file("rozliczenie_excel.csv", buildCustomCsvString(CSV_COLUMNS.map((c) => c.key), true, true));
    zip.file("backup.json", JSON.stringify({
      project: proj,
      folders: state.folders,
      items: state.items,
      receipts: state.receipts,
      advances: state.advances,
      calWorkers: state.calWorkers,
      workLogs: state.workLogs
    }, null, 2));

    const assets = [
      ...state.items.filter((i) => i.image_url).map((i, idx) => ({ url: i.image_url, path: `zdjecia_rzeczy/${idx + 1}_${(i.name || "rzecz").replace(/[^a-z0-9_-]+/gi, "_").slice(0, 32)}.jpg` })),
      ...state.receipts.filter((r) => r.image_url).map((r, idx) => ({ url: r.image_url, path: `faktury/${idx + 1}_${(r.store_name || "faktura").replace(/[^a-z0-9_-]+/gi, "_").slice(0, 32)}.jpg` }))
    ];

    for (let i = 0; i < assets.length; i++) {
      txt.textContent = `Pakuję zdjęcie ${i + 1} / ${assets.length}…`;
      fill.style.width = `${Math.round(((i + 1) / Math.max(1, assets.length)) * 100)}%`;
      try {
        const res = await fetch(assets[i].url);
        zip.file(assets[i].path, await res.blob());
      } catch {}
    }

    txt.textContent = "Generuję archiwum ZIP…";
    const out = await zip.generateAsync({ type: "blob" });
    downloadBlob(out, `ZWROTY_${proj.name.replace(/[^a-z0-9_-]+/gi, "_")}_${todayISO()}.zip`);
    showToast("Pobrano pełną paczkę ZIP!");
  } catch (err) {
    showToast("Błąd ZIP: " + err.message);
  } finally {
    wrap.classList.add("hidden");
  }
}

function exportProjectJson() {
  const proj = getCurrentProject();
  if (!proj) return;
  const payload = {
    version: 2,
    exported_at: new Date().toISOString(),
    project: proj,
    folders: state.folders,
    items: state.items,
    receipts: state.receipts,
    advances: state.advances,
    calWorkers: state.calWorkers,
    workLogs: state.workLogs
  };
  downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), `ZWROTY_${proj.name.replace(/[^a-z0-9_-]+/gi, "_")}_${todayISO()}.json`);
  showToast("Zapisano kopię JSON.");
}

async function importSharedPayload(payload, intoCurrent = false) {
  let targetProjectId = intoCurrent ? state.currentProjectId : null;
  if (!targetProjectId) {
    const p = payload.project || {};
    const { data, error } = await sb.from("projects").insert({
      name: (p.name || "Zaimportowany projekt") + " (import)",
      client: p.client || null,
      department: p.department || "kostiumy",
      default_return_days: p.default_return_days || 30,
      budget: p.budget || null,
      color: p.color || null,
      image_url: p.image_url || null
    }).select().single();
    if (error) throw error;
    targetProjectId = data.id;
  }

  const folderIdMap = new Map();
  for (const f of payload.folders || []) {
    const { data } = await sb.from("folders").insert({
      project_id: targetProjectId,
      name: f.name || "Folder",
      icon: f.icon || "📁",
      color: f.color || null,
      image_url: f.image_url || null,
      notes: f.notes || null
    }).select().single();
    if (data && f.id) folderIdMap.set(f.id, data.id);
  }

  const recIdMap = new Map();
  for (const r of payload.receipts || []) {
    const { data } = await sb.from("receipts").insert({
      project_id: targetProjectId,
      folder_id: folderIdMap.get(r.folder_id) || null,
      store_name: r.store_name || "Dokument",
      document_type: r.document_type || "faktura",
      document_number: r.document_number || null,
      payment_method: r.payment_method || "gotowka",
      purchase_date: r.purchase_date || todayISO(),
      return_deadline: r.return_deadline || null,
      total_amount: Number(r.total_amount) || 0,
      image_url: r.image_url || null,
      notes: r.notes || null
    }).select().single();
    if (data && r.id) recIdMap.set(r.id, data.id);
  }

  if (Array.isArray(payload.items) && payload.items.length) {
    const rows = payload.items.map((it) => ({
      project_id: targetProjectId,
      folder_id: folderIdMap.get(it.folder_id) || null,
      receipt_id: recIdMap.get(it.receipt_id) || null,
      name: it.name || "Przedmiot",
      status: it.status || "kupione",
      price: Number(it.price) || 0,
      quantity: Number(it.quantity) || 1,
      size: it.size || null,
      category: it.category || "odzież",
      color: it.color || null,
      ean: it.ean || null,
      return_deadline: it.return_deadline || null,
      tags: it.tags || [],
      notes: it.notes || null,
      image_url: it.image_url || null
    }));
    await sb.from("items").insert(rows);
  }

  await loadProjects(targetProjectId);
}

// ===== UDOSTĘPNIANIE QR / LINK =====
function renderQR(containerEl, text) {
  if (!containerEl) return;
  containerEl.innerHTML = "";
  if (typeof window.qrcode === "undefined") {
    containerEl.textContent = text;
    return;
  }
  try {
    const qr = window.qrcode(0, "L");
    qr.addData(text);
    qr.make();
    containerEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 4 });
  } catch {
    containerEl.innerHTML = `<div style="font-size:12px;padding:12px">Link jest zbyt długi na kod QR — użyj przycisku <b>Kopiuj link</b>.</div>`;
  }
}

function openShareModal(title, payloadObj) {
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payloadObj))));
  const url = `${location.origin}${location.pathname}#share=${encoded}`;
  state.currentShareUrl = url;
  $("#share-modal-title").textContent = title;
  renderQR($("#qr-container"), url.length <= 2400 ? url : location.origin);
  openModal("modal-share");
}

function checkSharedHash() {
  if (!location.hash.startsWith("#share=")) return;
  try {
    const payload = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(7)))));
    state.pendingShareData = payload;
    $("#receive-share-summary").innerHTML = `
      <b>Pakiet:</b> ${esc(payload.project?.name || "Udostępnione rzeczy")}<br/>
      Foldery: <b>${(payload.folders || []).length}</b> • Rzeczy: <b>${(payload.items || []).length}</b> • Faktury: <b>${(payload.receipts || []).length}</b>
    `;
    openModal("modal-receive-share");
    history.replaceState(null, "", location.pathname);
  } catch {}
}

// ===== STATYSTYKI ADMINA =====
async function openAdminStatsModal() {
  if (!state.isAdmin) return;
  openModal("modal-admin-stats");
  await loadAdminStats();
}

async function loadAdminStats() {
  const body = $("#admin-stats-body");
  body.innerHTML = `<div class="loader-box"><div class="spinner"></div>Ładowanie statystyk…</div>`;
  const { data, error } = await sb.rpc("get_admin_stats");
  if (error) {
    body.innerHTML = `<div class="empty-state">Błąd: ${esc(error.message)}</div>`;
    return;
  }

  const tot = data?.totals || {};
  const users = data?.users || [];
  const recentAi = data?.recent_ai || [];

  let html = `
    <div class="admin-kpi-grid">
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.users || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_users", "Konta"))}</div></div>
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.projects || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_projects", "Projekty"))}</div></div>
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.items || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_items", "Rzeczy"))}</div></div>
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.receipts || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_invoices", "Faktury"))}</div></div>
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.ai_scans_total || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_ai_total", "Skany AI"))}</div></div>
      <div class="admin-kpi"><div class="admin-kpi-v">${tot.ai_scans_30d || 0}</div><div class="admin-kpi-l">${esc(window.t("admin_ai_30d", "AI 30 dni"))}</div></div>
    </div>
    <div class="form-label" style="margin-bottom:6px">Zarejestrowani użytkownicy (${users.length})</div>
  `;

  html += users.map((u) => `
    <div class="admin-user-card">
      <div style="display:flex;justify-content:space-between;gap:6px">
        <strong>${esc(u.name || "—")}</strong>
        <span class="badge dl-ok">✨ AI: ${u.ai_scans || 0}</span>
      </div>
      <div style="font-size:11.5px;color:var(--text-secondary)">${esc(u.email || "")}</div>
      <div style="font-size:11px;opacity:0.78;margin-top:3px">
        Projekty własne: ${u.projects_owned || 0} • W ekipie: ${u.projects_member || 0} • Ost. logowanie: ${u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString("pl-PL") : "—"}
      </div>
    </div>
  `).join("");

  if (recentAi.length) {
    html += `<div class="form-label" style="margin:12px 0 6px">Ostatnie skany AI</div>`;
    html += recentAi.slice(0, 10).map((a) => `
      <div style="font-size:11.5px;padding:5px 0;border-bottom:1px solid rgba(128,128,128,0.16);display:flex;justify-content:space-between;gap:6px">
        <span><b>${esc(a.user_email || "—")}</b> • ${esc(a.action)}</span>
        <span style="opacity:0.7">${new Date(a.created_at).toLocaleString("pl-PL")}</span>
      </div>
    `).join("");
  }

  body.innerHTML = html;
}

// ===== EKRAN POWITALNY PWA =====
function openAppQrModal() {
  const url = `${location.origin}${location.pathname}`;
  $("#app-qr-url-label").textContent = url;
  renderQR($("#app-qr-container"), url);
  $("#chk-install-dont-show").checked = localStorage.getItem(INSTALL_HIDE_KEY) === "1";
  $("#btn-pwa-install").classList.toggle("hidden", !state.deferredInstallPrompt);
  setInstallTab(/android/i.test(navigator.userAgent) ? "android" : "ios");
  openModal("modal-app-qr");
}

function setInstallTab(os) {
  $$(".install-tab").forEach((b) => b.classList.toggle("active", b.getAttribute("data-install-os") === os));
  $("#install-steps-ios").classList.toggle("hidden", os !== "ios");
  $("#install-steps-android").classList.toggle("hidden", os !== "android");
}

function maybeShowWelcomeInstall() {
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (isStandalone || localStorage.getItem(INSTALL_HIDE_KEY) === "1") return;
  setTimeout(() => openAppQrModal(), 500);
}

// ===== NAWIGACJA I TŁUMACZENIE ETYKIETY MOTYWÓW =====
function switchView(viewName) {
  state.activeView = viewName;
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-view") === viewName));
  if (viewName === "receipts") renderReceiptsList();
}

function updateMenuThemesLabel() {
  const el = $("#menu-themes-label");
  if (!el) return;
  const lang = window.I18N ? window.I18N.getLang() : "pl";
  const labels = {
    pl: "Motywy i wygląd",
    uk: "Теми та вигляд",
    en: "Themes & Appearance",
    de: "Designs & Aussehen"
  };
  el.textContent = labels[lang] || labels.pl;
}

// ===== PODPIĘCIE WSZYSTKICH ZDARZEŃ =====
function bindEvents() {
  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest("[data-lang-btn]");
    if (langBtn && window.I18N) {
      window.I18N.setLang(langBtn.getAttribute("data-lang-btn"));
      return;
    }

    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) {
      closeModal(closeBtn.getAttribute("data-close"));
      return;
    }
    if (e.target.classList.contains("modal-backdrop")) {
      e.target.classList.remove("open");
      return;
    }

    // Dropdown menu (z pełnym podbiciem .has-open-menu dla iOS i Androida)
    const trigger = e.target.closest(".menu-trigger");
    if (trigger) {
      e.stopPropagation();
      const targetId = trigger.getAttribute("data-menu");
      const menu = document.getElementById(targetId);
      const wasOpen = menu?.classList.contains("open");
      closeAllMenus();
      if (menu && !wasOpen) {
        openMenuElement(menu, trigger);
      }
      return;
    }
    if (!e.target.closest(".dropdown-menu")) closeAllMenus();

    // Motywy
    const themeBtn = e.target.closest("[data-pick-theme]");
    if (themeBtn) {
      state.settings.theme = themeBtn.getAttribute("data-pick-theme");
      state.settings.customColors = null;
      saveSettings();
      applyTheme();
      return;
    }

    // Kafelki
    const mvFolder = e.target.closest("[data-move-folder]");
    if (mvFolder) {
      e.stopPropagation();
      moveFolderOrder(mvFolder.getAttribute("data-move-folder"), Number(mvFolder.getAttribute("data-dir")));
      return;
    }
    const openF = e.target.closest("[data-open-folder]");
    if (openF && !state.folderReorderMode) {
      openFolder(openF.getAttribute("data-open-folder"));
      return;
    }

    // Rzeczy
    const mvItem = e.target.closest("[data-move-item]");
    if (mvItem) {
      e.stopPropagation();
      moveItemOrder(mvItem.getAttribute("data-move-item"), Number(mvItem.getAttribute("data-dir")));
      return;
    }
    const chkItem = e.target.closest("[data-check-item]");
    if (chkItem) {
      const id = chkItem.getAttribute("data-check-item");
      if (chkItem.checked) state.selectedIds.add(id);
      else state.selectedIds.delete(id);
      updateBulkBar();
      return;
    }
    const openIt = e.target.closest("[data-open-item]");
    if (openIt) {
      const id = openIt.getAttribute("data-open-item");
      if (state.selectMode) {
        if (state.selectedIds.has(id)) state.selectedIds.delete(id);
        else state.selectedIds.add(id);
        updateBulkBar();
        renderItemsList();
      } else {
        openItemDetail(id);
      }
      return;
    }

    // Centrum rozliczeń: zakładki, edycja, zwrot kaucji, podgląd, usuwanie
    const advFilterBtn = e.target.closest("[data-adv-filter]");
    if (advFilterBtn) {
      state.advFilter = advFilterBtn.getAttribute("data-adv-filter") || "all";
      renderFinancePanel();
      return;
    }
    const editAdv = e.target.closest("[data-edit-adv]");
    if (editAdv) {
      openAdvanceModal(editAdv.getAttribute("data-edit-adv"));
      return;
    }
    const toggleRet = e.target.closest("[data-toggle-ret]");
    if (toggleRet) {
      toggleDepositReturned(toggleRet.getAttribute("data-toggle-ret"));
      return;
    }
    const viewAdv = e.target.closest("[data-view-adv-img]");
    if (viewAdv) {
      openImageViewer(viewAdv.getAttribute("data-view-adv-img"), "Potwierdzenie operacji");
      return;
    }
    const delAdv = e.target.closest("[data-del-adv]");
    if (delAdv) {
      deleteAdvance(delAdv.getAttribute("data-del-adv"));
      return;
    }

    // Faktury
    const viewRec = e.target.closest("[data-view-rec-img]");
    if (viewRec) {
      openImageViewer(viewRec.getAttribute("data-view-rec-img"), viewRec.getAttribute("data-view-rec-title") || "Faktura");
      return;
    }
    const editRec = e.target.closest("[data-edit-rec]");
    if (editRec) {
      const r = state.receipts.find((x) => x.id === editRec.getAttribute("data-edit-rec"));
      if (r) {
        closeModal("modal-folder-receipts");
        openReceiptModal({ mode: "manual", receipt: r });
      }
      return;
    }
    const delRec = e.target.closest("[data-del-rec]");
    if (delRec) {
      deleteReceiptById(delRec.getAttribute("data-del-rec"));
      return;
    }

    const remScan = e.target.closest("[data-rem-scan]");
    if (remScan) {
      state.receiptScanRows.splice(Number(remScan.getAttribute("data-rem-scan")), 1);
      renderScanRows();
      recalcReceiptTotalFromRows();
      return;
    }

    // Ekipa projektu
    const delMem = e.target.closest("[data-del-member]");
    if (delMem) {
      if (confirm("Usunąć tę osobę z projektu?")) {
        sb.from("project_members").delete().eq("id", delMem.getAttribute("data-del-member")).then(() => loadMembersList());
      }
      return;
    }

    // Kalendarz
    const calDay = e.target.closest("[data-cal-date]");
    if (calDay) {
      const iso = calDay.getAttribute("data-cal-date");
      if (state.calSelectedDates.has(iso)) state.calSelectedDates.delete(iso);
      else state.calSelectedDates.add(iso);
      renderCalendar();
      return;
    }
    const editW = e.target.closest("[data-edit-worker]");
    if (editW && canWrite()) {
      openCalWorkerModal(editW.getAttribute("data-edit-worker"));
      return;
    }
    const editL = e.target.closest("[data-edit-log]");
    if (editL && canWrite()) {
      openCalLogModal(editL.getAttribute("data-edit-log"));
      return;
    }
    if (e.target.closest("#btn-cal-add-log-day")) {
      openCalLogModal(null);
      return;
    }

    // Burst & Batch
    const delBurst = e.target.closest("[data-del-burst]");
    if (delBurst) {
      state.burstPhotos.splice(Number(delBurst.getAttribute("data-del-burst")), 1);
      renderBurstThumbs();
      return;
    }
    const delBatch = e.target.closest("[data-del-batch]");
    if (delBatch) {
      state.batchItems.splice(Number(delBatch.getAttribute("data-del-batch")), 1);
      renderBatchList();
      return;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.classList.contains("scan-r-name")) {
      state.receiptScanRows[Number(e.target.dataset.idx)].name = e.target.value;
    } else if (e.target.classList.contains("scan-r-price")) {
      state.receiptScanRows[Number(e.target.dataset.idx)].price = Number(e.target.value) || 0;
      recalcReceiptTotalFromRows();
    } else if (e.target.classList.contains("scan-r-qty")) {
      state.receiptScanRows[Number(e.target.dataset.idx)].quantity = Math.max(1, Number(e.target.value) || 1);
      recalcReceiptTotalFromRows();
    } else if (e.target.classList.contains("scan-r-size")) {
      state.receiptScanRows[Number(e.target.dataset.idx)].size = e.target.value;
    } else if (e.target.classList.contains("batch-item-name")) {
      state.batchItems[Number(e.target.dataset.bidx)].name = e.target.value;
    } else if (e.target.classList.contains("batch-item-note")) {
      state.batchItems[Number(e.target.dataset.bidx)].notes = e.target.value;
    }
  });

  document.addEventListener("change", async (e) => {
    const roleSel = e.target.closest("[data-member-role-id]");
    if (roleSel) {
      const id = roleSel.getAttribute("data-member-role-id");
      const { error } = await sb.from("project_members").update({ role: roleSel.value }).eq("id", id);
      if (error) showToast("Błąd zmiany uprawnień: " + error.message);
      else showToast("Zaktualizowano uprawnienia.");
    }
  });

  window.addEventListener("fb:langchange", () => {
    updateMenuThemesLabel();
    updatePinMenuUI();
    renderAllProjectViews();
    setAuthMode(state.authMode);
  });

  // Auth
  $$("[data-auth-mode]").forEach((b) => b.addEventListener("click", () => setAuthMode(b.getAttribute("data-auth-mode"))));
  $("#form-auth").addEventListener("submit", handleAuthSubmit);
  $("#btn-logout").addEventListener("click", async () => {
    closeAllMenus();
    await sb.auth.signOut();
  });

  // Górne menu i nawigacja
  $$(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.getAttribute("data-view"))));
  $("#btn-toggle-calendar").addEventListener("click", () => toggleCalendarPanel());
  $("#btn-cal-close").addEventListener("click", () => toggleCalendarPanel(false));
  $("#btn-open-settings").addEventListener("click", () => openModal("modal-settings"));
  $("#btn-open-export").addEventListener("click", () => openModal("modal-export"));
  $("#btn-open-app-qr").addEventListener("click", () => openAppQrModal());
  $("#btn-open-admin-stats").addEventListener("click", () => openAdminStatsModal());
  $("#btn-refresh-admin-stats").addEventListener("click", () => loadAdminStats());
  $("#btn-pin-status").addEventListener("click", () => {
    $("#pin-input").value = getSavedPin();
    openModal("modal-pin");
  });

  // Projekt + Centrum rozliczeń
  $("#project-select").addEventListener("change", (e) => switchProject(e.target.value));
  $("#btn-new-project").addEventListener("click", () => openProjectModal(false));
  $("#btn-edit-project").addEventListener("click", () => openProjectModal(true));
  $("#btn-project-members").addEventListener("click", () => openMembersModal());
  $("#form-member").addEventListener("submit", handleAddMember);
  $("#form-project").addEventListener("submit", handleSaveProject);
  $("#btn-delete-project").addEventListener("click", handleDeleteProject);
  $("#btn-proj-pick-photo").addEventListener("click", () => $("#input-project-photo").click());
  $("#btn-proj-clear-photo").addEventListener("click", () => {
    state.projectPhotoData = null;
    state.projectPhotoCleared = true;
    $("#proj-preview-wrap").classList.add("hidden");
    $("#btn-proj-clear-photo").classList.add("hidden");
  });
  $("#input-project-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.projectPhotoData = await compressImageFile(file, 1280, 0.78);
    state.projectPhotoCleared = false;
    $("#proj-preview-img").src = state.projectPhotoData.dataUrl;
    $("#proj-preview-wrap").classList.remove("hidden");
    $("#btn-proj-clear-photo").classList.remove("hidden");
    e.target.value = "";
  });

  $("#btn-toggle-finance-panel").addEventListener("click", () => {
    const isHidden = $("#project-finance-drawer").classList.contains("hidden");
    setFinanceDrawerOpen(isHidden, true);
  });
  $("#btn-quick-edit-budget").addEventListener("click", quickEditProjectBudget);
  $("#fin-include-calendar").addEventListener("change", (e) => {
    state.includeCalendarInFinance = e.target.checked;
    localStorage.setItem(FINANCE_CAL_KEY, e.target.checked ? "1" : "0");
    renderFinancePanel();
  });
  $("#btn-add-advance").addEventListener("click", () => openAdvanceModal(null, "advance"));
  $("#btn-add-expense").addEventListener("click", () => openAdvanceModal(null, "expense"));
  $("#btn-add-deposit").addEventListener("click", () => openAdvanceModal(null, "deposit"));
  $("#adv-entry-type").addEventListener("change", syncAdvanceTypeFields);
  $("#form-advance").addEventListener("submit", handleSaveAdvance);
  $("#btn-delete-advance").addEventListener("click", () => deleteAdvance($("#adv-id").value));
  $("#btn-adv-pick-photo").addEventListener("click", () => $("#input-advance-photo").click());
  $("#btn-adv-clear-photo").addEventListener("click", () => {
    state.advancePhotoData = null;
    state.advancePhotoCleared = true;
    $("#adv-preview-wrap").classList.add("hidden");
    $("#btn-adv-clear-photo").classList.add("hidden");
  });
  $("#input-advance-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.advancePhotoData = await compressImageFile(file, 1280, 0.78);
    state.advancePhotoCleared = false;
    $("#adv-preview-img").src = state.advancePhotoData.dataUrl;
    $("#adv-preview-wrap").classList.remove("hidden");
    $("#btn-adv-clear-photo").classList.remove("hidden");
    e.target.value = "";
  });
  $("#btn-copy-finance-report").addEventListener("click", copyFinanceReport);
  $("#btn-open-csv-from-fin").addEventListener("click", openCsvExportModal);

  // Eksporty z menu projektu
  $("#btn-proj-export-csv").addEventListener("click", openCsvExportModal);
  $("#btn-proj-export-zip").addEventListener("click", () => { openModal("modal-export"); runZipExport(); });
  $("#btn-proj-export-json").addEventListener("click", () => openModal("modal-export"));
  $("#btn-share-project").addEventListener("click", () => {
    const proj = getCurrentProject();
    if (!proj) return;
    openShareModal(`Udostępnij projekt: ${proj.name}`, {
      project: proj,
      folders: state.folders,
      items: state.items,
      receipts: state.receipts
    });
  });

  // Kalendarz
  $("#btn-cal-prev").addEventListener("click", () => {
    state.calMonth--;
    if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
    renderCalendar();
  });
  $("#btn-cal-next").addEventListener("click", () => {
    state.calMonth++;
    if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
    renderCalendar();
  });
  $("#btn-cal-clear-sel").addEventListener("click", () => {
    state.calSelectedDates.clear();
    renderCalendar();
  });
  $("#btn-cal-add-worker").addEventListener("click", () => openCalWorkerModal(null));
  $("#btn-cl-new-worker").addEventListener("click", () => {
    closeModal("modal-cal-log");
    openCalWorkerModal(null);
  });
  $("#form-cal-worker").addEventListener("submit", handleSaveCalWorker);
  $("#btn-delete-cal-worker").addEventListener("click", handleDeleteCalWorker);
  $("#form-cal-log").addEventListener("submit", handleSaveCalLog);
  $("#btn-delete-cal-log").addEventListener("click", handleDeleteCalLog);
  $("#cl-worker").addEventListener("change", () => {
    const w = state.calWorkers.find((x) => x.id === $("#cl-worker").value);
    if (w && !$("#cl-id").value) {
      $("#cl-day-rate").value = w.default_day_rate ?? 0;
      $("#cl-hours").value = w.default_base_hours ?? 10;
      $("#cl-sub-rate").value = w.default_subhour_rate ?? 0;
      $("#cl-ot-rate").value = w.default_overtime_rate ?? 0;
      updateCalLogTotalPreview();
    }
  });
  ["#cl-day-fraction", "#cl-day-rate", "#cl-subhours", "#cl-sub-rate", "#cl-overtime", "#cl-ot-rate"].forEach((sel) => {
    $(sel)?.addEventListener("input", updateCalLogTotalPreview);
  });

  // Foldery / Kafelki
  $("#grid-slider").addEventListener("input", (e) => {
    state.settings.gridCols = Number(e.target.value);
    saveSettings();
    renderFoldersGrid();
  });
  $("#btn-new-folder").addEventListener("click", () => openFolderModal(null));
  $("#act-new-folder-from-add").addEventListener("click", () => openFolderModal(null));
  $("#form-folder").addEventListener("submit", handleSaveFolder);
  $("#btn-delete-folder").addEventListener("click", handleDeleteFolder);
  $("#btn-folder-pick-photo").addEventListener("click", () => $("#input-folder-photo").click());
  $("#btn-folder-clear-photo").addEventListener("click", () => {
    state.folderPhotoData = null;
    state.folderPhotoCleared = true;
    $("#folder-preview-wrap").classList.add("hidden");
    $("#btn-folder-clear-photo").classList.add("hidden");
  });
  $("#input-folder-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.folderPhotoData = await compressImageFile(file, 1280, 0.78);
    state.folderPhotoCleared = false;
    $("#folder-preview-img").src = state.folderPhotoData.dataUrl;
    $("#folder-preview-wrap").classList.remove("hidden");
    $("#btn-folder-clear-photo").classList.remove("hidden");
    e.target.value = "";
  });

  $("#btn-toggle-folder-reorder").addEventListener("click", () => {
    closeAllMenus();
    state.folderReorderMode = !state.folderReorderMode;
    $("#folder-reorder-banner").classList.toggle("hidden", !state.folderReorderMode);
    renderFoldersGrid();
  });
  $("#btn-done-folder-reorder").addEventListener("click", () => {
    state.folderReorderMode = false;
    $("#folder-reorder-banner").classList.add("hidden");
    renderFoldersGrid();
  });
  $("#btn-pick-edit-folder").addEventListener("click", () => {
    openFolderPickerModal("Wybierz kafelek do edycji", (fid) => { if (fid) openFolderModal(fid); });
  });
  $("#btn-pick-share-folder").addEventListener("click", () => {
    openFolderPickerModal("Wybierz kafelek do udostępnienia", (fid) => {
      const f = getFolderById(fid);
      if (!f) return;
      openShareModal(`Udostępnij kafelek: ${f.name}`, {
        project: { name: f.name },
        folders: [f],
        items: state.items.filter((i) => i.folder_id === f.id),
        receipts: getFolderReceipts(f.id)
      });
    });
  });
  $("#btn-folders-export").addEventListener("click", () => openModal("modal-export"));

  // Wnętrze kafelka
  $("#btn-exit-folder").addEventListener("click", exitFolder);
  $("#btn-folder-edit").addEventListener("click", () => {
    if (state.activeFolderId && state.activeFolderId !== UNFILED_FOLDER_ID) openFolderModal(state.activeFolderId);
  });
  $("#btn-folder-share").addEventListener("click", () => {
    const f = getFolderById(state.activeFolderId);
    if (!f) return;
    openShareModal(`Udostępnij kafelek: ${f.name}`, {
      project: { name: f.name },
      folders: [f],
      items: state.items.filter((i) => i.folder_id === f.id),
      receipts: getFolderReceipts(f.id)
    });
  });
  $("#btn-folder-export").addEventListener("click", () => openModal("modal-export"));
  $("#btn-folder-receipts").addEventListener("click", openFolderReceiptsModal);
  $("#btn-folder-burst-camera").addEventListener("click", () => { closeAllMenus(); openBurstCamera(); });
  $("#btn-folder-batch-photos").addEventListener("click", () => { closeAllMenus(); $("#input-batch-photos").click(); });
  $("#btn-folder-add-item").addEventListener("click", () => { closeAllMenus(); openItemModal(null); });
  $("#btn-folder-scan-receipt").addEventListener("click", () => {
    closeAllMenus();
    ensurePinThen(() => $("#input-receipt-photo").click());
  });

  // Szukanie i filtry
  $("#search-input").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderItemsList();
  });
  $("#btn-quick-ean-search").addEventListener("click", () => startEanScanner(lookupByEan));
  $$("#status-filters [data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.statusFilter = btn.getAttribute("data-filter");
      $$("#status-filters [data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      const key = btn.getAttribute("data-i18n-key");
      $("#active-filter-label").textContent = key ? window.t(key, btn.textContent) : btn.textContent;
      closeAllMenus();
      renderItemsList();
    });
  });
  $("#btn-reset-filter").addEventListener("click", () => {
    state.statusFilter = "all";
    state.searchQuery = "";
    $("#search-input").value = "";
    $("#active-filter-label").textContent = window.t("filter_all", "Wszystkie");
    $$("#status-filters [data-filter]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
    renderItemsList();
  });

  // Bulk bar i menu listy rzeczy
  $("#btn-toggle-select").addEventListener("click", () => {
    closeAllMenus();
    state.selectMode = !state.selectMode;
    if (!state.selectMode) state.selectedIds.clear();
    updateBulkBar();
    renderItemsList();
  });
  $("#btn-select-all-items").addEventListener("click", () => {
    closeAllMenus();
    state.selectMode = true;
    getVisibleFolderItems(true).forEach((i) => state.selectedIds.add(i.id));
    updateBulkBar();
    renderItemsList();
  });
  $("#btn-bulk-select-all").addEventListener("click", () => {
    const vis = getVisibleFolderItems(true);
    if (state.selectedIds.size === vis.length) state.selectedIds.clear();
    else vis.forEach((i) => state.selectedIds.add(i.id));
    updateBulkBar();
    renderItemsList();
  });
  $("#btn-bulk-cancel").addEventListener("click", () => {
    state.selectMode = false;
    state.selectedIds.clear();
    updateBulkBar();
    renderItemsList();
  });
  $("#btn-bulk-move").addEventListener("click", () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length) return;
    openFolderPickerModal(`Przenieś ${ids.length} szt. do kafelka`, async (fid) => {
      await sb.from("items").update({ folder_id: fid }).in("id", ids);
      state.selectMode = false;
      state.selectedIds.clear();
      updateBulkBar();
      showToast("Przeniesiono.");
      await loadProjectData();
    });
  });
  $("#btn-bulk-copy").addEventListener("click", () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length) return;
    openFolderPickerModal(`Skopiuj ${ids.length} szt. do kafelka`, async (fid) => {
      await copyItemsToFolder(ids, fid);
      state.selectMode = false;
      state.selectedIds.clear();
      updateBulkBar();
    });
  });
  $("#btn-bulk-status").addEventListener("click", () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length) return;
    openStatusPickerModal(async (st) => {
      await sb.from("items").update({ status: st }).in("id", ids);
      state.selectMode = false;
      state.selectedIds.clear();
      updateBulkBar();
      showToast("Zmieniono status.");
      await loadProjectData();
    });
  });
  $("#btn-bulk-share").addEventListener("click", () => {
    const ids = Array.from(state.selectedIds);
    const items = state.items.filter((i) => ids.includes(i.id));
    if (!items.length) return;
    openShareModal(`Udostępnij zaznaczone (${items.length} szt.)`, {
      project: { name: `${getCurrentProject()?.name || "Pakiet"} (${items.length})` },
      folders: [],
      items,
      receipts: []
    });
  });
  $("#btn-bulk-delete").addEventListener("click", async () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length || !confirm(`Usunąć zaznaczone rzeczy (${ids.length} szt.)?`)) return;
    await sb.from("items").delete().in("id", ids);
    state.selectMode = false;
    state.selectedIds.clear();
    updateBulkBar();
    showToast("Usunięto zaznaczone.");
    await loadProjectData();
  });
  $("#btn-toggle-item-reorder").addEventListener("click", () => {
    closeAllMenus();
    state.itemReorderMode = !state.itemReorderMode;
    renderItemsList();
  });
  $("#btn-done-item-reorder").addEventListener("click", () => {
    state.itemReorderMode = false;
    renderItemsList();
  });
  $("#btn-quick-burst-camera").addEventListener("click", () => { closeAllMenus(); openBurstCamera(); });
  $("#btn-quick-batch-photos").addEventListener("click", () => { closeAllMenus(); $("#input-batch-photos").click(); });
  $("#btn-items-export").addEventListener("click", () => openModal("modal-export"));

  // Szczegóły rzeczy
  $("#detail-photo-box").addEventListener("click", () => {
    const it = state.items.find((x) => x.id === state.detailItemId);
    if (it?.image_url) openImageViewer(it.image_url, it.name);
  });
  $$("#detail-status-chips .status-chip").forEach((ch) => {
    ch.addEventListener("click", async () => {
      const st = ch.getAttribute("data-st");
      if (!state.detailItemId) return;
      await sb.from("items").update({ status: st }).eq("id", state.detailItemId);
      $$("#detail-status-chips .status-chip").forEach((c) => c.classList.toggle("selected", c === ch));
      showToast("Zmieniono status.");
      await loadProjectData();
    });
  });
  $("#btn-detail-edit").addEventListener("click", () => {
    closeModal("modal-detail");
    openItemModal(state.detailItemId);
  });
  $("#btn-detail-share").addEventListener("click", () => {
    const it = state.items.find((x) => x.id === state.detailItemId);
    if (!it) return;
    openShareModal(`Udostępnij: ${it.name}`, { project: { name: it.name }, folders: [], items: [it], receipts: [] });
  });
  $("#btn-detail-move").addEventListener("click", () => {
    const id = state.detailItemId;
    if (!id) return;
    closeModal("modal-detail");
    openFolderPickerModal("Przenieś do kafelka", async (fid) => {
      await sb.from("items").update({ folder_id: fid }).eq("id", id);
      showToast("Przeniesiono.");
      await loadProjectData();
    });
  });
  $("#btn-detail-copy-folder").addEventListener("click", () => {
    const id = state.detailItemId;
    if (!id) return;
    closeModal("modal-detail");
    openFolderPickerModal("Skopiuj do kafelka", (fid) => copyItemsToFolder([id], fid));
  });
  $("#btn-detail-copy").addEventListener("click", async () => {
    const it = state.items.find((x) => x.id === state.detailItemId);
    if (!it) return;
    const text = `${it.name} | ${statusLabel(it.status)}${it.size ? " | rozm. " + it.size : ""}${canSeeFinance() ? " | " + fmtMoney(it.price) : ""}${it.notes ? " | " + it.notes : ""}`;
    try { await navigator.clipboard.writeText(text); showToast("Skopiowano opis."); } catch {}
  });
  $("#btn-detail-delete").addEventListener("click", () => deleteItemById(state.detailItemId));

  // Formularz jednej rzeczy
  $$("#item-status-chips .status-chip").forEach((c) => {
    c.addEventListener("click", () => {
      $("#item-status").value = c.getAttribute("data-st");
      $$("#item-status-chips .status-chip").forEach((x) => x.classList.toggle("selected", x === c));
    });
  });
  $("#form-item").addEventListener("submit", handleSaveItem);
  $("#btn-delete-item").addEventListener("click", () => deleteItemById($("#item-id").value));
  $("#btn-item-take-photo").addEventListener("click", () => $("#input-item-photo").click());
  $("#input-item-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const comp = await compressImageFile(file, 1280, 0.78);
    state.itemPhotoData = comp;
    $("#item-preview-img").src = comp.dataUrl;
    $("#item-preview-wrap").classList.remove("hidden");
    e.target.value = "";
    if (getSavedPin()) {
      $("#item-ai-loading").classList.remove("hidden");
      try {
        const fName = getFolderById($("#item-folder-select").value)?.name || "";
        const ai = await callAI("tag_item", { imageBase64: comp.base64, folderName: fName });
        if (ai?.name && !$("#item-name").value) $("#item-name").value = ai.name;
        if (ai?.category) $("#item-category").value = ai.category;
        if (ai?.color) $("#item-color").value = ai.color;
        if (ai?.size) $("#item-size").value = ai.size;
        if (ai?.ean) $("#item-ean").value = ai.ean;
        if (Array.isArray(ai?.tags)) $("#item-tags").value = ai.tags.join(", ");
        if (ai?.ai_description && !$("#item-notes").value) $("#item-notes").value = ai.ai_description;
      } catch (err) {
        showToast("Auto-tag AI: " + err.message);
      } finally {
        $("#item-ai-loading").classList.add("hidden");
      }
    }
  });
  $("#btn-item-scan-ean").addEventListener("click", () => {
    startEanScanner((code) => {
      $("#item-ean").value = code;
      showToast("Zeskanowano EAN: " + code);
    });
  });
  $("#btn-view-linked-receipt").addEventListener("click", () => {
    const rec = state.receipts.find((r) => r.id === $("#item-receipt-select").value);
    if (rec?.image_url) openImageViewer(rec.image_url, rec.store_name || "Faktura");
  });

  // Widok DODAJ + Faktury
  $("#act-burst-camera").addEventListener("click", openBurstCamera);
  $("#act-scan-receipt").addEventListener("click", () => ensurePinThen(() => $("#input-receipt-photo").click()));
  $("#act-batch-photos").addEventListener("click", () => $("#input-batch-photos").click());
  $("#act-manual-receipt").addEventListener("click", () => openReceiptModal({ mode: "manual" }));
  $("#act-add-item").addEventListener("click", () => openItemModal(null));
  $("#act-scan-ean-lookup").addEventListener("click", () => startEanScanner(lookupByEan));

  $("#btn-receipts-tab-scan").addEventListener("click", () => ensurePinThen(() => $("#input-receipt-photo").click()));
  $("#btn-receipts-tab-manual").addEventListener("click", () => openReceiptModal({ mode: "manual" }));
  $("#btn-fr-scan-ai").addEventListener("click", () => { closeModal("modal-folder-receipts"); ensurePinThen(() => $("#input-receipt-photo").click()); });
  $("#btn-fr-manual").addEventListener("click", () => { closeModal("modal-folder-receipts"); openReceiptModal({ mode: "manual" }); });
  $("#btn-fr-attach-existing").addEventListener("click", () => {
    closeModal("modal-folder-receipts");
    const fid = state.activeFolderId === UNFILED_FOLDER_ID ? null : state.activeFolderId;
    $("#bulk-modal-title").textContent = "Podepnij istniejącą fakturę";
    const body = $("#bulk-modal-body");
    body.innerHTML = state.receipts.length
      ? state.receipts.map((r) => `<button type="button" class="btn-secondary" style="width:100%;margin-bottom:7px;justify-content:flex-start" data-attach-rec="${r.id}">🧾 ${esc(r.store_name || "Faktura")} (${esc(r.purchase_date || "")})</button>`).join("")
      : `<div class="empty-state">Brak faktur w projekcie.</div>`;
    body.querySelectorAll("[data-attach-rec]").forEach((b) => {
      b.addEventListener("click", async () => {
        await sb.from("receipts").update({ folder_id: fid }).eq("id", b.getAttribute("data-attach-rec"));
        closeModal("modal-bulk-action");
        showToast("Podpięto fakturę do kafelka.");
        await loadProjectData();
      });
    });
    openModal("modal-bulk-action");
  });

  $("#input-receipt-photo").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) startAIScanReceipt(file);
  });
  $("#btn-attach-manual-receipt-photo").addEventListener("click", () => $("#input-manual-receipt-photo").click());
  $("#input-manual-receipt-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.receiptPhotoData = await compressImageFile(file, 1400, 0.8);
    $("#rec-preview-img").src = state.receiptPhotoData.dataUrl;
    $("#rec-preview-wrap").classList.remove("hidden");
    e.target.value = "";
  });
  $("#btn-add-scan-row").addEventListener("click", () => {
    state.receiptScanRows.push({ name: "", price: 0, quantity: 1, size: "", category: "odzież" });
    renderScanRows();
  });
  $("#form-receipt-save").addEventListener("submit", handleSaveReceipt);

  // Aparat seryjny + Batch
  $("#btn-burst-close").addEventListener("click", closeBurstCamera);
  $("#btn-burst-shutter").addEventListener("click", snapBurstPhoto);
  $("#btn-burst-fallback-cam").addEventListener("click", () => $("#input-burst-fallback").click());
  $("#btn-burst-fallback-gal").addEventListener("click", () => { closeBurstCamera(); $("#input-batch-photos").click(); });
  $("#btn-burst-add-gal").addEventListener("click", () => { closeBurstCamera(); $("#input-batch-photos").click(); });
  $("#input-burst-fallback").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.burstPhotos.push(await compressImageFile(file, 1280, 0.78));
    renderBurstThumbs();
    e.target.value = "";
  });
  $("#btn-burst-done").addEventListener("click", () => {
    const photos = [...state.burstPhotos];
    closeBurstCamera();
    openBatchModal(photos);
  });
  $("#input-batch-photos").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    showToast(`Wczytuję ${files.length} zdjęć…`);
    const compressed = [];
    for (const f of files) compressed.push(await compressImageFile(f, 1280, 0.78));
    openBatchModal(compressed);
  });
  $("#btn-batch-open-burst").addEventListener("click", () => { closeModal("modal-batch"); openBurstCamera(); });
  $("#btn-batch-add-more").addEventListener("click", () => $("#input-batch-photos").click());
  $("#btn-batch-apply-text").addEventListener("click", () => {
    const pref = $("#batch-prefix").value.trim() || "Rzecz";
    const note = $("#batch-common-note").value.trim();
    state.batchItems.forEach((b, i) => {
      b.name = `${pref} #${i + 1}`;
      if (note) b.notes = note;
    });
    renderBatchList();
    showToast("Zastosowano opis i numerację.");
  });
  $("#btn-batch-ai-describe").addEventListener("click", () => ensurePinThen(runBatchAIDescribe));
  $("#btn-batch-save-all").addEventListener("click", saveAllBatchItems);

  // Visual finder & EAN
  $("#btn-find-by-photo").addEventListener("click", () => ensurePinThen(() => $("#input-find-photo").click()));
  $("#input-find-photo").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) runVisualFind(file);
  });
  $("#btn-find-by-ean").addEventListener("click", () => startEanScanner(lookupByEan));
  $("#btn-close-ean").addEventListener("click", stopEanScanner);

  // Eksporty i importy
  $("#btn-export-csv").addEventListener("click", () => { closeModal("modal-export"); openCsvExportModal(); });
  $("#btn-csv-select-all").addEventListener("click", () => $$(".csv-col-chk").forEach((c) => { c.checked = true; }));
  $("#btn-csv-select-basic").addEventListener("click", () => {
    const basics = new Set(CSV_COLUMNS.filter((c) => c.basic).map((c) => c.key));
    $$(".csv-col-chk").forEach((c) => { c.checked = basics.has(c.value); });
  });
  $("#btn-run-custom-csv").addEventListener("click", runCustomCsvExport);
  $("#btn-export-zip").addEventListener("click", runZipExport);
  $("#btn-export-json").addEventListener("click", exportProjectJson);
  $("#btn-import-json").addEventListener("click", () => $("#input-import-json").click());
  $("#input-import-json").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await importSharedPayload(JSON.parse(await file.text()), false);
      closeModal("modal-export");
      showToast("Zaimportowano kopię JSON!");
    } catch (err) {
      showToast("Błąd importu JSON: " + err.message);
    }
  });

  // Share & Receive share
  $("#btn-copy-share-link").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(state.currentShareUrl); showToast("Skopiowano link!"); } catch {}
  });
  $("#btn-native-share").addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "ZWROTY — FILMBANDIT.STUDIO", url: state.currentShareUrl }); } catch {}
    } else {
      try { await navigator.clipboard.writeText(state.currentShareUrl); showToast("Skopiowano link!"); } catch {}
    }
  });
  $("#btn-import-share-new-proj").addEventListener("click", async () => {
    if (!state.pendingShareData) return;
    await importSharedPayload(state.pendingShareData, false);
    state.pendingShareData = null;
    closeModal("modal-receive-share");
    showToast("Zaimportowano jako nowy projekt!");
  });
  $("#btn-import-share-current-proj").addEventListener("click", async () => {
    if (!state.pendingShareData) return;
    await importSharedPayload(state.pendingShareData, true);
    state.pendingShareData = null;
    closeModal("modal-receive-share");
    showToast("Dodano do aktualnego projektu!");
  });

  // Ustawienia, kolory i PIN
  $("#btn-apply-palette-all").addEventListener("click", async () => {
    const pal = getActiveThemeObj().palette;
    await Promise.all(state.folders.map((f, i) => sb.from("folders").update({ color: pal[i % pal.length] }).eq("id", f.id)));
    showToast("Zastosowano paletę motywu do kafelków.");
    await loadProjectData();
  });
  const saveCustomCols = () => {
    state.settings.customColors = {
      bg: $("#custom-bg").value,
      accent: $("#custom-accent").value,
      accent2: $("#custom-accent-2").value
    };
    saveSettings();
    applyTheme();
  };
  ["#custom-bg", "#custom-accent", "#custom-accent-2"].forEach((s) => $(s)?.addEventListener("change", saveCustomCols));
  $("#btn-reset-custom-colors").addEventListener("click", () => {
    state.settings.customColors = null;
    saveSettings();
    applyTheme();
    showToast("Przywrócono kolory motywu.");
  });

  $("#btn-save-settings-pin").addEventListener("click", () => {
    const v = $("#settings-pin-input").value.trim();
    if (v) localStorage.setItem(PIN_KEY, v);
    else localStorage.removeItem(PIN_KEY);
    updatePinMenuUI();
    showToast(v ? "PIN zapisany." : "PIN usunięty.");
  });
  $("#form-pin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = $("#pin-input").value.trim();
    if (!pin) return;
    localStorage.setItem(PIN_KEY, pin);
    try {
      await callAI("verify_pin");
      updatePinMenuUI();
      closeModal("modal-pin");
      showToast("AI odblokowane!");
      const fn = state.pendingPinAction;
      state.pendingPinAction = null;
      if (typeof fn === "function") fn();
    } catch (err) {
      showToast(err.message);
    }
  });

  // PWA Instalacja & QR
  $$(".install-tab").forEach((b) => b.addEventListener("click", () => setInstallTab(b.getAttribute("data-install-os"))));
  $("#chk-install-dont-show").addEventListener("change", (e) => {
    localStorage.setItem(INSTALL_HIDE_KEY, e.target.checked ? "1" : "0");
  });
  $("#btn-app-qr-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}`); showToast("Skopiowano link do aplikacji!"); } catch {}
  });
  $("#btn-app-qr-share").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}`;
    if (navigator.share) {
      try { await navigator.share({ title: "ZWROTY — FILMBANDIT.STUDIO", url }); } catch {}
    } else {
      try { await navigator.clipboard.writeText(url); showToast("Skopiowano link!"); } catch {}
    }
  });
  $("#btn-pwa-install").addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    $("#btn-pwa-install").classList.add("hidden");
  });
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    $("#btn-pwa-install")?.classList.remove("hidden");
  });

  // Fullscreen image viewer
  $("#btn-close-viewer").addEventListener("click", () => $("#image-viewer").classList.remove("open"));
  $("#image-viewer").addEventListener("click", (e) => {
    if (e.target.id === "image-viewer") $("#image-viewer").classList.remove("open");
  });
}

// ===== START APLIKACJI =====
async function init() {
  loadSettings();
  applyTheme();
  if (window.I18N) window.I18N.applyI18n();
  updateMenuThemesLabel();
  initFinanceDrawerState();
  updatePinMenuUI();
  bindEvents();
  checkAIStatus();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  const { data: { session } } = await sb.auth.getSession();
  if (session?.user) {
    await onUserAuthenticated(session.user);
  } else {
    onUserSignedOut();
  }

  sb.auth.onAuthStateChange(async (_event, nextSession) => {
    if (nextSession?.user) {
      if (state.user?.id !== nextSession.user.id) {
        await onUserAuthenticated(nextSession.user);
      }
    } else {
      onUserSignedOut();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
