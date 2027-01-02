// =========================================================================
// ZWROTY v2 — FILMBANDIT.STUDIO (Marcin Wojda)
// =========================================================================
const SUPABASE_URL = "https://jmnsdixlspqjkgnctxgm.supabase.co";
const SUPABASE_KEY = "sb_publishable_gZeOOBP4n2Kj_eIbw-gzEA_H2tzaxT9";
const AI_ENDPOINT = "/api/ai";
const SETTINGS_KEY = "fb_zwroty_settings_v2";
const PIN_KEY = "fb_zwroty_pin";
const UNFILED_FOLDER_ID = "__UNFILED__";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let deferredPwaPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
  document.getElementById("btn-pwa-install")?.classList.remove("hidden");
});

const STATUS_LABELS = {
  kupione: "Kupione",
  na_planie: "Na planie",
  do_zwrotu: "Do zwrotu",
  zwrocone: "Zwrócone",
  zostaje: "Zostaje"
};

const THEMES = [
  { id: "apple-light", name: "Apple Glass Jasny", light: true, metaColor: "#eef1f7", dots: ["#007aff", "#5856d6", "#ffffff"], palette: ["linear-gradient(135deg, #007aff, #5856d6)", "linear-gradient(135deg, #34c759, #00a86b)", "linear-gradient(135deg, #ff9500, #ff2d55)", "linear-gradient(135deg, #af52de, #5856d6)", "linear-gradient(135deg, #32ade6, #007aff)", "linear-gradient(135deg, #48484a, #2c2c2e)"] },
  { id: "studio-light", name: "Studio Papier Jasny", light: true, metaColor: "#f7f4ee", dots: ["#ea580c", "#0d9488", "#f7f4ee"], palette: ["linear-gradient(135deg, #ea580c, #c2410c)", "linear-gradient(135deg, #0d9488, #0f766e)", "linear-gradient(135deg, #2563eb, #1d4ed8)", "linear-gradient(135deg, #d97706, #b45309)", "linear-gradient(135deg, #7c3aed, #5b21b6)", "linear-gradient(135deg, #44403c, #1c1917)"] },
  { id: "apple-dark", name: "Apple Glass Ciemny", light: false, metaColor: "#0b0c10", dots: ["#0a84ff", "#5e5ce6", "#1c1c1e"], palette: ["linear-gradient(135deg, #0a84ff, #5e5ce6)", "linear-gradient(135deg, #30d158, #008a4b)", "linear-gradient(135deg, #ff9f0a, #ff375f)", "linear-gradient(135deg, #bf5af2, #5e5ce6)", "linear-gradient(135deg, #64d2ff, #0a84ff)", "linear-gradient(135deg, #3a3a3c, #1c1c1e)"] },
  { id: "gta6", name: "GTA 6 Vice", light: false, metaColor: "#110722", dots: ["#ff2d95", "#ff9233", "#00f0ff"], palette: ["linear-gradient(135deg, #ff2d95, #ff7b54)", "linear-gradient(135deg, #7928ca, #ff0080)", "linear-gradient(135deg, #00c6ff, #0072ff)", "linear-gradient(135deg, #f857a6, #ff5858)", "linear-gradient(135deg, #fc466b, #3f5efb)", "linear-gradient(135deg, #f7971e, #ff2d95)", "linear-gradient(135deg, #00dbde, #fc00ff)", "linear-gradient(135deg, #1f1c2c, #928dab)"] },
  { id: "hud", name: "Plan Filmowy HUD", light: false, metaColor: "#07110d", dots: ["#10b981", "#f59e0b", "#064e3b"], palette: ["linear-gradient(135deg, #059669, #064e3b)", "linear-gradient(135deg, #0f766e, #134e4a)", "linear-gradient(135deg, #d97706, #78350f)", "linear-gradient(135deg, #047857, #022c22)", "linear-gradient(135deg, #15803d, #052e16)", "linear-gradient(135deg, #334155, #0f172a)"] },
  { id: "sincity", name: "Sin City Noir", light: false, metaColor: "#060607", dots: ["#111111", "#e11d48", "#e4e4e7"], palette: ["linear-gradient(135deg, #27272a, #09090b)", "linear-gradient(135deg, #e11d48, #4c0519)", "linear-gradient(135deg, #3f3f46, #18181b)", "linear-gradient(135deg, #52525b, #18181b)", "linear-gradient(135deg, #be123c, #18181b)", "linear-gradient(135deg, #18181b, #000000)"] },
  { id: "horror", name: "Horror VHS", light: false, metaColor: "#090305", dots: ["#e50914", "#59000b", "#1b1114"], palette: ["linear-gradient(135deg, #b91c1c, #450a0a)", "linear-gradient(135deg, #7f1d1d, #18181b)", "linear-gradient(135deg, #991b1b, #000000)", "linear-gradient(135deg, #dc2626, #7c2d12)", "linear-gradient(135deg, #3f3f46, #09090b)", "linear-gradient(135deg, #881337, #1f050b)"] },
  { id: "barbie", name: "Barbie Dream", light: false, metaColor: "#2d0822", dots: ["#ff2da0", "#ff85d4", "#ffd1f2"], palette: ["linear-gradient(135deg, #ff2da0, #ff7eb3)", "linear-gradient(135deg, #ec4899, #a855f7)", "linear-gradient(135deg, #f472b6, #fb7185)", "linear-gradient(135deg, #d946ef, #ff2da0)", "linear-gradient(135deg, #ff6cab, #7366ff)", "linear-gradient(135deg, #ff5195, #ffb199)"] }
];

const state = {
  settings: { theme: "apple-light", cols: 3, customColors: null },
  projects: [],
  activeProjectId: localStorage.getItem("fb_zwroty_project_id") || "",
  folders: [],
  activeFolderId: "",
  receipts: [],
  items: [],
  filter: "all",
  search: "",
  pin: localStorage.getItem(PIN_KEY) || "",
  pendingPinCallback: null,
  // Selection & Reorder modes
  selectMode: false,
  selectedIds: new Set(),
  folderReorderMode: false,
  itemReorderMode: false,
  dragFolderId: null,
  dragItemId: null,
  // Modals state
  currentDetailItemId: null,
  pendingReceiptBlob: null,
  pendingReceiptRawAi: null,
  pendingItemBlob: null,
  pendingItemAiDesc: "",
  pendingFolderBlob: null,
  pendingFolderClearPhoto: false,
  currentFolderColor: THEMES[0].palette[0],
  currentProjectColor: "",
  // Batch photos & Burst camera
  batchItems: [],
  burstPhotos: [],
  burstStream: null,
  burstTargetFolderId: "",
  burstAppendToBatch: false,
  // Sharing
  currentShareUrl: "",
  receivedShareData: null,
  // EAN
  eanMode: null,
  eanScanner: null
};

const $ = (id) => document.getElementById(id);
const sameId = (a, b) => Boolean(a) && Boolean(b) && String(a) === String(b);

// ==================== DROPDOWN MENUS MANAGER ====================
function closeAllMenus() {
  document.querySelectorAll(".dropdown-menu.open").forEach((m) => m.classList.remove("open"));
  document.querySelectorAll('.menu-trigger[aria-expanded="true"]').forEach((t) => t.setAttribute("aria-expanded", "false"));
  document.querySelectorAll(".has-open-menu").forEach((el) => el.classList.remove("has-open-menu"));
}

function toggleMenu(menuId, triggerBtn) {
  const menu = $(menuId);
  if (!menu) return;
  const wasOpen = menu.classList.contains("open");
  closeAllMenus();
  if (!wasOpen) {
    menu.classList.add("open");
    triggerBtn?.setAttribute("aria-expanded", "true");
    const host = triggerBtn?.closest(".top-header, .glass-panel, .dashboard-segment, .folder-active-banner");
    host?.classList.add("has-open-menu");
  }
}

// ==================== UTILS ====================
function showToast(msg, type = "") {
  const el = $("toast");
  el.textContent = msg;
  el.className = "toast show " + type;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 3200);
}

function fmtMoney(val) {
  const num = Number(val || 0);
  return num.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " zł";
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(dateStr, days) {
  const d = dateStr ? new Date(dateStr + "T12:00:00") : new Date();
  d.setDate(d.getDate() + Number(days || 30));
  return d.toISOString().slice(0, 10);
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dateStr + "T00:00:00");
  return Math.round((target - today) / 86400000);
}

function deadlineBadgeHTML(dateStr, status) {
  if (!dateStr || status === "zwrocone" || status === "zostaje") return "";
  const d = daysUntil(dateStr);
  if (d === null) return "";
  if (d < 0) return `<span class="badge dl-danger">PO TERMINIE (${Math.abs(d)}d)</span>`;
  if (d === 0) return `<span class="badge dl-danger">ZWROT DZIŚ!</span>`;
  if (d <= 5) return `<span class="badge dl-danger">⏳ za ${d} dni</span>`;
  if (d <= 10) return `<span class="badge dl-soon">za ${d} dni</span>`;
  return `<span class="badge dl-ok">do ${dateStr.slice(5)} (${d}d)</span>`;
}

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeFile(str) {
  return String(str || "plik").replace(/[^a-z0-9ąćęłńóśźż_-]+/gi, "_").slice(0, 48);
}

function openModal(id) {
  closeAllMenus();
  $(id)?.classList.add("open");
}
function closeModal(id) { $(id)?.classList.remove("open"); }

async function copyText(text, label = "Skopiowano") {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast(label, "ok");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(label, "ok");
  }
}

function compressImage(file, maxDim = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Nie można odczytać pliku"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Uszkodzony obrazek"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64 = dataUrl.split(",")[1];
        canvas.toBlob(
          (blob) => resolve({ blob, base64, dataUrl }),
          "image/jpeg",
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadMedia(blob, folder) {
  if (!blob || !state.activeProjectId) return null;
  const fname = `${state.activeProjectId}/${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;
  const { error } = await sb.storage.from("media").upload(fname, blob, {
    contentType: "image/jpeg",
    upsert: false
  });
  if (error) throw new Error("Błąd zapisu zdjęcia: " + error.message);
  const { data } = sb.storage.from("media").getPublicUrl(fname);
  return data.publicUrl;
}

// ==================== THEMES & SETTINGS ====================
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) state.settings = { ...state.settings, ...JSON.parse(raw) };
  } catch {}
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
  } catch {}
}

function getCurrentThemeObj() {
  return THEMES.find((t) => t.id === state.settings.theme) || THEMES[0];
}

function getFolderColor(folder, fallbackIdx = 0) {
  const palette = getCurrentThemeObj().palette;
  if (folder?.color) return folder.color;
  const idx = state.folders.findIndex((x) => sameId(x.id, folder?.id));
  return palette[(idx >= 0 ? idx : fallbackIdx) % palette.length];
}

function applyProjectColor() {
  const panel = $("project-panel");
  if (!panel) return;
  const proj = getActiveProject();
  if (proj?.color) {
    panel.classList.add("has-project-color");
    panel.style.setProperty("--active-project-bg", proj.color);
  } else {
    panel.classList.remove("has-project-color");
    panel.style.removeProperty("--active-project-bg");
  }
}

function applyTheme() {
  const themeObj = getCurrentThemeObj();
  document.body.setAttribute("data-theme", themeObj.id);
  document.body.classList.toggle("is-light", !!themeObj.light);
  const metaTheme = $("metaThemeColor");
  if (metaTheme) {
    metaTheme.setAttribute("content", state.settings.customColors?.bg || themeObj.metaColor || "#eef1f7");
  }
  const root = document.documentElement;
  if (state.settings.customColors) {
    root.style.setProperty("--bg-base", state.settings.customColors.bg);
    root.style.setProperty("--accent", state.settings.customColors.accent);
    root.style.setProperty("--accent-2", state.settings.customColors.accent2);
  } else {
    root.style.removeProperty("--bg-base");
    root.style.removeProperty("--accent");
    root.style.removeProperty("--accent-2");
  }
  applyProjectColor();
  renderThemeCards();
  renderFolders();
}

function applyGridDensity() {
  const cols = Number(state.settings.cols) || 3;
  document.documentElement.style.setProperty("--cols", cols);
  const fontMap = { 2: "17px", 3: "14.5px", 4: "12.5px", 5: "11px" };
  const subMap = { 2: "12px", 3: "10.5px", 4: "9.5px", 5: "8.5px" };
  document.documentElement.style.setProperty("--tile-font", fontMap[cols] || "14.5px");
  document.documentElement.style.setProperty("--tile-sub", subMap[cols] || "10.5px");
  $("grid-slider").value = cols;
  $("grid-label").textContent = `${cols} w rzędzie`;
}

function renderThemeCards() {
  const wrap = $("themes-grid");
  if (!wrap) return;
  wrap.innerHTML = THEMES.map(
    (t) => `
    <button type="button" class="theme-card ${state.settings.theme === t.id ? "active" : ""}" data-theme-id="${t.id}">
      <div class="theme-dots">${t.dots.map((d) => `<span class="theme-dot" style="background:${d}"></span>`).join("")}</div>
      <span class="theme-card-name">${t.name}</span>
    </button>`
  ).join("");
  wrap.querySelectorAll(".theme-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.theme = btn.dataset.themeId;
      state.settings.customColors = null;
      saveSettings();
      applyTheme();
    });
  });
}

async function checkAiStatus() {
  const pill = $("ai-status-pill");
  pill.textContent = "Sprawdzam Skaner AI…";
  try {
    const res = await fetch(AI_ENDPOINT);
    const data = await res.json();
    if (res.ok && data.configured) {
      pill.textContent = "● Skaner AI aktywny (chroniony PIN-em)";
      pill.style.color = "#16a34a";
    } else {
      pill.textContent = "● Brak klucza GEMINI_API_KEY w ustawieniach";
      pill.style.color = "#d97706";
    }
  } catch {
    pill.textContent = "● Skaner AI niedostępny offline";
    pill.style.color = "var(--text-secondary)";
  }
}

// ==================== PIN & AI PROXY ====================
function updatePinUI() {
  const btn = $("btn-pin-status");
  const ico = $("pin-menu-ico");
  const lbl = $("pin-menu-label");
  if (!btn) return;

  if (state.pin) {
    if (ico) ico.textContent = "🔓";
    if (lbl) lbl.textContent = "PIN zapisany (AI aktywne)";
    btn.classList.add("unlocked");
  } else {
    if (ico) ico.textContent = "🔒";
    if (lbl) lbl.textContent = "PIN do Skanera AI";
    btn.classList.remove("unlocked");
  }
}

function requirePin(callback) {
  if (state.pin) return callback();
  state.pendingPinCallback = callback;
  $("pin-input").value = "";
  openModal("modal-pin");
  setTimeout(() => $("pin-input").focus(), 100);
}

async function callAI(payload) {
  const res = await fetch(AI_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, pin: state.pin })
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    state.pin = "";
    localStorage.removeItem(PIN_KEY);
    updatePinUI();
    throw new Error("Niepoprawny PIN — wpisz ponownie.");
  }
  if (!res.ok || data.error) {
    throw new Error(data.error || `Błąd serwera AI (${res.status})`);
  }
  return data;
}

// ==================== DATA LOADING ====================
async function loadProjects() {
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .eq("archived", false)
    .order("created_at", { ascending: false });

  if (error) {
    showToast("Błąd bazy: " + error.message, "err");
    return;
  }

  state.projects = data || [];
  if (state.projects.length === 0) {
    const { data: created } = await sb
      .from("projects")
      .insert({ name: "Projekt startowy", department: "kostiumy", default_return_days: 30 })
      .select()
      .single();
    if (created) state.projects = [created];
  }

  const sel = $("project-select");
  sel.innerHTML = state.projects
    .map((p) => `<option value="${p.id}">${esc(p.name)}${p.client_name ? " (" + esc(p.client_name) + ")" : ""}</option>`)
    .join("");

  if (!state.activeProjectId || !state.projects.some((p) => sameId(p.id, state.activeProjectId))) {
    state.activeProjectId = state.projects[0]?.id || "";
  }
  sel.value = state.activeProjectId;
  localStorage.setItem("fb_zwroty_project_id", state.activeProjectId);

  applyProjectColor();

  if (state.activeProjectId) {
    await loadProjectData();
  }
}

async function loadProjectData() {
  if (!state.activeProjectId) return;

  const [folRes, recRes, itemRes] = await Promise.all([
    sb.from("folders").select("*").eq("project_id", state.activeProjectId).order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    sb.from("receipts").select("*").eq("project_id", state.activeProjectId).order("purchase_date", { ascending: false }),
    sb.from("items").select("*").eq("project_id", state.activeProjectId).order("sort_order", { ascending: true }).order("created_at", { ascending: false })
  ]);

  if (folRes.error) showToast("Błąd folderów: " + folRes.error.message, "err");
  if (recRes.error) showToast("Błąd paragonów: " + recRes.error.message, "err");
  if (itemRes.error) showToast("Błąd listy rzeczy: " + itemRes.error.message, "err");

  state.folders = folRes.data || [];
  state.receipts = recRes.data || [];
  state.items = itemRes.data || [];

  const unfiledCount = state.items.filter((i) => !i.folder_id).length;
  if (state.activeFolderId === UNFILED_FOLDER_ID) {
    if (unfiledCount === 0) state.activeFolderId = "";
  } else if (state.activeFolderId && !state.folders.some((f) => sameId(f.id, state.activeFolderId))) {
    state.activeFolderId = "";
  }

  const validIds = new Set(state.items.map((i) => String(i.id)));
  state.selectedIds.forEach((id) => {
    if (!validIds.has(String(id))) state.selectedIds.delete(id);
  });

  applyProjectColor();
  renderStats();
  renderFolders();
  renderItems();
  renderReceipts();
  updateBulkBar();
}

function getActiveProject() { return state.projects.find((p) => sameId(p.id, state.activeProjectId)); }
function getFolderById(id) { return state.folders.find((f) => sameId(f.id, id)); }
function getReceiptById(id) { return state.receipts.find((r) => sameId(r.id, id)); }

function getReceiptsForFolder(folderId) {
  if (!folderId || folderId === UNFILED_FOLDER_ID) return [];
  const itemRecIds = new Set(
    state.items
      .filter((i) => sameId(i.folder_id, folderId) && i.receipt_id)
      .map((i) => String(i.receipt_id))
  );
  return state.receipts.filter(
    (r) => sameId(r.folder_id, folderId) || itemRecIds.has(String(r.id))
  );
}

// ==================== ENTER / EXIT FOLDER ====================
function enterFolder(folderId) {
  state.activeFolderId = String(folderId || "");
  state.search = "";
  if ($("search-input")) $("search-input").value = "";
  setStatusFilter("all", false);
  state.selectMode = false;
  state.selectedIds.clear();
  setFolderReorderMode(false);
  updateBulkBar();
  renderStats();
  renderFolders();
  renderItems();
}

function exitFolder() {
  state.activeFolderId = "";
  state.selectMode = false;
  state.selectedIds.clear();
  setItemReorderMode(false);
  updateBulkBar();
  renderStats();
  renderFolders();
  renderItems();
}

// ==================== STATS & FOLDERS RENDERING ====================
function renderStats() {
  let scopeItems = state.items;
  if (state.activeFolderId === UNFILED_FOLDER_ID) {
    scopeItems = state.items.filter((i) => !i.folder_id);
  } else if (state.activeFolderId) {
    scopeItems = state.items.filter((i) => sameId(i.folder_id, state.activeFolderId));
  }

  let spent = 0, toReturn = 0, returned = 0, urgent = 0;
  for (const it of scopeItems) {
    const val = Number(it.price || 0) * Number(it.quantity || 1);
    spent += val;
    if (it.status === "zwrocone") {
      returned += val;
    } else if (it.status !== "zostaje") {
      toReturn += val;
      const dl = it.return_deadline || getReceiptById(it.receipt_id)?.return_deadline;
      const d = daysUntil(dl);
      if (d !== null && d <= 5) urgent++;
    }
  }
  $("stat-spent").textContent = fmtMoney(spent);
  $("stat-toreturn").textContent = fmtMoney(toReturn);
  $("stat-returned").textContent = fmtMoney(returned);
  $("stat-urgent").textContent = String(urgent);
  $("stat-urgent-card").classList.toggle("urgent", urgent > 0);
}

function renderFolders() {
  const grid = $("folders-grid");
  const isUnfiled = state.activeFolderId === UNFILED_FOLDER_ID;
  const activeFolder = isUnfiled ? null : getFolderById(state.activeFolderId);
  const banner = $("active-folder-banner");
  const itemsSeg = $("segment-items");
  const itemsTitle = $("items-section-title");
  const actionsBar = $("active-folder-actions-bar");
  const moreWrap = $("active-folder-more-wrap");

  if (activeFolder || isUnfiled) {
    const fItems = isUnfiled
      ? state.items.filter((i) => !i.folder_id)
      : state.items.filter((i) => sameId(i.folder_id, activeFolder.id));
    const fReceipts = isUnfiled ? [] : getReceiptsForFolder(activeFolder.id);
    const sum = fItems.reduce((acc, i) => acc + Number(i.price || 0) * Number(i.quantity || 1), 0);
    const bg = isUnfiled
      ? "linear-gradient(135deg, #475569, #1e293b)"
      : getFolderColor(activeFolder);

    $("folders-section").classList.add("hidden");
    banner.classList.remove("hidden");
    banner.classList.add("in-folder-theme");
    banner.style.setProperty("--active-folder-bg", bg);

    itemsSeg.classList.remove("hidden");
    itemsSeg.classList.add("in-folder-theme");
    itemsSeg.style.setProperty("--active-folder-bg", bg);

    if (isUnfiled) {
      $("active-folder-title").textContent = "📂 Bez folderu";
      $("active-folder-meta").textContent = `${fItems.length} rzeczy · ${fmtMoney(sum)} · Przenieś je do kafelków`;
      if (itemsTitle) itemsTitle.textContent = `📂 Rzeczy bez folderu (${fItems.length})`;
      actionsBar?.classList.add("hidden");
      moreWrap?.classList.add("hidden");
    } else {
      $("active-folder-title").textContent = `${activeFolder.icon || "📁"} ${activeFolder.name}`;
      $("active-folder-meta").textContent = `${fItems.length} rzeczy · ${fmtMoney(sum)}${activeFolder.notes ? " · " + activeFolder.notes : ""}`;
      if ($("folder-receipts-count")) $("folder-receipts-count").textContent = String(fReceipts.length);
      if (itemsTitle) itemsTitle.textContent = `${activeFolder.icon || "📁"} ${activeFolder.name} — rzeczy (${fItems.length})`;
      actionsBar?.classList.remove("hidden");
      moreWrap?.classList.remove("hidden");
    }
    return;
  }

  // PULPIT: TYLKO KAFELKI — SEKCJA RZECZY UKRYTA
  banner.classList.add("hidden");
  banner.classList.remove("in-folder-theme");
  banner.style.removeProperty("--active-folder-bg");

  itemsSeg.classList.add("hidden");
  itemsSeg.classList.remove("in-folder-theme");
  itemsSeg.style.removeProperty("--active-folder-bg");

  $("folders-section").classList.remove("hidden");

  const unfiledItems = state.items.filter((i) => !i.folder_id);

  if (state.folders.length === 0 && unfiledItems.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;padding:22px 14px">
        <div class="big-ico">📁</div>
        <div style="font-weight:800;color:var(--text-primary);margin-bottom:4px">Dodaj pierwszy kafelek (sklep / rekwizytornia)</div>
        <div style="font-size:12.5px">Np. ZARA, CCC, IKEA, WFDIF — kliknij <b>+ Kafelek</b> wyżej.</div>
      </div>`;
    return;
  }

  let tilesHtml = state.folders
    .map((f, idx) => {
      const fItems = state.items.filter((i) => sameId(i.folder_id, f.id));
      const fRecs = getReceiptsForFolder(f.id);
      const sum = fItems.reduce((acc, i) => acc + Number(i.price || 0) * Number(i.quantity || 1), 0);
      const bg = getFolderColor(f, idx);
      const thumb = f.image_url ? `<img class="tile-thumb-bg" src="${esc(f.image_url)}" alt="" loading="lazy"/>` : "";
      const reorderControls = state.folderReorderMode
        ? `<div class="tile-reorder-bar">
             <button type="button" class="reorder-mini-btn" data-fmove="${f.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>◀</button>
             <button type="button" class="reorder-mini-btn" data-fmove="${f.id}" data-dir="1" ${idx === state.folders.length - 1 ? "disabled" : ""}>▶</button>
           </div>`
        : "";

      return `
        <article class="tile ${f.image_url ? "has-photo" : ""}" data-folder-id="${f.id}" draggable="${state.folderReorderMode ? "true" : "false"}" style="background:${bg}">
          ${thumb}<div class="tile-shine"></div>
          <div class="tile-top">
            <span class="tile-icon-pill">${esc(f.icon || "📁")}</span>
            <span class="tile-mini-badge">${fItems.length} szt.${fRecs.length ? " · 🧾" + fRecs.length : ""}</span>
          </div>
          <div class="tile-body">
            <div class="tile-name">${esc(f.name)}</div>
            <div class="tile-sub">${fmtMoney(sum)}</div>
            ${reorderControls}
          </div>
        </article>`;
    })
    .join("");

  if (unfiledItems.length > 0) {
    const unfiledSum = unfiledItems.reduce((acc, i) => acc + Number(i.price || 0) * Number(i.quantity || 1), 0);
    tilesHtml += `
      <article class="tile tile-unfiled" data-folder-id="${UNFILED_FOLDER_ID}" style="background:linear-gradient(135deg, #475569, #1e293b)">
        <div class="tile-shine"></div>
        <div class="tile-top">
          <span class="tile-icon-pill">📂</span>
          <span class="tile-mini-badge">${unfiledItems.length} szt.</span>
        </div>
        <div class="tile-body">
          <div class="tile-name">Bez folderu</div>
          <div class="tile-sub">${fmtMoney(unfiledSum)}</div>
        </div>
      </article>`;
  }

  grid.innerHTML = tilesHtml;

  grid.querySelectorAll(".tile").forEach((tile) => {
    const fid = tile.dataset.folderId;
    tile.addEventListener("click", (e) => {
      if (e.target.closest("[data-fmove]")) return;
      if (state.folderReorderMode) return;
      enterFolder(fid);
    });

    if (state.folderReorderMode && fid !== UNFILED_FOLDER_ID) {
      tile.addEventListener("dragstart", () => {
        state.dragFolderId = fid;
        tile.classList.add("dragging");
      });
      tile.addEventListener("dragend", () => {
        state.dragFolderId = null;
        tile.classList.remove("dragging");
      });
      tile.addEventListener("dragover", (e) => e.preventDefault());
      tile.addEventListener("drop", async (e) => {
        e.preventDefault();
        if (!state.dragFolderId || sameId(state.dragFolderId, fid)) return;
        const fromIdx = state.folders.findIndex((x) => sameId(x.id, state.dragFolderId));
        const toIdx = state.folders.findIndex((x) => sameId(x.id, fid));
        if (fromIdx < 0 || toIdx < 0) return;
        const [moved] = state.folders.splice(fromIdx, 1);
        state.folders.splice(toIdx, 0, moved);
        renderFolders();
        await persistFolderOrder();
      });
    }
  });

  grid.querySelectorAll("[data-fmove]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const fid = btn.dataset.fmove;
      const dir = Number(btn.dataset.dir);
      const idx = state.folders.findIndex((x) => sameId(x.id, fid));
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= state.folders.length) return;
      const tmp = state.folders[idx];
      state.folders[idx] = state.folders[target];
      state.folders[target] = tmp;
      renderFolders();
      await persistFolderOrder();
    });
  });
}

async function persistFolderOrder() {
  const updates = state.folders.map((f, idx) => {
    f.sort_order = idx;
    return sb.from("folders").update({ sort_order: idx }).eq("id", f.id);
  });
  await Promise.all(updates);
  showToast("Zapisano kolejność kafelków", "ok");
}

function setFolderReorderMode(enabled) {
  state.folderReorderMode = !!enabled;
  $("btn-toggle-folder-reorder")?.classList.toggle("active-toggle", state.folderReorderMode);
  $("folder-reorder-banner")?.classList.toggle("hidden", !state.folderReorderMode);
  renderFolders();
  if (state.folderReorderMode) showToast("Użyj ◀ ▶ lub przeciągnij kafelki");
}

function setItemReorderMode(enabled) {
  state.itemReorderMode = !!enabled;
  $("btn-toggle-item-reorder")?.classList.toggle("active-toggle", state.itemReorderMode);
  $("item-reorder-banner")?.classList.toggle("hidden", !state.itemReorderMode);
  if (state.itemReorderMode) {
    state.selectMode = false;
    state.selectedIds.clear();
    updateBulkBar();
    showToast("Użyj ↑ ↓ lub przeciągnij pozycje");
  }
  renderItems();
}

function openFolderPicker(title, onPick) {
  if (state.folders.length === 0) {
    return showToast("Najpierw dodaj kafelek (+ Kafelek).", "err");
  }
  $("bulk-modal-title").textContent = title;
  $("bulk-modal-body").innerHTML = `
    <div class="btn-row" style="flex-direction:column">
      ${state.folders
        .map(
          (f) =>
            `<button type="button" class="btn-secondary" data-pick-fid="${f.id}">${esc((f.icon || "📁") + " " + f.name)}</button>`
        )
        .join("")}
    </div>`;
  $("bulk-modal-body").querySelectorAll("[data-pick-fid]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fid = btn.dataset.pickFid;
      closeModal("modal-bulk-action");
      onPick(fid);
    });
  });
  openModal("modal-bulk-action");
}

// ==================== STATUS FILTER DROPDOWN ====================
function setStatusFilter(filterValue, shouldRender = true) {
  state.filter = filterValue || "all";
  const items = $("status-filters")?.querySelectorAll(".menu-item[data-filter]") || [];
  let activeLabel = "Wszystkie";

  items.forEach((el) => {
    const match = el.dataset.filter === state.filter;
    el.classList.toggle("active", match);
    if (match) activeLabel = el.dataset.label || el.textContent.trim();
  });

  if ($("active-filter-label")) $("active-filter-label").textContent = activeLabel;
  const trigger = $("btn-filter-menu");
  if (trigger) {
    trigger.classList.toggle("has-filter", state.filter !== "all");
    trigger.classList.toggle("is-urgent", state.filter === "urgent");
  }
  $("btn-reset-filter")?.classList.toggle("hidden", state.filter === "all");
  if (shouldRender) renderItems();
}

// ==================== ITEMS LIST RENDERING (TYLKO W KAFELKU) ====================
function getFilteredItems() {
  if (!state.activeFolderId) return [];

  const q = state.search.trim().toLowerCase();
  return state.items.filter((it) => {
    if (state.activeFolderId === UNFILED_FOLDER_ID) {
      if (it.folder_id) return false;
    } else if (!sameId(it.folder_id, state.activeFolderId)) {
      return false;
    }

    const rec = getReceiptById(it.receipt_id);
    const fol = getFolderById(it.folder_id);
    const dl = it.return_deadline || rec?.return_deadline;

    if (state.filter === "urgent") {
      const d = daysUntil(dl);
      if (it.status === "zwrocone" || it.status === "zostaje" || d === null || d > 5) return false;
    } else if (state.filter !== "all" && it.status !== state.filter) {
      return false;
    }

    if (q) {
      const hay = [
        it.name,
        it.category,
        it.color,
        it.size,
        it.ean,
        it.notes,
        it.ai_description,
        ...(it.tags || []),
        rec?.store_name || "",
        fol?.name || ""
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderItems() {
  const wrap = $("items-list");
  if (!state.activeFolderId) {
    wrap.innerHTML = "";
    return;
  }

  const filtered = getFilteredItems();
  const isUnfiled = state.activeFolderId === UNFILED_FOLDER_ID;
  const activeFolder = isUnfiled ? null : getFolderById(state.activeFolderId);

  if (filtered.length === 0) {
    wrap.innerHTML = isUnfiled
      ? `
      <div class="empty-state">
        <div class="big-ico">✅</div>
        <div style="font-weight:800;margin-bottom:4px">Wszystko uporządkowane</div>
        <div style="font-size:13px">Brak rzeczy bez folderu.</div>
      </div>`
      : `
      <div class="empty-state">
        <div class="big-ico">${esc(activeFolder?.icon || "📁")}</div>
        <div style="font-weight:800;margin-bottom:4px">Kafelek „${esc(activeFolder?.name || "")}” jest pusty</div>
        <div style="font-size:13px">Kliknij <b>➕ Dodaj rzeczy</b> u góry (seria z aparatu, galeria, paragon) albo przenieś tu rzeczy z innego kafelka.</div>
      </div>`;
    return;
  }

  wrap.innerHTML = filtered
    .map((it, idx) => {
      const rec = getReceiptById(it.receipt_id);
      const dl = it.return_deadline || rec?.return_deadline;
      const isSelected = state.selectedIds.has(String(it.id));
      const thumb = it.image_url
        ? `<img src="${esc(it.image_url)}" loading="lazy" alt="" />`
        : it.category === "obuwie"
        ? "👟"
        : it.category === "rekwizyt"
        ? "🎬"
        : "👕";
      const total = Number(it.price || 0) * Number(it.quantity || 1);
      const metaParts = [
        rec?.store_name ? `🏬 ${rec.store_name}` : null,
        it.color || null,
        it.size ? `rozm. ${it.size}` : null,
        it.quantity > 1 ? `×${it.quantity}` : null,
        it.ean ? `EAN ${it.ean}` : null
      ].filter(Boolean);

      return `
        <div class="card item-card ${isSelected ? "selected-item" : ""}" data-item-id="${it.id}" draggable="${state.itemReorderMode ? "true" : "false"}">
          ${state.selectMode ? `<input type="checkbox" class="item-check" data-chk-id="${it.id}" ${isSelected ? "checked" : ""} />` : ""}
          ${
            state.itemReorderMode
              ? `<div class="item-reorder-col">
                   <button type="button" class="item-reorder-btn" data-imove="${it.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>↑</button>
                   <button type="button" class="item-reorder-btn" data-imove="${it.id}" data-dir="1" ${idx === filtered.length - 1 ? "disabled" : ""}>↓</button>
                 </div>`
              : ""
          }
          <div class="item-thumb">${thumb}</div>
          <div class="item-body">
            <div class="item-top">
              <div class="item-name">${esc(it.name)}</div>
              <div class="item-price">${fmtMoney(total)}</div>
            </div>
            <div class="item-meta">${esc(metaParts.join(" · ") || "Bez dodatkowych danych")}</div>
            <div class="item-badges">
              <span class="badge st-${it.status}">${STATUS_LABELS[it.status] || it.status}</span>
              ${deadlineBadgeHTML(dl, it.status)}
              ${rec?.image_url ? `<span class="badge dl-ok">🧾 kwit</span>` : ""}
            </div>
          </div>
        </div>`;
    })
    .join("");

  wrap.querySelectorAll(".item-card").forEach((card) => {
    const id = String(card.dataset.itemId);
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-imove]")) return;
      if (state.selectMode) {
        if (state.selectedIds.has(id)) state.selectedIds.delete(id);
        else state.selectedIds.add(id);
        renderItems();
        updateBulkBar();
        return;
      }
      if (state.itemReorderMode) return;
      openDetailModal(id);
    });

    if (state.itemReorderMode) {
      card.addEventListener("dragstart", () => {
        state.dragItemId = id;
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", () => {
        state.dragItemId = null;
        card.classList.remove("dragging");
      });
      card.addEventListener("dragover", (e) => e.preventDefault());
      card.addEventListener("drop", async (e) => {
        e.preventDefault();
        if (!state.dragItemId || sameId(state.dragItemId, id)) return;
        await moveItemInMasterList(state.dragItemId, id);
      });
    }
  });

  wrap.querySelectorAll("[data-imove]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const id = btn.dataset.imove;
      const dir = Number(btn.dataset.dir);
      const vis = getFilteredItems();
      const idx = vis.findIndex((x) => sameId(x.id, id));
      const target = vis[idx + dir];
      if (!target) return;
      await moveItemInMasterList(id, target.id);
    });
  });
}

async function moveItemInMasterList(sourceId, targetId) {
  const fromIdx = state.items.findIndex((x) => sameId(x.id, sourceId));
  const toIdx = state.items.findIndex((x) => sameId(x.id, targetId));
  if (fromIdx < 0 || toIdx < 0) return;
  const [moved] = state.items.splice(fromIdx, 1);
  state.items.splice(toIdx, 0, moved);
  renderItems();
  await Promise.all(
    state.items.map((it, idx) => {
      it.sort_order = idx;
      return sb.from("items").update({ sort_order: idx }).eq("id", it.id);
    })
  );
  showToast("Zapisano kolejność rzeczy", "ok");
}

function updateBulkBar() {
  const bar = $("bulk-bar");
  const count = state.selectedIds.size;
  const vis = getFilteredItems();
  const allSelected = vis.length > 0 && vis.every((i) => state.selectedIds.has(String(i.id)));

  $("bulk-count-label").textContent = `Zaznaczono: ${count}`;
  if ($("btn-bulk-select-all")) {
    $("btn-bulk-select-all").textContent = allSelected ? "Odznacz" : "Wszystkie";
  }
  bar.classList.toggle("open", state.selectMode && Boolean(state.activeFolderId));
  $("btn-toggle-select")?.classList.toggle("active-toggle", state.selectMode);

  ["btn-bulk-move", "btn-bulk-copy", "btn-bulk-status", "btn-bulk-share", "btn-bulk-delete"].forEach((id) => {
    const b = $(id);
    if (b) b.disabled = count === 0;
  });
}

// ==================== PRZENOSZENIE I KOPIOWANIE RZECZY MIĘDZY KAFELKAMI ====================
function openItemFolderTransferModal(itemIds, mode = "move") {
  if (!itemIds || !itemIds.length) return;
  if (state.folders.length === 0) {
    return showToast("Najpierw dodaj kafelek (+ Kafelek).", "err");
  }

  const isCopy = mode === "copy";
  $("bulk-modal-title").textContent = isCopy
    ? `📑 Kopiuj (${itemIds.length} szt.) do kafelka`
    : `📁 Przenieś (${itemIds.length} szt.) do kafelka`;

  $("bulk-modal-body").innerHTML = `
    <div class="btn-row" style="flex-direction:column">
      ${state.folders
        .map((f) => `<button type="button" class="btn-secondary" data-transfer-target="${f.id}">${esc((f.icon || "📁") + " " + f.name)}</button>`)
        .join("")}
    </div>`;

  $("bulk-modal-body").querySelectorAll("[data-transfer-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetFolderId = btn.dataset.transferTarget;
      const targetFol = getFolderById(targetFolderId);

      if (isCopy) {
        const sourceItems = state.items.filter((i) => itemIds.some((id) => sameId(id, i.id)));
        const baseOrder = state.items.length;
        const clones = sourceItems.map((it, idx) => ({
          project_id: state.activeProjectId,
          folder_id: targetFolderId,
          receipt_id: it.receipt_id || null,
          name: it.name,
          category: it.category || "odzież",
          color: it.color || null,
          size: it.size || null,
          ean: it.ean || null,
          price: Number(it.price || 0),
          quantity: Number(it.quantity || 1),
          status: it.status || "kupione",
          return_deadline: it.return_deadline || null,
          tags: Array.isArray(it.tags) ? it.tags : [],
          notes: it.notes || null,
          ai_description: it.ai_description || null,
          image_url: it.image_url || null,
          sort_order: baseOrder + idx
        }));

        const { error } = await sb.from("items").insert(clones);
        if (error) return showToast("Błąd kopiowania: " + error.message, "err");
        state.selectedIds.clear();
        state.selectMode = false;
        closeModal("modal-bulk-action");
        showToast(`Skopiowano ${clones.length} rzeczy → ${targetFol?.name || "kafelek"}`, "ok");
        await loadProjectData();
      } else {
        const { error } = await sb.from("items").update({ folder_id: targetFolderId }).in("id", itemIds);
        if (error) return showToast("Błąd przenoszenia: " + error.message, "err");
        state.selectedIds.clear();
        state.selectMode = false;
        closeModal("modal-bulk-action");
        showToast(`Przeniesiono ${itemIds.length} rzeczy → ${targetFol?.name || "kafelek"}`, "ok");
        await loadProjectData();
      }
    });
  });

  openModal("modal-bulk-action");
}

// ==================== FOLDER RECEIPTS MODAL ====================
function openFolderReceiptsModal() {
  const fol = getFolderById(state.activeFolderId);
  if (!fol) return;
  $("folder-receipts-title").textContent = `🧾 Paragony — ${fol.icon || "📁"} ${fol.name}`;
  renderFolderReceiptsList();
  openModal("modal-folder-receipts");
}

function renderFolderReceiptsList() {
  const wrap = $("folder-receipts-list");
  const fol = getFolderById(state.activeFolderId);
  if (!wrap || !fol) return;

  const list = getReceiptsForFolder(fol.id);
  if (list.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state" style="padding:20px 12px">
        <div class="big-ico">🧾</div>
        <div style="font-weight:800;margin-bottom:4px">Brak paragonów w „${esc(fol.name)}”</div>
        <div style="font-size:12.5px">Zeskanuj paragon AI, dodaj ręcznie albo kliknij <b>🔗 Podepnij</b>, żeby przypiąć już istniejący kwit.</div>
      </div>`;
    return;
  }

  wrap.innerHTML = list
    .map((r) => {
      const count = state.items.filter((i) => sameId(i.receipt_id, r.id)).length;
      const isDirect = sameId(r.folder_id, fol.id);
      return `
        <div class="card" style="margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div>
              <div style="font-weight:800;font-size:15px">${esc(r.store_name)}</div>
              <div style="font-size:12px;color:var(--text-secondary)">
                ${r.document_type === "faktura" ? "FV" : "Paragon"}${r.document_number ? " #" + esc(r.document_number) : ""} · ${r.purchase_date || ""} · ${count} poz.
              </div>
            </div>
            <div style="font-weight:900;font-size:14.5px">${fmtMoney(r.total_amount)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
            ${deadlineBadgeHTML(r.return_deadline, "do_zwrotu")}
            ${!isDirect ? `<span class="badge dl-ok">przez przypisaną rzecz</span>` : ""}
          </div>
          <div class="btn-row" style="margin-top:9px">
            ${r.image_url ? `<button type="button" class="btn-amber btn-sm" style="flex:1" data-fr-view="${r.id}">🧾 Pokaż kwit</button>` : ""}
            <button type="button" class="btn-secondary btn-sm" data-fr-edit="${r.id}">✏️ Edytuj</button>
            ${isDirect ? `<button type="button" class="btn-secondary btn-sm" data-fr-unlink="${r.id}" title="Odepnij od kafelka">Odepnij</button>` : ""}
          </div>
        </div>`;
    })
    .join("");

  wrap.querySelectorAll("[data-fr-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.frView);
      if (r?.image_url) openImageViewer(r.image_url, `${r.store_name} · ${r.purchase_date || ""}`);
    });
  });
  wrap.querySelectorAll("[data-fr-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.frEdit);
      closeModal("modal-folder-receipts");
      if (r) openEditReceiptModal(r);
    });
  });
  wrap.querySelectorAll("[data-fr-unlink]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const { error } = await sb.from("receipts").update({ folder_id: null }).eq("id", btn.dataset.frUnlink);
      if (error) return showToast(error.message, "err");
      showToast("Odpięto paragon od kafelka", "ok");
      await loadProjectData();
      renderFolderReceiptsList();
    });
  });
}

function openAttachExistingReceiptPicker() {
  const fol = getFolderById(state.activeFolderId);
  if (!fol) return;
  const available = state.receipts.filter((r) => !sameId(r.folder_id, fol.id));
  if (available.length === 0) {
    return showToast("Wszystkie paragony w projekcie są już przypisane do tego kafelka (lub brak paragonów).", "err");
  }
  closeModal("modal-folder-receipts");
  $("bulk-modal-title").textContent = `🔗 Podepnij paragon do „${fol.name}”`;
  $("bulk-modal-body").innerHTML = `
    <div class="btn-row" style="flex-direction:column">
      ${available
        .map((r) => {
          const curFol = getFolderById(r.folder_id);
          return `<button type="button" class="btn-secondary" data-attach-rec="${r.id}">
            🧾 ${esc(r.store_name)} · ${r.purchase_date || ""} (${fmtMoney(r.total_amount)})${curFol ? " · obecnie: " + esc(curFol.name) : ""}
          </button>`;
        })
        .join("")}
    </div>`;
  $("bulk-modal-body").querySelectorAll("[data-attach-rec]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const recId = btn.dataset.attachRec;
      const { error } = await sb.from("receipts").update({ folder_id: fol.id }).eq("id", recId);
      if (error) return showToast("Błąd: " + error.message, "err");
      closeModal("modal-bulk-action");
      showToast(`Podpięto paragon do „${fol.name}”!`, "ok");
      await loadProjectData();
      openFolderReceiptsModal();
    });
  });
  openModal("modal-bulk-action");
}

// ==================== DETAIL MODAL (READ VIEW + QUICK ACTIONS) ====================
function openDetailModal(itemId) {
  const it = state.items.find((x) => sameId(x.id, itemId));
  if (!it) return;
  state.currentDetailItemId = it.id;

  const rec = getReceiptById(it.receipt_id);
  const fol = getFolderById(it.folder_id);
  const dl = it.return_deadline || rec?.return_deadline;
  const total = Number(it.price || 0) * Number(it.quantity || 1);

  $("detail-title").textContent = it.name;

  if (it.image_url) {
    $("detail-photo-img").src = it.image_url;
    $("detail-photo-box").classList.remove("hidden");
  } else {
    $("detail-photo-box").classList.add("hidden");
  }

  $("detail-status-chips").querySelectorAll(".status-chip").forEach((c) => {
    c.classList.toggle("selected", c.dataset.st === it.status);
  });

  const kvs = [
    { l: "Wartość", v: `${fmtMoney(total)}${it.quantity > 1 ? ` (${it.quantity} × ${fmtMoney(it.price)})` : ""}` },
    { l: "Folder / Kafelek", v: fol ? `${fol.icon || "📁"} ${fol.name}` : "Bez folderu" },
    { l: "Sklep / Paragon", v: rec ? `${rec.store_name} (${rec.purchase_date || ""})` : "Brak paragonu" },
    { l: "Termin zwrotu", v: dl ? `${dl} ${daysUntil(dl) !== null ? `(${daysUntil(dl)} dni)` : ""}` : "Nie podano" },
    { l: "Kategoria / Kolor", v: [it.category, it.color].filter(Boolean).join(" · ") || "—" },
    { l: "Rozmiar / EAN", v: [it.size ? `rozm. ${it.size}` : "", it.ean ? `EAN: ${it.ean}` : ""].filter(Boolean).join(" · ") || "—" }
  ];

  $("detail-kv-grid").innerHTML = kvs
    .map((kv) => `<div class="detail-kv"><div class="detail-kv-l">${esc(kv.l)}</div><div class="detail-kv-v">${esc(kv.v)}</div></div>`)
    .join("");

  const tags = Array.isArray(it.tags) ? it.tags : [];
  $("detail-tags-wrap").innerHTML = tags.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:5px">${tags.map((t) => `<span class="badge dl-ok">#${esc(t)}</span>`).join("")}</div>`
    : "";

  const noteText = [it.notes, it.ai_description && it.ai_description !== it.notes ? `AI: ${it.ai_description}` : ""].filter(Boolean).join("\n");
  if (noteText) {
    $("detail-notes-box").textContent = noteText;
    $("detail-notes-box").classList.remove("hidden");
  } else {
    $("detail-notes-box").classList.add("hidden");
  }

  $("btn-detail-receipt").classList.toggle("hidden", !rec?.image_url);
  openModal("modal-detail");
}

function openImageViewer(url, title) {
  $("image-viewer-title").textContent = title || "Podgląd";
  $("image-viewer-img").src = url;
  $("image-viewer").classList.add("open");
}

// ==================== PROJECT CREATE / EDIT MODAL (Z KOLOREM) ====================
function renderProjectSwatches() {
  const pal = getCurrentThemeObj().palette;
  const wrap = $("project-color-swatches");
  if (!wrap) return;
  wrap.innerHTML =
    `<button type="button" class="swatch ${!state.currentProjectColor ? "selected" : ""}" data-pcol="" title="Domyślny (bez koloru)" style="background:rgba(128,128,128,0.22);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:var(--text-primary)">✕</button>` +
    pal
      .map(
        (c) =>
          `<button type="button" class="swatch ${state.currentProjectColor === c ? "selected" : ""}" data-pcol="${c}" style="background:${c}"></button>`
      )
      .join("") +
    `<input type="color" id="custom-project-color" title="Własny kolor projektu" style="width:34px;height:34px;border:none;border-radius:10px;background:transparent;cursor:pointer" />`;

  wrap.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      state.currentProjectColor = sw.dataset.pcol;
      renderProjectSwatches();
    });
  });
  $("custom-project-color")?.addEventListener("input", (e) => {
    state.currentProjectColor = e.target.value;
    wrap.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
  });
}

function openProjectModal(project = null) {
  $("project-modal-title").textContent = project ? "Edytuj projekt i kolor" : "Nowy projekt / produkcja";
  $("proj-id").value = project?.id || "";
  $("proj-name").value = project?.name || "";
  $("proj-client").value = project?.client_name || "";
  $("proj-dept").value = project?.department || "kostiumy";
  $("proj-days").value = project?.default_return_days || 30;
  $("proj-budget").value = project?.budget ?? "";
  state.currentProjectColor = project?.color || "";
  renderProjectSwatches();
  $("btn-save-project").textContent = project ? "💾 Zapisz zmiany" : "Utwórz projekt";
  $("btn-delete-project").classList.toggle("hidden", !project);
  openModal("modal-project");
}

// ==================== FOLDER CREATE / EDIT MODAL ====================
function renderFolderSwatches() {
  const pal = getCurrentThemeObj().palette;
  const wrap = $("folder-color-swatches");
  wrap.innerHTML =
    pal
      .map(
        (c) =>
          `<button type="button" class="swatch ${state.currentFolderColor === c ? "selected" : ""}" data-fcol="${c}" style="background:${c}"></button>`
      )
      .join("") +
    `<input type="color" id="custom-folder-color" title="Własny kolor" style="width:34px;height:34px;border:none;border-radius:10px;background:transparent;cursor:pointer" />`;

  wrap.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      state.currentFolderColor = sw.dataset.fcol;
      renderFolderSwatches();
    });
  });
  $("custom-folder-color").addEventListener("input", (e) => {
    state.currentFolderColor = e.target.value;
    wrap.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
  });
}

function openFolderModal(folder = null) {
  state.pendingFolderBlob = null;
  state.pendingFolderClearPhoto = false;
  const pal = getCurrentThemeObj().palette;

  $("folder-modal-title").textContent = folder ? "Edytuj kafelek / folder" : "Nowy kafelek / folder";
  $("folder-id").value = folder?.id || "";
  $("folder-name").value = folder?.name || "";
  $("folder-icon").value = folder?.icon || "📁";
  $("folder-notes").value = folder?.notes || "";
  state.currentFolderColor = folder?.color || pal[state.folders.length % pal.length];

  if (folder?.image_url) {
    $("folder-preview-img").src = folder.image_url;
    $("folder-preview-wrap").classList.remove("hidden");
    $("btn-folder-clear-photo").classList.remove("hidden");
  } else {
    $("folder-preview-wrap").classList.add("hidden");
    $("btn-folder-clear-photo").classList.add("hidden");
  }

  $("btn-delete-folder").classList.toggle("hidden", !folder);
  renderFolderSwatches();
  openModal("modal-folder");
}

function populateFolderDropdown(selectEl, selectedId = "") {
  const cleanId = selectedId === UNFILED_FOLDER_ID ? "" : selectedId;
  selectEl.innerHTML =
    `<option value="">— Bez folderu —</option>` +
    state.folders.map((f) => `<option value="${f.id}">${esc((f.icon || "📁") + " " + f.name)}</option>`).join("");
  selectEl.value = cleanId || "";
}

// ==================== BURST CAMERA (SERIA 10-20 ZDJĘĆ POD RZĄD) ====================
async function openBurstCamera(targetFolderId = "", appendToBatch = false) {
  closeAllMenus();
  const cleanTarget = targetFolderId === UNFILED_FOLDER_ID ? "" : (targetFolderId || (state.activeFolderId === UNFILED_FOLDER_ID ? "" : state.activeFolderId));
  state.burstTargetFolderId = String(cleanTarget || "");
  state.burstAppendToBatch = !!appendToBatch;
  state.burstPhotos = [];

  const fol = getFolderById(state.burstTargetFolderId);
  $("burst-folder-badge").textContent = fol ? `${fol.icon || "📁"} ${fol.name}` : "📁 Wybierz folder po serii";
  renderBurstThumbs();

  $("burst-fallback").classList.add("hidden");
  $("modal-camera-burst").classList.add("open");

  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Brak obsługi kamery w przeglądarce");
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      },
      audio: false
    });
    state.burstStream = stream;
    const video = $("burst-video");
    video.srcObject = stream;
    await video.play().catch(() => {});
  } catch {
    $("burst-fallback").classList.remove("hidden");
  }
}

function stopBurstCamera() {
  if (state.burstStream) {
    state.burstStream.getTracks().forEach((t) => t.stop());
    state.burstStream = null;
  }
  const video = $("burst-video");
  if (video) video.srcObject = null;
  $("modal-camera-burst").classList.remove("open");
}

function renderBurstThumbs() {
  const count = state.burstPhotos.length;
  $("burst-count-badge").textContent = `📸 ${count} szt.`;
  const doneBtn = $("btn-burst-done");
  doneBtn.textContent = `Gotowe (${count}) →`;
  doneBtn.disabled = count === 0;

  const wrap = $("burst-thumbs");
  if (count === 0) {
    wrap.innerHTML = `<span style="font-size:12px;color:rgba(255,255,255,0.55)">Klikaj spust — możesz zrobić 10–20 zdjęć pod rząd…</span>`;
    return;
  }

  wrap.innerHTML = state.burstPhotos
    .map(
      (p) => `
      <div class="burst-thumb-wrap">
        <img src="${p.dataUrl}" alt="" />
        <button type="button" class="burst-thumb-del" data-burst-del="${p.id}">×</button>
      </div>`
    )
    .join("");

  wrap.querySelectorAll("[data-burst-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.burstPhotos = state.burstPhotos.filter((x) => x.id !== btn.dataset.burstDel);
      renderBurstThumbs();
    });
  });

  wrap.scrollLeft = wrap.scrollWidth;
}

function captureBurstFrame() {
  const video = $("burst-video");
  if (!state.burstStream || !video || video.readyState < 2 || !video.videoWidth) {
    $("input-burst-fallback").value = "";
    $("input-burst-fallback").click();
    return;
  }

  const flash = $("burst-flash");
  flash.classList.add("flash");
  setTimeout(() => flash.classList.remove("flash"), 140);

  let width = video.videoWidth;
  let height = video.videoHeight;
  const maxDim = 1000;
  if (width > maxDim || height > maxDim) {
    if (width > height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, width, height);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
  const base64 = dataUrl.split(",")[1];
  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      state.burstPhotos.push({
        id: "cam_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        blob,
        base64,
        dataUrl
      });
      renderBurstThumbs();
    },
    "image/jpeg",
    0.78
  );
}

function finishBurstToBatch() {
  const photos = [...state.burstPhotos];
  const folderId = state.burstTargetFolderId;
  const append = state.burstAppendToBatch;
  stopBurstCamera();
  state.burstPhotos = [];

  if (!append) state.batchItems = [];
  const startNum = state.batchItems.length;
  const fol = getFolderById(folderId);

  photos.forEach((p, idx) => {
    state.batchItems.push({
      id: "b_" + Date.now() + "_" + idx + "_" + Math.random().toString(36).slice(2, 5),
      blob: p.blob,
      base64: p.base64,
      dataUrl: p.dataUrl,
      name: `${fol ? fol.name : "Rzecz"} #${String(startNum + idx + 1).padStart(2, "0")}`,
      price: Number($("batch-price")?.value || 0),
      category: $("batch-category")?.value || "odzież",
      color: "",
      size: "",
      ean: "",
      tags: [],
      notes: $("batch-common-note")?.value.trim() || ""
    });
  });

  openBatchModal(folderId);
  showToast(`Zrobiono ${photos.length} zdjęć — opisz AI albo zapisz od razu!`, "ok");
}

// ==================== BATCH PHOTO IMPORT + BULK DESCRIBE & ORGANIZE ====================
function openBatchModal(prefillFolderId = "") {
  const cleanPrefill = prefillFolderId === UNFILED_FOLDER_ID ? "" : (prefillFolderId || (state.activeFolderId === UNFILED_FOLDER_ID ? "" : state.activeFolderId));
  populateFolderDropdown($("batch-folder-select"), cleanPrefill);
  const projDays = getActiveProject()?.default_return_days || 30;
  $("batch-deadline").value = addDaysISO(todayISO(), projDays);
  $("batch-progress-wrap").classList.add("hidden");
  renderBatchList();
  openModal("modal-batch");
}

async function addFilesToBatch(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  showToast(`Wczytuję ${files.length} zdjęć…`);

  for (const f of files) {
    try {
      const { blob, base64, dataUrl } = await compressImage(f, 1000, 0.76);
      const baseName = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      state.batchItems.push({
        id: "b_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        blob,
        base64,
        dataUrl,
        name: baseName || `Pozycja ${state.batchItems.length + 1}`,
        price: Number($("batch-price").value || 0),
        category: $("batch-category").value || "odzież",
        color: "",
        size: "",
        ean: "",
        tags: [],
        notes: $("batch-common-note").value.trim() || ""
      });
    } catch {}
  }
  renderBatchList();
  showToast(`Gotowych zdjęć: ${state.batchItems.length}`, "ok");
}

function renderBatchList() {
  $("batch-count-title").textContent = `Wybrane zdjęcia (${state.batchItems.length})`;
  const wrap = $("batch-list");
  if (state.batchItems.length === 0) {
    wrap.innerHTML = `<div style="text-align:center;padding:22px;color:var(--text-secondary);font-size:13px">Kliknij <b>📷 Seria aparatem</b> lub <b>+ Z galerii</b>, żeby dodać zdjęcia.</div>`;
    return;
  }

  wrap.innerHTML = state.batchItems
    .map(
      (b, idx) => `
    <div class="batch-photo-row" data-bid="${b.id}">
      <div class="batch-photo-top">
        <img class="batch-thumb" src="${b.dataUrl}" alt="" />
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:5px">
          <input class="form-input b-name" style="padding:7px 9px;font-size:13.5px" value="${esc(b.name)}" placeholder="Nazwa pozycji" />
          <div class="grid-2" style="gap:6px">
            <input class="form-input b-price" type="number" step="0.01" style="padding:6px 8px;font-size:12.5px" value="${b.price ?? 0}" placeholder="Cena" />
            <input class="form-input b-size" style="padding:6px 8px;font-size:12.5px" value="${esc(b.size || "")}" placeholder="Rozmiar / Kolor" />
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px">
          <button type="button" class="item-reorder-btn" data-bmove="${b.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="item-reorder-btn" data-bmove="${b.id}" data-dir="1" ${idx === state.batchItems.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="item-reorder-btn" style="color:var(--danger)" data-bdel="${b.id}">×</button>
        </div>
      </div>
      <input class="form-input b-notes" style="padding:7px 9px;font-size:12.5px" value="${esc(b.notes || "")}" placeholder="Opis / notatka / tagi" />
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".batch-photo-row").forEach((row) => {
    const item = state.batchItems.find((x) => x.id === row.dataset.bid);
    if (!item) return;
    row.querySelector(".b-name").addEventListener("input", (e) => (item.name = e.target.value));
    row.querySelector(".b-price").addEventListener("input", (e) => (item.price = Number(e.target.value || 0)));
    row.querySelector(".b-size").addEventListener("input", (e) => (item.size = e.target.value));
    row.querySelector(".b-notes").addEventListener("input", (e) => (item.notes = e.target.value));
  });

  wrap.querySelectorAll("[data-bmove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = state.batchItems.findIndex((x) => x.id === btn.dataset.bmove);
      const t = idx + Number(btn.dataset.dir);
      if (idx < 0 || t < 0 || t >= state.batchItems.length) return;
      [state.batchItems[idx], state.batchItems[t]] = [state.batchItems[t], state.batchItems[idx]];
      renderBatchList();
    });
  });

  wrap.querySelectorAll("[data-bdel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.batchItems = state.batchItems.filter((x) => x.id !== btn.dataset.bdel);
      renderBatchList();
    });
  });
}

function applyBatchTextOrganize() {
  if (!state.batchItems.length) return showToast("Dodaj najpierw zdjęcia!", "err");
  const prefix = $("batch-prefix").value.trim();
  const note = $("batch-common-note").value.trim();
  const price = Number($("batch-price").value || 0);
  const cat = $("batch-category").value;

  state.batchItems.forEach((b, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    if (prefix) b.name = `${prefix} #${num}`;
    if (note) b.notes = note;
    if (price > 0) b.price = price;
    b.category = cat;
  });
  renderBatchList();
  showToast("Ponumerowano i uporządkowano opisy!", "ok");
}

async function runBatchAiDescribe() {
  if (!state.batchItems.length) return showToast("Dodaj najpierw zdjęcia!", "err");
  requirePin(async () => {
    const fol = getFolderById($("batch-folder-select").value);
    const hint = [$("batch-prefix").value.trim(), $("batch-common-note").value.trim()].filter(Boolean).join(" — ");
    const btn = $("btn-batch-ai-describe");
    btn.disabled = true;
    $("batch-progress-wrap").classList.remove("hidden");

    let done = 0;
    for (const b of state.batchItems) {
      $("batch-progress-text").textContent = `AI opisuje zdjęcie ${done + 1} z ${state.batchItems.length}…`;
      $("batch-progress-fill").style.width = `${Math.round(((done + 0.5) / state.batchItems.length) * 100)}%`;
      try {
        const resp = await callAI({
          action: "tag_item",
          imageBase64: b.base64,
          folderName: fol?.name || "",
          batchHint: hint
        });
        const d = resp.data || {};
        if (d.name) b.name = d.name;
        if (d.category) b.category = d.category;
        if (d.color) b.color = d.color;
        if (d.size) b.size = d.size;
        if (d.ean) b.ean = d.ean;
        if (Array.isArray(d.tags)) b.tags = d.tags;
        if (d.ai_description) {
          b.notes = hint ? `${hint} · ${d.ai_description}` : d.ai_description;
        }
      } catch (err) {
        showToast(err.message, "err");
        break;
      }
      done++;
      $("batch-progress-fill").style.width = `${Math.round((done / state.batchItems.length) * 100)}%`;
    }

    state.batchItems.sort((a, b) =>
      (a.category || "").localeCompare(b.category || "", "pl") ||
      (a.name || "").localeCompare(b.name || "", "pl")
    );

    renderBatchList();
    btn.disabled = false;
    $("batch-progress-text").textContent = `Gotowe! Opisano i uporządkowano ${done} zdjęć.`;
    showToast(`AI opisało i uporządkowało ${done} zdjęć!`, "ok");
  });
}

async function saveBatchItemsToCloud() {
  if (!state.batchItems.length) return showToast("Brak zdjęć do zapisania.", "err");
  const btn = $("btn-batch-save-all");
  btn.disabled = true;
  $("batch-progress-wrap").classList.remove("hidden");

  const folderId = $("batch-folder-select").value || null;
  const status = $("batch-status").value || "kupione";
  const deadline = $("batch-deadline").value || null;
  const baseOrder = state.items.length;

  try {
    const records = [];
    for (let i = 0; i < state.batchItems.length; i++) {
      const b = state.batchItems[i];
      $("batch-progress-text").textContent = `Wysyłam zdjęcie ${i + 1} z ${state.batchItems.length}…`;
      $("batch-progress-fill").style.width = `${Math.round(((i + 1) / state.batchItems.length) * 100)}%`;
      const imgUrl = await uploadMedia(b.blob, "items");
      records.push({
        project_id: state.activeProjectId,
        folder_id: folderId,
        name: (b.name || `Zdjęcie #${i + 1}`).trim(),
        category: b.category || $("batch-category").value || "odzież",
        color: b.color || null,
        size: b.size || null,
        ean: b.ean || null,
        price: Number(b.price || 0),
        quantity: 1,
        status,
        return_deadline: deadline,
        tags: b.tags || [],
        notes: b.notes || null,
        ai_description: b.notes || null,
        image_url: imgUrl,
        sort_order: baseOrder + i
      });
    }

    const { error } = await sb.from("items").insert(records);
    if (error) throw error;

    state.batchItems = [];
    closeModal("modal-batch");
    showToast(`Zapisano ${records.length} zdjęć!`, "ok");
    if (folderId) state.activeFolderId = folderId;
    await loadProjectData();
    switchView("items");
  } catch (err) {
    showToast("Błąd zapisu: " + err.message, "err");
  } finally {
    btn.disabled = false;
  }
}

// ==================== RECEIPTS LIST, SCANNER & EDIT ====================
function renderReceipts() {
  const wrap = $("receipts-list");
  if (state.receipts.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">🧾</div>
        <div style="font-weight:800;color:var(--text-primary);margin-bottom:4px">Brak paragonów</div>
        <div style="font-size:13px">Wejdź w kafelek albo w <b>➕ Dodaj</b> i zeskanuj pierwszy paragon.</div>
      </div>`;
    return;
  }

  wrap.innerHTML = state.receipts
    .map((r) => {
      const fol = getFolderById(r.folder_id);
      const count = state.items.filter((i) => sameId(i.receipt_id, r.id)).length;
      const openCount = state.items.filter((i) => sameId(i.receipt_id, r.id) && i.status !== "zwrocone" && i.status !== "zostaje").length;
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
            <div>
              <div style="font-weight:800;font-size:16px">${esc(r.store_name)}</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">
                ${r.document_type === "faktura" ? "FV" : "Paragon"}${r.document_number ? " #" + esc(r.document_number) : ""} · ${r.purchase_date || ""} · ${count} poz.
              </div>
            </div>
            <div style="font-weight:900;font-size:15px">${fmtMoney(r.total_amount)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px">
            ${fol ? `<span class="badge dl-ok">${esc((fol.icon || "📁") + " " + fol.name)}</span>` : `<span class="badge dl-soon">Bez kafelka</span>`}
            ${openCount > 0 ? deadlineBadgeHTML(r.return_deadline, "do_zwrotu") : `<span class="badge st-zwrocone">Rozliczone</span>`}
            ${r.notes ? `<span class="badge dl-ok">${esc(r.notes)}</span>` : ""}
          </div>
          <div class="btn-row" style="margin-top:10px">
            ${r.image_url ? `<button class="btn-amber btn-sm" style="flex:1" data-view-rec="${r.id}">🧾 Pokaż kwit</button>` : ""}
            <button class="btn-secondary btn-sm" data-edit-rec="${r.id}">✏️ Edytuj / Kafelek</button>
            <button class="btn-secondary btn-sm" data-filter-rec="${r.id}">Rzeczy (${count})</button>
            <button class="btn-danger btn-sm" data-del-rec="${r.id}">Usuń</button>
          </div>
        </div>`;
    })
    .join("");

  wrap.querySelectorAll("[data-view-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.viewRec);
      if (r?.image_url) openImageViewer(r.image_url, `${r.store_name} · ${r.purchase_date || ""}`);
    });
  });

  wrap.querySelectorAll("[data-edit-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.editRec);
      if (r) openEditReceiptModal(r);
    });
  });

  wrap.querySelectorAll("[data-filter-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.filterRec);
      if (!r) return;
      const linkedItem = state.items.find((i) => sameId(i.receipt_id, r.id));
      const targetFid = r.folder_id || linkedItem?.folder_id || UNFILED_FOLDER_ID;
      enterFolder(targetFid);
      state.search = r.store_name;
      $("search-input").value = r.store_name;
      switchView("items");
      renderItems();
    });
  });

  wrap.querySelectorAll("[data-del-rec]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Usunąć ten paragon?")) return;
      const { error } = await sb.from("receipts").delete().eq("id", btn.dataset.delRec);
      if (error) return showToast(error.message, "err");
      showToast("Paragon usunięty", "ok");
      await loadProjectData();
    });
  });
}

function addScanItemRow(item = {}) {
  const container = $("scan-items-container");
  const row = document.createElement("div");
  row.className = "scan-item-row";
  row.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <input type="checkbox" class="si-keep" checked style="width:18px;height:18px;accent-color:var(--accent)" />
      <input class="form-input si-name" style="padding:7px 9px;font-size:13.5px" value="${esc(item.name || "")}" placeholder="Nazwa pozycji" />
    </div>
    <div class="grid-3">
      <input class="form-input si-price" type="number" step="0.01" style="padding:6px 8px;font-size:12.5px" value="${item.price ?? 0}" placeholder="Cena" />
      <input class="form-input si-qty" type="number" min="1" style="padding:6px 8px;font-size:12.5px" value="${item.quantity || 1}" placeholder="Ilość" />
      <input class="form-input si-size" style="padding:6px 8px;font-size:12.5px" value="${esc(item.size || "")}" placeholder="Rozmiar" />
    </div>
    <input type="hidden" class="si-cat" value="${esc(item.category || "odzież")}" />
    <input type="hidden" class="si-color" value="${esc(item.color || "")}" />
    <input type="hidden" class="si-ean" value="${esc(item.ean || "")}" />
  `;
  container.appendChild(row);
}

async function handleReceiptPhotoSelected(file, useAI) {
  if (!file) return;
  state.pendingReceiptBlob = null;
  state.pendingReceiptRawAi = null;

  openModal("modal-receipt-review");
  $("rec-edit-id").value = "";
  $("rec-scan-items-section").classList.remove("hidden");
  $("rec-edit-sync-items-wrap").classList.add("hidden");
  $("btn-save-receipt").textContent = "💾 Zapisz paragon i pozycje";
  $("receipt-modal-title").textContent = useAI ? "🧾 Skan paragonu AI" : "✍️ Nowy paragon";
  $("form-receipt-save").classList.add("hidden");
  $("receipt-review-loader").classList.remove("hidden");
  $("receipt-loader-msg").textContent = useAI ? "Kompresuję zdjęcie i odpalam AI…" : "Przygotowuję zdjęcie…";

  try {
    const { blob, base64, dataUrl } = await compressImage(file, 1400, 0.8);
    state.pendingReceiptBlob = blob;
    $("rec-preview-img").src = dataUrl;
    $("rec-preview-wrap").classList.remove("hidden");
    $("rec-manual-photo-row").classList.add("hidden");

    const projDays = getActiveProject()?.default_return_days || 30;
    const activeFol = state.activeFolderId === UNFILED_FOLDER_ID ? null : getFolderById(state.activeFolderId);
    let parsed = {
      store_name: activeFol?.name || "",
      purchase_date: todayISO(),
      document_type: "paragon",
      document_number: "",
      total_amount: 0,
      suggested_return_days: projDays,
      items: []
    };

    if (useAI) {
      $("receipt-loader-msg").textContent = "AI odczytuje sklep, pozycje i ceny…";
      const resp = await callAI({ action: "scan_receipt", imageBase64: base64, defaultReturnDays: projDays });
      parsed = resp.data || parsed;
      state.pendingReceiptRawAi = parsed;
    }

    $("rec-store").value = parsed.store_name || activeFol?.name || "";
    $("rec-type").value = parsed.document_type === "faktura" ? "faktura" : "paragon";
    const pDate = parsed.purchase_date || todayISO();
    $("rec-date").value = pDate;
    $("rec-deadline").value = addDaysISO(pDate, parsed.suggested_return_days || projDays);
    $("rec-total").value = parsed.total_amount ?? 0;
    $("rec-number").value = parsed.document_number || "";
    $("rec-notes").value = "";

    const matchedFol = activeFol || state.folders.find(
      (f) => parsed.store_name && f.name.toLowerCase() === parsed.store_name.toLowerCase()
    );
    populateFolderDropdown($("rec-folder-select"), matchedFol?.id || "");
    if (parsed.store_name && !matchedFol) {
      const opt = document.createElement("option");
      opt.value = "__AUTO_CREATE__";
      opt.textContent = `✨ Utwórz nowy kafelek: "${parsed.store_name}"`;
      $("rec-folder-select").insertBefore(opt, $("rec-folder-select").children[1]);
      $("rec-folder-select").value = "__AUTO_CREATE__";
    }

    $("scan-items-container").innerHTML = "";
    const items = Array.isArray(parsed.items) && parsed.items.length ? parsed.items : [{ name: "", price: 0, quantity: 1 }];
    items.forEach(addScanItemRow);

    $("receipt-review-loader").classList.add("hidden");
    $("form-receipt-save").classList.remove("hidden");
    if (useAI) showToast(`Odczytano ${items.length} poz. (${parsed.store_name || "paragon"})`, "ok");
  } catch (err) {
    closeModal("modal-receipt-review");
    showToast(err.message, "err");
  }
}

function openManualReceiptModal() {
  state.pendingReceiptBlob = null;
  state.pendingReceiptRawAi = null;
  const projDays = getActiveProject()?.default_return_days || 30;
  const activeFol = state.activeFolderId === UNFILED_FOLDER_ID ? null : getFolderById(state.activeFolderId);

  $("rec-edit-id").value = "";
  $("rec-scan-items-section").classList.remove("hidden");
  $("rec-edit-sync-items-wrap").classList.add("hidden");
  $("btn-save-receipt").textContent = "💾 Zapisz paragon i pozycje";
  $("receipt-modal-title").textContent = "✍️ Nowy paragon (ręcznie)";
  $("receipt-review-loader").classList.add("hidden");
  $("form-receipt-save").classList.remove("hidden");
  $("rec-preview-wrap").classList.add("hidden");
  $("rec-manual-photo-row").classList.remove("hidden");
  $("rec-store").value = activeFol?.name || "";
  $("rec-type").value = "paragon";
  $("rec-date").value = todayISO();
  $("rec-deadline").value = addDaysISO(todayISO(), projDays);
  $("rec-total").value = "";
  $("rec-number").value = "";
  $("rec-notes").value = "";
  populateFolderDropdown($("rec-folder-select"), activeFol?.id || "");
  $("scan-items-container").innerHTML = "";
  addScanItemRow({ name: "", price: 0, quantity: 1 });
  openModal("modal-receipt-review");
}

function openEditReceiptModal(rec) {
  if (!rec) return;
  state.pendingReceiptBlob = null;
  state.pendingReceiptRawAi = null;

  $("rec-edit-id").value = rec.id;
  $("rec-scan-items-section").classList.add("hidden");
  $("rec-edit-sync-items-wrap").classList.remove("hidden");
  $("rec-edit-sync-items").checked = true;
  $("btn-save-receipt").textContent = "💾 Zapisz zmiany paragonu";
  $("receipt-modal-title").textContent = "✏️ Edytuj paragon / kafelek";
  $("receipt-review-loader").classList.add("hidden");
  $("form-receipt-save").classList.remove("hidden");
  $("rec-manual-photo-row").classList.remove("hidden");

  if (rec.image_url) {
    $("rec-preview-img").src = rec.image_url;
    $("rec-preview-wrap").classList.remove("hidden");
  } else {
    $("rec-preview-wrap").classList.add("hidden");
  }

  $("rec-store").value = rec.store_name || "";
  $("rec-type").value = rec.document_type === "faktura" ? "faktura" : "paragon";
  $("rec-date").value = rec.purchase_date || "";
  $("rec-deadline").value = rec.return_deadline || "";
  $("rec-total").value = rec.total_amount ?? 0;
  $("rec-number").value = rec.document_number || "";
  $("rec-notes").value = rec.notes || "";
  populateFolderDropdown($("rec-folder-select"), rec.folder_id || "");
  openModal("modal-receipt-review");
}

// ==================== ITEM ADD / EDIT MODAL ====================
function setItemStatusChip(status) {
  $("item-status").value = status;
  $("item-status-chips").querySelectorAll(".status-chip").forEach((c) => {
    c.classList.toggle("selected", c.dataset.st === status);
  });
}

function populateReceiptDropdown(selectedId = "") {
  const sel = $("item-receipt-select");
  sel.innerHTML =
    `<option value="">— Brak przypisanego paragonu —</option>` +
    state.receipts
      .map((r) => `<option value="${r.id}">${esc(r.store_name)} · ${r.purchase_date || ""} (${fmtMoney(r.total_amount)})</option>`)
      .join("");
  sel.value = selectedId || "";
  updateLinkedReceiptButton();
}

function updateLinkedReceiptButton() {
  const rec = getReceiptById($("item-receipt-select").value);
  $("item-linked-receipt-box").classList.toggle("hidden", !rec?.image_url);
}

function openItemModal(item = null, prefillEan = "") {
  state.pendingItemBlob = null;
  state.pendingItemAiDesc = item?.ai_description || "";

  $("item-modal-title").textContent = item ? "Edytuj rzecz" : "Dodaj rzecz";
  $("item-id").value = item?.id || "";
  $("item-name").value = item?.name || "";
  $("item-price").value = item?.price ?? 0;
  $("item-qty").value = item?.quantity || 1;
  $("item-size").value = item?.size || "";
  $("item-category").value = item?.category || "odzież";
  $("item-color").value = item?.color || "";
  $("item-ean").value = item?.ean || prefillEan || "";
  const projDays = getActiveProject()?.default_return_days || 30;
  $("item-deadline").value = item?.return_deadline || (item ? "" : addDaysISO(todayISO(), projDays));
  $("item-tags").value = (item?.tags || []).join(", ");
  $("item-notes").value = item?.notes || item?.ai_description || "";
  setItemStatusChip(item?.status || "kupione");
  populateFolderDropdown($("item-folder-select"), item ? item.folder_id || "" : state.activeFolderId || "");
  populateReceiptDropdown(item?.receipt_id || "");

  if (item?.image_url) {
    $("item-preview-img").src = item.image_url;
    $("item-preview-wrap").classList.remove("hidden");
  } else {
    $("item-preview-wrap").classList.add("hidden");
  }

  $("btn-delete-item").classList.toggle("hidden", !item);
  $("item-ai-loading").classList.add("hidden");
  openModal("modal-item");
}

async function handleItemPhotoSelected(file) {
  if (!file) return;
  try {
    const { blob, base64, dataUrl } = await compressImage(file, 950, 0.74);
    state.pendingItemBlob = blob;
    $("item-preview-img").src = dataUrl;
    $("item-preview-wrap").classList.remove("hidden");

    if (!state.pin) {
      showToast("Zdjęcie dodane (odblokuj 🔒 PIN w menu, żeby włączyć Auto-tag AI)");
      return;
    }

    $("item-ai-loading").classList.remove("hidden");
    const fol = getFolderById($("item-folder-select").value);
    const resp = await callAI({ action: "tag_item", imageBase64: base64, folderName: fol?.name || "" });
    const d = resp.data || {};
    if (d.name && !$("item-name").value.trim()) $("item-name").value = d.name;
    if (d.category) $("item-category").value = d.category;
    if (d.color && !$("item-color").value.trim()) $("item-color").value = d.color;
    if (d.size && !$("item-size").value.trim()) $("item-size").value = d.size;
    if (d.ean && !$("item-ean").value.trim()) $("item-ean").value = d.ean;
    if (Array.isArray(d.tags) && d.tags.length) $("item-tags").value = d.tags.join(", ");
    if (d.ai_description) {
      state.pendingItemAiDesc = d.ai_description;
      if (!$("item-notes").value.trim()) $("item-notes").value = d.ai_description;
    }
    showToast("AI opisało i otagowało przedmiot!", "ok");
  } catch (err) {
    showToast(err.message, "err");
  } finally {
    $("item-ai-loading").classList.add("hidden");
  }
}

// ==================== AI VISUAL SEARCH ====================
async function handleFindPhotoSelected(file) {
  if (!file) return;
  const out = $("find-results");
  if (state.items.length === 0) {
    out.innerHTML = `<div class="card" style="color:var(--text-secondary)">W aktywnym projekcie nie ma jeszcze żadnych rzeczy do przeszukania.</div>`;
    return;
  }

  out.innerHTML = `<div class="loader-box"><div class="spinner"></div>AI porównuje zdjęcie z zakupami w projekcie…</div>`;

  try {
    const { base64, dataUrl } = await compressImage(file, 900, 0.72);
    const candidates = state.items.map((it) => {
      const rec = getReceiptById(it.receipt_id);
      const fol = getFolderById(it.folder_id);
      return {
        id: it.id,
        name: it.name,
        folder: fol?.name || "",
        category: it.category,
        color: it.color,
        size: it.size,
        price: it.price,
        tags: it.tags || [],
        desc: it.ai_description || it.notes || "",
        store: rec?.store_name || ""
      };
    });

    const resp = await callAI({ action: "find_item", imageBase64: base64, candidates });
    const d = resp.data || {};
    const matches = Array.isArray(d.matches) ? d.matches : [];

    let html = `
      <div class="card" style="display:flex;gap:10px;align-items:center">
        <img src="${dataUrl}" style="width:56px;height:56px;object-fit:cover;border-radius:10px" />
        <div>
          <div style="font-size:11px;color:var(--accent);font-weight:800;text-transform:uppercase">AI rozpoznało:</div>
          <div style="font-size:13.5px;font-weight:700">${esc(d.detected_summary || "Przedmiot ze zdjęcia")}</div>
        </div>
      </div>`;

    if (matches.length === 0) {
      html += `<div class="card" style="text-align:center;color:var(--text-secondary)">Nie znaleziono pewnego dopasowania w tym projekcie. Sprawdź inny projekt albo zeskanuj kod EAN.</div>`;
    } else {
      html += matches
        .map((m) => {
          const it = state.items.find((x) => sameId(x.id, m.item_id));
          if (!it) return "";
          const rec = getReceiptById(it.receipt_id);
          const fol = getFolderById(it.folder_id);
          const dl = it.return_deadline || rec?.return_deadline;
          const thumb = it.image_url
            ? `<img src="${esc(it.image_url)}" style="width:54px;height:54px;object-fit:cover;border-radius:10px;flex-shrink:0" />`
            : "";

          return `
            <div class="match-card">
              <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:8px">
                ${thumb}
                <div style="flex:1;min-width:0">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
                    <strong style="font-size:15px">${esc(it.name)}</strong>
                    <span class="confidence-pill">${m.confidence || 0}%</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-secondary)">${esc(m.reason || "")}</div>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">
                <span class="badge st-${it.status}">${STATUS_LABELS[it.status]}</span>
                ${fol ? `<span class="badge dl-ok">${esc((fol.icon || "📁") + " " + fol.name)}</span>` : ""}
                ${rec ? `<span class="badge dl-ok">🏬 ${esc(rec.store_name)}</span>` : ""}
                <span class="badge dl-ok">${fmtMoney(it.price)}</span>
                ${deadlineBadgeHTML(dl, it.status)}
              </div>
              <div class="btn-row">
                <button class="btn-primary btn-sm" style="flex:1" data-match-detail="${it.id}">👁️ Szczegóły</button>
                ${rec?.image_url ? `<button class="btn-amber btn-sm" data-match-rec="${rec.id}">🧾 Paragon</button>` : ""}
                <button class="btn-success btn-sm" data-match-ret="${it.id}">✓ Zwrócone</button>
                <button class="btn-secondary btn-sm" data-match-edit="${it.id}">✏️ Edytuj</button>
              </div>
            </div>`;
        })
        .join("");
    }

    out.innerHTML = html;

    out.querySelectorAll("[data-match-detail]").forEach((b) =>
      b.addEventListener("click", () => openDetailModal(b.dataset.matchDetail))
    );
    out.querySelectorAll("[data-match-rec]").forEach((b) =>
      b.addEventListener("click", () => {
        const r = getReceiptById(b.dataset.matchRec);
        if (r?.image_url) openImageViewer(r.image_url, `${r.store_name} · ${r.purchase_date || ""}`);
      })
    );
    out.querySelectorAll("[data-match-ret]").forEach((b) =>
      b.addEventListener("click", async () => {
        const { error } = await sb.from("items").update({ status: "zwrocone" }).eq("id", b.dataset.matchRet);
        if (error) return showToast(error.message, "err");
        showToast("Oznaczono jako ZWRÓCONE!", "ok");
        await loadProjectData();
      })
    );
    out.querySelectorAll("[data-match-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        const it = state.items.find((x) => sameId(x.id, b.dataset.matchEdit));
        if (it) openItemModal(it);
      })
    );
  } catch (err) {
    out.innerHTML = `<div class="card" style="color:var(--danger)">Błąd: ${esc(err.message)}</div>`;
  }
}

// ==================== SHARING (ITEM / ITEMS / FOLDER / PROJECT WITH PHOTOS) ====================
async function createCloudShare({ title, shareType, folders = [], receipts = [], items = [], projectMeta = null }) {
  const shortId = "fb_" + Math.random().toString(36).slice(2, 10);
  const payload = {
    version: 2,
    project: projectMeta,
    folders,
    receipts,
    items
  };

  showToast("Tworzę link ze zdjęciami…");
  const { error } = await sb.from("shares").insert({
    id: shortId,
    title,
    share_type: shareType,
    payload
  });

  if (error) {
    showToast("Błąd udostępniania: " + error.message, "err");
    return;
  }

  state.currentShareUrl = `${window.location.origin}${window.location.pathname}?share=${shortId}`;
  $("share-modal-title").textContent = title;
  $("share-modal-desc").textContent = `Pakiet zawiera: ${folders.length} folderów, ${items.length} rzeczy, ${receipts.length} paragonów (wszystkie zdjęcia w komplecie).`;

  const qrBox = $("qr-container");
  qrBox.innerHTML = "";
  if (typeof window.qrcode === "function") {
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(state.currentShareUrl);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2 });
    } catch {
      qrBox.innerHTML = `<div style="color:#111;padding:16px;font-weight:700">Użyj przycisku Wyślij / Kopiuj link poniżej.</div>`;
    }
  }
  openModal("modal-share");
}

async function shareSingleItem(itemId) {
  const it = state.items.find((x) => sameId(x.id, itemId));
  if (!it) return;
  const fol = it.folder_id ? [getFolderById(it.folder_id)].filter(Boolean) : [];
  const rec = it.receipt_id ? [getReceiptById(it.receipt_id)].filter(Boolean) : [];
  await createCloudShare({
    title: `Rzecz: ${it.name}`,
    shareType: "item",
    folders: fol,
    receipts: rec,
    items: [it]
  });
}

async function shareSelectedItems() {
  const list = state.items.filter((i) => state.selectedIds.has(String(i.id)));
  if (!list.length) return;
  const folIds = new Set(list.map((i) => i.folder_id).filter(Boolean).map(String));
  const recIds = new Set(list.map((i) => i.receipt_id).filter(Boolean).map(String));
  await createCloudShare({
    title: `Pakiet rzeczy (${list.length} szt.)`,
    shareType: "items",
    folders: state.folders.filter((f) => folIds.has(String(f.id))),
    receipts: state.receipts.filter((r) => recIds.has(String(r.id))),
    items: list
  });
}

async function shareFolder(folderId) {
  const fol = getFolderById(folderId);
  if (!fol) return;
  const fItems = state.items.filter((i) => sameId(i.folder_id, folderId));
  const fReceipts = getReceiptsForFolder(folderId);
  await createCloudShare({
    title: `Folder: ${fol.name}`,
    shareType: "folder",
    folders: [fol],
    receipts: fReceipts,
    items: fItems
  });
}

async function shareEntireProject() {
  const proj = getActiveProject();
  if (!proj) return;
  await createCloudShare({
    title: `Projekt: ${proj.name}`,
    shareType: "project",
    projectMeta: {
      name: proj.name,
      client_name: proj.client_name,
      department: proj.department,
      default_return_days: proj.default_return_days,
      budget: proj.budget,
      color: proj.color || null
    },
    folders: state.folders,
    receipts: state.receipts,
    items: state.items
  });
}

async function checkIncomingShareLink() {
  const params = new URLSearchParams(window.location.search);
  const shareId = params.get("share");
  if (!shareId) return;

  const { data, error } = await sb.from("shares").select("*").eq("id", shareId).single();
  if (error || !data) {
    showToast("Nie znaleziono udostępnionego pakietu.", "err");
    return;
  }

  state.receivedShareData = data;
  const p = data.payload || {};
  const photosCount =
    (p.items || []).filter((i) => i.image_url).length +
    (p.receipts || []).filter((r) => r.image_url).length +
    (p.folders || []).filter((f) => f.image_url).length;

  $("receive-share-title").textContent = `📥 ${data.title}`;
  $("receive-share-summary").innerHTML = `
    <div><b>Foldery / kafelki:</b> ${(p.folders || []).length}</div>
    <div><b>Rzeczy:</b> ${(p.items || []).length}</div>
    <div><b>Paragony:</b> ${(p.receipts || []).length}</div>
    <div><b>Załączone zdjęcia:</b> ${photosCount}</div>
  `;
  openModal("modal-receive-share");
}

async function importPayloadIntoSupabase(payload, createNewProject) {
  let targetProjectId = state.activeProjectId;

  if (createNewProject || !targetProjectId) {
    const meta = payload.project || {};
    const { data: newProj, error: pErr } = await sb
      .from("projects")
      .insert({
        name: meta.name ? `${meta.name} (import)` : `Import ${todayISO()}`,
        client_name: meta.client_name || null,
        department: meta.department || "kostiumy",
        default_return_days: meta.default_return_days || 30,
        budget: meta.budget || null,
        color: meta.color || null
      })
      .select()
      .single();
    if (pErr) throw pErr;
    targetProjectId = newProj.id;
  }

  const folderMap = {};
  for (const f of payload.folders || []) {
    const { data: nf, error: fErr } = await sb
      .from("folders")
      .insert({
        project_id: targetProjectId,
        name: f.name,
        color: f.color || null,
        icon: f.icon || "📁",
        image_url: f.image_url || null,
        sort_order: f.sort_order || 0,
        notes: f.notes || null
      })
      .select()
      .single();
    if (!fErr && nf) folderMap[f.id] = nf.id;
  }

  const receiptMap = {};
  for (const r of payload.receipts || []) {
    const recIns = {
      project_id: targetProjectId,
      folder_id: r.folder_id ? folderMap[r.folder_id] || null : null,
      store_name: r.store_name || "Sklep",
      purchase_date: r.purchase_date || todayISO(),
      return_deadline: r.return_deadline || null,
      total_amount: Number(r.total_amount || 0),
      document_type: r.document_type || "paragon",
      document_number: r.document_number || null,
      image_url: r.image_url || null,
      notes: r.notes || null
    };
    const { data: nr, error: rErr } = await sb.from("receipts").insert(recIns).select().single();
    if (!rErr && nr) receiptMap[r.id] = nr.id;
  }

  const itemsBatch = (payload.items || []).map((it, idx) => ({
    project_id: targetProjectId,
    folder_id: it.folder_id ? folderMap[it.folder_id] || null : null,
    receipt_id: it.receipt_id ? receiptMap[it.receipt_id] || null : null,
    name: it.name || "Przedmiot",
    category: it.category || "odzież",
    color: it.color || null,
    size: it.size || null,
    ean: it.ean || null,
    price: Number(it.price || 0),
    quantity: Number(it.quantity || 1),
    status: it.status || "kupione",
    return_deadline: it.return_deadline || null,
    tags: Array.isArray(it.tags) ? it.tags : [],
    ai_description: it.ai_description || null,
    image_url: it.image_url || null,
    notes: it.notes || null,
    sort_order: it.sort_order ?? idx
  }));

  if (itemsBatch.length) {
    const { error: iErr } = await sb.from("items").insert(itemsBatch);
    if (iErr) throw iErr;
  }

  state.activeProjectId = targetProjectId;
  localStorage.setItem("fb_zwroty_project_id", targetProjectId);
  await loadProjects();
}

// ==================== EXPORTS WITH PHOTOS (ZIP + CSV + JSON) ====================
function buildCsvString() {
  const proj = getActiveProject();
  const headers = [
    "Projekt", "Folder", "Status", "Przedmiot", "Kategoria", "Kolor", "Rozmiar", "EAN",
    "Ilość", "Cena jedn. (zł)", "Wartość (zł)", "Sklep", "Typ dok.", "Nr dok.",
    "Data zakupu", "Termin zwrotu", "Notatki", "Zdjęcie rzeczy", "Zdjęcie paragonu"
  ];
  const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = state.items.map((it) => {
    const rec = getReceiptById(it.receipt_id);
    const fol = getFolderById(it.folder_id);
    const qty = Number(it.quantity || 1);
    const price = Number(it.price || 0);
    return [
      proj?.name || "",
      fol?.name || "",
      STATUS_LABELS[it.status] || it.status,
      it.name,
      it.category || "",
      it.color || "",
      it.size || "",
      it.ean || "",
      qty,
      price.toFixed(2).replace(".", ","),
      (price * qty).toFixed(2).replace(".", ","),
      rec?.store_name || "",
      rec?.document_type || "",
      rec?.document_number || "",
      rec?.purchase_date || "",
      it.return_deadline || rec?.return_deadline || "",
      it.notes || it.ai_description || "",
      it.image_url || "",
      rec?.image_url || ""
    ]
      .map(csvCell)
      .join(";");
  });

  return "\uFEFF" + headers.map(csvCell).join(";") + "\n" + rows.join("\n");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportCSV() {
  const proj = getActiveProject();
  if (!proj || state.items.length === 0) return showToast("Brak pozycji do eksportu.", "err");
  const content = buildCsvString();
  downloadBlob(new Blob([content], { type: "text/csv;charset=utf-8;" }), `ZWROTY_${safeFile(proj.name)}_${todayISO()}.csv`);
  showToast("Pobrano plik CSV dla Excela!", "ok");
}

function exportJSON() {
  const proj = getActiveProject();
  if (!proj) return;
  const payload = {
    app: "ZWROTY-FILMBANDIT-v2",
    exportedAt: new Date().toISOString(),
    project: proj,
    folders: state.folders,
    receipts: state.receipts,
    items: state.items
  };
  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    `ZWROTY_KOPIA_${safeFile(proj.name)}_${todayISO()}.json`
  );
  showToast("Zapisano pełną kopię JSON!", "ok");
}

async function exportZipWithPhotos() {
  const proj = getActiveProject();
  if (!proj) return;
  if (typeof window.JSZip !== "function") {
    return showToast("Biblioteka ZIP jeszcze się ładuje — spróbuj za sekundę.", "err");
  }

  const btn = $("btn-export-zip");
  btn.disabled = true;
  $("zip-progress-wrap").classList.remove("hidden");
  $("zip-progress-text").textContent = "Przygotowuję paczkę ZIP…";
  $("zip-progress-fill").style.width = "5%";

  try {
    const zip = new window.JSZip();
    const imgItemsFolder = zip.folder("zdjecia_rzeczy");
    const imgRecFolder = zip.folder("zdjecia_paragonow");

    const itemFileMap = {};
    const recFileMap = {};

    const tasks = [];
    state.items.forEach((it, idx) => {
      if (it.image_url) {
        const fname = `${String(idx + 1).padStart(3, "0")}_${safeFile(it.name)}.jpg`;
        tasks.push({ type: "item", id: it.id, url: it.image_url, folder: imgItemsFolder, fname });
      }
    });
    state.receipts.forEach((r, idx) => {
      if (r.image_url) {
        const fname = `paragon_${String(idx + 1).padStart(3, "0")}_${safeFile(r.store_name)}_${r.purchase_date || ""}.jpg`;
        tasks.push({ type: "rec", id: r.id, url: r.image_url, folder: imgRecFolder, fname });
      }
    });

    let done = 0;
    for (const t of tasks) {
      $("zip-progress-text").textContent = `Pobieram zdjęcie ${done + 1} / ${tasks.length}…`;
      $("zip-progress-fill").style.width = `${Math.round(10 + (done / Math.max(1, tasks.length)) * 75)}%`;
      try {
        const resp = await fetch(t.url);
        if (resp.ok) {
          const blob = await resp.blob();
          t.folder.file(t.fname, blob);
          if (t.type === "item") itemFileMap[t.id] = `zdjecia_rzeczy/${t.fname}`;
          else recFileMap[t.id] = `zdjecia_paragonow/${t.fname}`;
        }
      } catch {}
      done++;
    }

    zip.file("rozliczenie.csv", buildCsvString());
    zip.file(
      "kopia_zapasowa.json",
      JSON.stringify({ app: "ZWROTY-FILMBANDIT-v2", exportedAt: new Date().toISOString(), project: proj, folders: state.folders, receipts: state.receipts, items: state.items }, null, 2)
    );

    const htmlRows = state.items
      .map((it) => {
        const fol = getFolderById(it.folder_id);
        const rec = getReceiptById(it.receipt_id);
        const imgSrc = itemFileMap[it.id] || it.image_url || "";
        const recSrc = rec ? recFileMap[rec.id] || rec.image_url || "" : "";
        return `
          <tr>
            <td>${imgSrc ? `<img src="${imgSrc}" style="width:70px;height:70px;object-fit:cover;border-radius:8px"/>` : "—"}</td>
            <td><b>${esc(it.name)}</b><br/><small>${esc(it.notes || it.ai_description || "")}</small></td>
            <td>${esc(fol?.name || "—")}</td>
            <td>${esc(STATUS_LABELS[it.status] || it.status)}</td>
            <td>${fmtMoney(Number(it.price || 0) * Number(it.quantity || 1))}</td>
            <td>${esc(rec?.store_name || "—")}<br/>${recSrc ? `<a href="${recSrc}" target="_blank">Otwórz paragon</a>` : ""}</td>
            <td>${esc(it.return_deadline || rec?.return_deadline || "—")}</td>
          </tr>`;
      })
      .join("");

    const catalogHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="UTF-8"><title>Katalog — ${esc(proj.name)}</title>
      <style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;padding:20px;color:#111}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:middle;font-size:13px}th{background:#f3f4f6}</style>
      </head><body><h1>ZWROTY — ${esc(proj.name)}</h1><p>Wygenerowano: ${todayISO()} · © 2027 Marcin Wojda</p>
      <table><thead><tr><th>Zdjęcie</th><th>Przedmiot</th><th>Folder</th><th>Status</th><th>Kwota</th><th>Paragon</th><th>Zwrot do</th></tr></thead>
      <tbody>${htmlRows}</tbody></table></body></html>`;
    zip.file("katalog_ze_zdjeciami.html", catalogHtml);

    $("zip-progress-text").textContent = "Kompresuję plik ZIP…";
    $("zip-progress-fill").style.width = "92%";
    const outBlob = await zip.generateAsync({ type: "blob" });
    $("zip-progress-fill").style.width = "100%";

    downloadBlob(outBlob, `ZWROTY_${safeFile(proj.name)}_${todayISO()}_ZE_ZDJECIAMI.zip`);
    showToast("Pobrano pełną paczkę ZIP ze zdjęciami!", "ok");
  } catch (err) {
    showToast("Błąd tworzenia ZIP: " + err.message, "err");
  } finally {
    btn.disabled = false;
    setTimeout(() => $("zip-progress-wrap").classList.add("hidden"), 2000);
  }
}

// ==================== EAN BARCODE SCANNER ====================
async function startEanScanner(mode) {
  state.eanMode = mode;
  openModal("modal-ean");
  try {
    if (state.eanScanner) await stopEanScanner();
    const formats = window.Html5QrcodeSupportedFormats
      ? [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.QR_CODE
        ]
      : undefined;

    state.eanScanner = new Html5Qrcode("ean-reader", formats ? { formatsToSupport: formats, verbose: false } : undefined);
    await state.eanScanner.start(
      { facingMode: "environment" },
      { fps: 12, qrbox: { width: 260, height: 140 } },
      async (decodedText) => {
        const code = decodedText.trim();
        await stopEanScanner();
        closeModal("modal-ean");
        handleEanScanned(code);
      },
      () => {}
    );
  } catch (err) {
    showToast("Nie udało się uruchomić aparatu: " + (err?.message || err), "err");
    closeModal("modal-ean");
  }
}

async function stopEanScanner() {
  if (!state.eanScanner) return;
  try {
    if (state.eanScanner.isScanning) await state.eanScanner.stop();
    await state.eanScanner.clear();
  } catch {}
  state.eanScanner = null;
}

function handleEanScanned(code) {
  if (state.eanMode === "fill_item") {
    $("item-ean").value = code;
    showToast(`Zeskanowano EAN: ${code}`, "ok");
    return;
  }
  if (state.eanMode === "search_input") {
    state.search = code;
    $("search-input").value = code;
    renderItems();
    showToast(`Szukam kodu: ${code}`, "ok");
    return;
  }
  const found = state.items.find((i) => (i.ean || "").trim() === code);
  if (found) {
    showToast(`Znaleziono: ${found.name}`, "ok");
    openDetailModal(found.id);
  } else if (confirm(`Nie ma kodu ${code} w tym projekcie.\nDodać nową rzecz z tym kodem EAN?`)) {
    openItemModal(null, code);
  }
}

// ==================== NAVIGATION ====================
function switchView(name) {
  closeAllMenus();
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(`view-${name}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-view="${name}"]`)?.classList.add("active");
}

// ==================== INIT & EVENT LISTENERS ====================
document.addEventListener("DOMContentLoaded", async () => {
  loadSettings();
  applyTheme();
  applyGridDensity();
  updatePinUI();

  if (deferredPwaPrompt) {
    $("btn-pwa-install")?.classList.remove("hidden");
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  // Dropdown menus triggers + outside click / Escape
  document.querySelectorAll(".menu-trigger").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu(btn.dataset.menu, btn);
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".menu-wrap")) closeAllMenus();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllMenus();
  });

  document.querySelectorAll(".dropdown-menu .menu-item").forEach((item) => {
    item.addEventListener("click", () => closeAllMenus());
  });

  await loadProjects();
  await checkIncomingShareLink();

  // Bottom dock navigation
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Modals close
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd && bd.id !== "modal-ean") bd.classList.remove("open");
    });
  });

  $("btn-close-ean").addEventListener("click", async () => {
    await stopEanScanner();
    closeModal("modal-ean");
  });
  $("btn-close-viewer").addEventListener("click", () => $("image-viewer").classList.remove("open"));
  $("image-viewer").addEventListener("click", (e) => {
    if (e.target === $("image-viewer")) $("image-viewer").classList.remove("open");
  });

  // Top menu buttons: Settings, Export, PIN
  $("btn-open-settings").addEventListener("click", () => {
    renderThemeCards();
    $("settings-pin-input").value = state.pin || "";
    checkAiStatus();
    openModal("modal-settings");
  });

  $("btn-save-settings-pin").addEventListener("click", () => {
    const v = $("settings-pin-input").value.trim();
    state.pin = v;
    if (v) localStorage.setItem(PIN_KEY, v);
    else localStorage.removeItem(PIN_KEY);
    updatePinUI();
    showToast(v ? "Zapisano PIN" : "Usunięto PIN", "ok");
  });

  $("btn-apply-palette-all").addEventListener("click", async () => {
    const pal = getCurrentThemeObj().palette;
    await Promise.all(
      state.folders.map((f, idx) => {
        const col = pal[idx % pal.length];
        f.color = col;
        return sb.from("folders").update({ color: col }).eq("id", f.id);
      })
    );
    renderFolders();
    showToast("Zaktualizowano kolory wszystkich kafelków!", "ok");
  });

  ["custom-bg", "custom-accent", "custom-accent-2"].forEach((id) => {
    $(id).addEventListener("input", () => {
      state.settings.customColors = {
        bg: $("custom-bg").value,
        accent: $("custom-accent").value,
        accent2: $("custom-accent-2").value
      };
      saveSettings();
      applyTheme();
    });
  });

  $("btn-reset-custom-colors").addEventListener("click", () => {
    state.settings.customColors = null;
    saveSettings();
    applyTheme();
    showToast("Przywrócono domyślne kolory motywu", "ok");
  });

  $("btn-open-export").addEventListener("click", () => openModal("modal-export"));
  $("btn-proj-export-zip")?.addEventListener("click", () => {
    openModal("modal-export");
    exportZipWithPhotos();
  });
  $("btn-proj-export-csv")?.addEventListener("click", exportCSV);
  $("btn-proj-export-json")?.addEventListener("click", () => openModal("modal-export"));
  $("btn-folders-export")?.addEventListener("click", () => openModal("modal-export"));
  $("btn-folder-export")?.addEventListener("click", () => openModal("modal-export"));
  $("btn-items-export")?.addEventListener("click", () => openModal("modal-export"));

  $("btn-export-zip").addEventListener("click", exportZipWithPhotos);
  $("btn-export-csv").addEventListener("click", exportCSV);
  $("btn-export-json").addEventListener("click", exportJSON);
  $("btn-import-json").addEventListener("click", () => {
    $("input-import-json").value = "";
    $("input-import-json").click();
  });
  $("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        await importPayloadIntoSupabase(parsed, true);
        closeModal("modal-export");
        showToast("Zaimportowano projekt z kopii JSON!", "ok");
      } catch (err) {
        showToast("Błąd pliku JSON: " + err.message, "err");
      }
    };
    reader.readAsText(file);
  });

  $("btn-pin-status").addEventListener("click", () => {
    state.pendingPinCallback = null;
    $("pin-input").value = state.pin || "";
    openModal("modal-pin");
    setTimeout(() => $("pin-input").focus(), 100);
  });

  $("form-pin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const candidatePin = $("pin-input").value.trim();
    if (!candidatePin) return;
    state.pin = candidatePin;
    try {
      await callAI({ action: "verify_pin" });
      localStorage.setItem(PIN_KEY, state.pin);
      updatePinUI();
      closeModal("modal-pin");
      showToast("Skaner AI odblokowany!", "ok");
      if (state.pendingPinCallback) {
        const cb = state.pendingPinCallback;
        state.pendingPinCallback = null;
        cb();
      }
    } catch (err) {
      state.pin = "";
      showToast(err.message, "err");
    }
  });

  // Project select, create, edit, delete, share
  $("project-select").addEventListener("change", async (e) => {
    state.activeProjectId = e.target.value;
    state.activeFolderId = "";
    state.selectedIds.clear();
    state.selectMode = false;
    setFolderReorderMode(false);
    setItemReorderMode(false);
    localStorage.setItem("fb_zwroty_project_id", state.activeProjectId);
    applyProjectColor();
    await loadProjectData();
  });

  $("btn-new-project").addEventListener("click", () => openProjectModal(null));
  $("btn-edit-project")?.addEventListener("click", () => {
    const p = getActiveProject();
    if (p) openProjectModal(p);
  });
  $("btn-share-project").addEventListener("click", shareEntireProject);

  $("form-project").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("proj-id").value;
    const payload = {
      name: $("proj-name").value.trim(),
      client_name: $("proj-client").value.trim() || null,
      department: $("proj-dept").value,
      default_return_days: Number($("proj-days").value || 30),
      budget: $("proj-budget").value ? Number($("proj-budget").value) : null,
      color: state.currentProjectColor || null
    };

    if (editId) {
      const { error } = await sb.from("projects").update(payload).eq("id", editId);
      if (error) return showToast("Błąd: " + error.message, "err");
      closeModal("modal-project");
      showToast(`Zapisano projekt „${payload.name}”`, "ok");
      await loadProjects();
    } else {
      const { data, error } = await sb.from("projects").insert(payload).select().single();
      if (error) return showToast("Błąd: " + error.message, "err");
      state.activeProjectId = data.id;
      state.activeFolderId = "";
      localStorage.setItem("fb_zwroty_project_id", data.id);
      closeModal("modal-project");
      $("form-project").reset();
      showToast(`Utworzono projekt „${data.name}”`, "ok");
      await loadProjects();
    }
  });

  $("btn-delete-project")?.addEventListener("click", async () => {
    const editId = $("proj-id").value;
    const proj = getActiveProject();
    if (!editId || !confirm(`Usunąć projekt „${proj?.name || ""}” z listy?`)) return;
    const { error } = await sb.from("projects").update({ archived: true }).eq("id", editId);
    if (error) return showToast("Błąd usuwania: " + error.message, "err");
    state.activeProjectId = "";
    state.activeFolderId = "";
    localStorage.removeItem("fb_zwroty_project_id");
    closeModal("modal-project");
    showToast("Projekt usunięty z listy", "ok");
    await loadProjects();
  });

  // Folder / Kafelki controls
  $("grid-slider").addEventListener("input", (e) => {
    state.settings.cols = Number(e.target.value);
    saveSettings();
    applyGridDensity();
  });

  $("btn-new-folder").addEventListener("click", () => openFolderModal(null));
  $("act-new-folder-from-add").addEventListener("click", () => openFolderModal(null));

  $("btn-toggle-folder-reorder").addEventListener("click", () => setFolderReorderMode(!state.folderReorderMode));
  $("btn-done-folder-reorder")?.addEventListener("click", () => setFolderReorderMode(false));

  $("btn-pick-share-folder")?.addEventListener("click", () => {
    openFolderPicker("📤 Wybierz kafelek do wysłania", (fid) => shareFolder(fid));
  });

  $("btn-pick-edit-folder")?.addEventListener("click", () => {
    openFolderPicker("✏️ Wybierz kafelek do edycji", (fid) => {
      const f = getFolderById(fid);
      if (f) openFolderModal(f);
    });
  });

  $("btn-exit-folder").addEventListener("click", exitFolder);

  $("btn-folder-edit").addEventListener("click", () => {
    const f = getFolderById(state.activeFolderId);
    if (f) openFolderModal(f);
  });
  $("btn-folder-share").addEventListener("click", () => {
    if (state.activeFolderId && state.activeFolderId !== UNFILED_FOLDER_ID) shareFolder(state.activeFolderId);
  });

  // Active folder main actions: Dodaj rzeczy + Paragony
  $("btn-folder-burst-camera")?.addEventListener("click", () => openBurstCamera(state.activeFolderId, false));
  $("btn-folder-batch-photos")?.addEventListener("click", () => {
    state.batchItems = [];
    openBatchModal(state.activeFolderId);
    $("input-batch-photos").value = "";
    $("input-batch-photos").click();
  });
  $("btn-folder-add-item")?.addEventListener("click", () => openItemModal(null));
  $("btn-folder-scan-receipt")?.addEventListener("click", () => {
    requirePin(() => {
      $("input-receipt-photo").value = "";
      $("input-receipt-photo").click();
    });
  });

  $("btn-folder-receipts")?.addEventListener("click", openFolderReceiptsModal);
  $("btn-fr-scan-ai")?.addEventListener("click", () => {
    closeModal("modal-folder-receipts");
    requirePin(() => {
      $("input-receipt-photo").value = "";
      $("input-receipt-photo").click();
    });
  });
  $("btn-fr-manual")?.addEventListener("click", () => {
    closeModal("modal-folder-receipts");
    openManualReceiptModal();
  });
  $("btn-fr-attach-existing")?.addEventListener("click", openAttachExistingReceiptPicker);

  $("btn-folder-pick-photo").addEventListener("click", () => {
    $("input-folder-photo").value = "";
    $("input-folder-photo").click();
  });
  $("input-folder-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, dataUrl } = await compressImage(file, 900, 0.76);
      state.pendingFolderBlob = blob;
      state.pendingFolderClearPhoto = false;
      $("folder-preview-img").src = dataUrl;
      $("folder-preview-wrap").classList.remove("hidden");
      $("btn-folder-clear-photo").classList.remove("hidden");
    } catch (err) {
      showToast(err.message, "err");
    }
  });
  $("btn-folder-clear-photo").addEventListener("click", () => {
    state.pendingFolderBlob = null;
    state.pendingFolderClearPhoto = true;
    $("folder-preview-wrap").classList.add("hidden");
    $("btn-folder-clear-photo").classList.add("hidden");
  });

  $("form-folder").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("folder-id").value;
    try {
      let imageUrl = undefined;
      if (state.pendingFolderBlob) imageUrl = await uploadMedia(state.pendingFolderBlob, "folders");
      else if (state.pendingFolderClearPhoto) imageUrl = null;

      const payload = {
        project_id: state.activeProjectId,
        name: $("folder-name").value.trim(),
        icon: $("folder-icon").value.trim() || "📁",
        color: state.currentFolderColor,
        notes: $("folder-notes").value.trim() || null
      };
      if (!editId) payload.sort_order = state.folders.length;
      if (imageUrl !== undefined) payload.image_url = imageUrl;

      let err;
      if (editId) ({ error: err } = await sb.from("folders").update(payload).eq("id", editId));
      else ({ error: err } = await sb.from("folders").insert(payload));
      if (err) throw err;

      closeModal("modal-folder");
      showToast(editId ? "Zapisano kafelek!" : "Dodano kafelek!", "ok");
      await loadProjectData();
      switchView("items");
    } catch (err) {
      showToast("Błąd folderu: " + err.message, "err");
    }
  });

  $("btn-delete-folder").addEventListener("click", async () => {
    const editId = $("folder-id").value;
    if (!editId || !confirm("Usunąć ten kafelek? (Rzeczy ze środka trafią do 'Bez folderu')")) return;
    const { error } = await sb.from("folders").delete().eq("id", editId);
    if (error) return showToast(error.message, "err");
    if (sameId(state.activeFolderId, editId)) state.activeFolderId = "";
    closeModal("modal-folder");
    showToast("Kafelek usunięty", "ok");
    await loadProjectData();
  });

  // Bulk select, select all & item reorder toggles
  $("btn-toggle-select").addEventListener("click", () => {
    state.selectMode = !state.selectMode;
    if (state.selectMode) {
      state.itemReorderMode = false;
      $("btn-toggle-item-reorder")?.classList.remove("active-toggle");
      $("item-reorder-banner")?.classList.add("hidden");
      showToast("Zaznacz rzeczy na liście");
    } else {
      state.selectedIds.clear();
    }
    renderItems();
    updateBulkBar();
  });

  $("btn-select-all-items")?.addEventListener("click", () => {
    const vis = getFilteredItems();
    if (!vis.length) return showToast("Brak rzeczy do zaznaczenia.", "err");
    state.itemReorderMode = false;
    $("btn-toggle-item-reorder")?.classList.remove("active-toggle");
    $("item-reorder-banner")?.classList.add("hidden");
    state.selectMode = true;
    state.selectedIds.clear();
    vis.forEach((i) => state.selectedIds.add(String(i.id)));
    renderItems();
    updateBulkBar();
    showToast(`Zaznaczono wszystko (${vis.length} szt.)`, "ok");
  });

  $("btn-toggle-item-reorder").addEventListener("click", () => setItemReorderMode(!state.itemReorderMode));
  $("btn-done-item-reorder")?.addEventListener("click", () => setItemReorderMode(false));

  $("btn-bulk-select-all").addEventListener("click", () => {
    const vis = getFilteredItems();
    const allSelected = vis.length > 0 && vis.every((i) => state.selectedIds.has(String(i.id)));
    if (allSelected) state.selectedIds.clear();
    else vis.forEach((i) => state.selectedIds.add(String(i.id)));
    renderItems();
    updateBulkBar();
  });

  $("btn-bulk-cancel").addEventListener("click", () => {
    state.selectMode = false;
    state.selectedIds.clear();
    renderItems();
    updateBulkBar();
  });

  $("btn-bulk-move").addEventListener("click", () => {
    openItemFolderTransferModal(Array.from(state.selectedIds), "move");
  });

  $("btn-bulk-copy")?.addEventListener("click", () => {
    openItemFolderTransferModal(Array.from(state.selectedIds), "copy");
  });

  $("btn-bulk-status").addEventListener("click", () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length) return;
    $("bulk-modal-title").textContent = `🏷️ Zmień status (${ids.length} szt.)`;
    $("bulk-modal-body").innerHTML = `
      <div class="btn-row" style="flex-direction:column">
        ${Object.entries(STATUS_LABELS).map(([k, label]) => `<button class="btn-secondary" data-st-target="${k}">${label}</button>`).join("")}
      </div>`;
    $("bulk-modal-body").querySelectorAll("[data-st-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const newSt = btn.dataset.stTarget;
        const { error } = await sb.from("items").update({ status: newSt }).in("id", ids);
        if (error) return showToast(error.message, "err");
        state.selectedIds.clear();
        state.selectMode = false;
        closeModal("modal-bulk-action");
        showToast(`Zmieniono status (${ids.length} szt.) → ${STATUS_LABELS[newSt]}`, "ok");
        await loadProjectData();
      });
    });
    openModal("modal-bulk-action");
  });

  $("btn-bulk-share").addEventListener("click", shareSelectedItems);

  $("btn-bulk-delete").addEventListener("click", async () => {
    const ids = Array.from(state.selectedIds);
    if (!ids.length || !confirm(`Usunąć zaznaczone rzeczy (${ids.length} szt.)?`)) return;
    const { error } = await sb.from("items").delete().in("id", ids);
    if (error) return showToast(error.message, "err");
    state.selectedIds.clear();
    state.selectMode = false;
    showToast(`Usunięto ${ids.length} rzeczy`, "ok");
    await loadProjectData();
  });

  // Burst camera listeners
  $("btn-quick-burst-camera")?.addEventListener("click", () => openBurstCamera(state.activeFolderId, false));
  $("act-burst-camera")?.addEventListener("click", () => openBurstCamera(state.activeFolderId, false));
  $("btn-batch-open-burst")?.addEventListener("click", () => {
    const targetFol = $("batch-folder-select").value || state.activeFolderId || "";
    closeModal("modal-batch");
    openBurstCamera(targetFol, true);
  });
  $("btn-burst-shutter")?.addEventListener("click", captureBurstFrame);
  $("btn-burst-done")?.addEventListener("click", finishBurstToBatch);
  $("btn-burst-close")?.addEventListener("click", () => {
    if (state.burstPhotos.length > 0 && !confirm(`Zamknąć aparat bez zapisania ${state.burstPhotos.length} zdjęć?`)) return;
    state.burstPhotos = [];
    stopBurstCamera();
  });
  $("btn-burst-fallback-cam")?.addEventListener("click", () => {
    $("input-burst-fallback").value = "";
    $("input-burst-fallback").click();
  });
  $("input-burst-fallback")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, base64, dataUrl } = await compressImage(file, 1000, 0.78);
      state.burstPhotos.push({
        id: "cam_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        blob,
        base64,
        dataUrl
      });
      renderBurstThumbs();
      showToast(`Dodano zdjęcie #${state.burstPhotos.length}`, "ok");
    } catch (err) {
      showToast(err.message, "err");
    }
  });
  const switchBurstToGallery = () => {
    const folId = state.burstTargetFolderId;
    if (state.burstPhotos.length > 0) finishBurstToBatch();
    else {
      stopBurstCamera();
      openBatchModal(folId);
    }
    $("input-batch-photos").value = "";
    $("input-batch-photos").click();
  };
  $("btn-burst-add-gal")?.addEventListener("click", switchBurstToGallery);
  $("btn-burst-fallback-gal")?.addEventListener("click", switchBurstToGallery);

  // Batch photos triggers
  const triggerBatchFlow = () => {
    state.batchItems = [];
    openBatchModal(state.activeFolderId);
    $("input-batch-photos").value = "";
    $("input-batch-photos").click();
  };
  $("btn-quick-batch-photos").addEventListener("click", triggerBatchFlow);
  $("act-batch-photos").addEventListener("click", triggerBatchFlow);
  $("btn-batch-add-more").addEventListener("click", () => {
    $("input-batch-photos").value = "";
    $("input-batch-photos").click();
  });
  $("input-batch-photos").addEventListener("change", (e) => addFilesToBatch(e.target.files));
  $("btn-batch-apply-text").addEventListener("click", applyBatchTextOrganize);
  $("btn-batch-ai-describe").addEventListener("click", runBatchAiDescribe);
  $("btn-batch-save-all").addEventListener("click", saveBatchItemsToCloud);

  // Detail modal listeners
  $("detail-photo-box").addEventListener("click", () => {
    const it = state.items.find((x) => sameId(x.id, state.currentDetailItemId));
    if (it?.image_url) openImageViewer(it.image_url, it.name);
  });

  $("detail-status-chips").querySelectorAll(".status-chip").forEach((chip) => {
    chip.addEventListener("click", async () => {
      const id = state.currentDetailItemId;
      if (!id) return;
      const newSt = chip.dataset.st;
      const { error } = await sb.from("items").update({ status: newSt }).eq("id", id);
      if (error) return showToast(error.message, "err");
      showToast(`Status: ${STATUS_LABELS[newSt]}`, "ok");
      await loadProjectData();
      openDetailModal(id);
    });
  });

  $("btn-detail-receipt").addEventListener("click", () => {
    const it = state.items.find((x) => sameId(x.id, state.currentDetailItemId));
    const rec = it ? getReceiptById(it.receipt_id) : null;
    if (rec?.image_url) openImageViewer(rec.image_url, `${rec.store_name} · ${rec.purchase_date || ""}`);
  });

  $("btn-detail-edit").addEventListener("click", () => {
    const it = state.items.find((x) => sameId(x.id, state.currentDetailItemId));
    closeModal("modal-detail");
    if (it) openItemModal(it);
  });

  $("btn-detail-share").addEventListener("click", () => {
    const id = state.currentDetailItemId;
    closeModal("modal-detail");
    if (id) shareSingleItem(id);
  });

  $("btn-detail-move")?.addEventListener("click", () => {
    const id = state.currentDetailItemId;
    closeModal("modal-detail");
    if (id) openItemFolderTransferModal([id], "move");
  });

  $("btn-detail-copy-folder")?.addEventListener("click", () => {
    const id = state.currentDetailItemId;
    closeModal("modal-detail");
    if (id) openItemFolderTransferModal([id], "copy");
  });

  $("btn-detail-copy").addEventListener("click", () => {
    const it = state.items.find((x) => sameId(x.id, state.currentDetailItemId));
    if (!it) return;
    const rec = getReceiptById(it.receipt_id);
    const fol = getFolderById(it.folder_id);
    const text = [
      it.name,
      `Status: ${STATUS_LABELS[it.status] || it.status}`,
      `Cena: ${fmtMoney(Number(it.price || 0) * Number(it.quantity || 1))}`,
      fol ? `Folder: ${fol.name}` : "",
      rec ? `Sklep: ${rec.store_name} (${rec.purchase_date || ""})` : "",
      it.size ? `Rozmiar: ${it.size}` : "",
      it.ean ? `EAN: ${it.ean}` : "",
      it.notes ? `Uwagi: ${it.notes}` : ""
    ].filter(Boolean).join("\n");
    copyText(text, "Skopiowano szczegóły rzeczy");
  });

  $("btn-detail-delete").addEventListener("click", async () => {
    const id = state.currentDetailItemId;
    if (!id || !confirm("Usunąć tę rzecz?")) return;
    const { error } = await sb.from("items").delete().eq("id", id);
    if (error) return showToast(error.message, "err");
    closeModal("modal-detail");
    showToast("Przedmiot usunięty", "ok");
    await loadProjectData();
  });

  // Share modal buttons
  $("btn-copy-share-link").addEventListener("click", () => copyText(state.currentShareUrl, "Skopiowano link ze zdjęciami!"));
  $("btn-native-share").addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: $("share-modal-title").textContent, url: state.currentShareUrl }); } catch {}
    } else {
      copyText(state.currentShareUrl, "Skopiowano link ze zdjęciami!");
    }
  });

  $("btn-import-share-new-proj").addEventListener("click", async () => {
    if (!state.receivedShareData?.payload) return;
    try {
      await importPayloadIntoSupabase(state.receivedShareData.payload, true);
      closeModal("modal-receive-share");
      history.replaceState(null, "", window.location.pathname);
      showToast("Zaimportowano jako nowy projekt ze zdjęciami!", "ok");
    } catch (err) {
      showToast("Błąd importu: " + err.message, "err");
    }
  });

  $("btn-import-share-current-proj").addEventListener("click", async () => {
    if (!state.receivedShareData?.payload) return;
    try {
      await importPayloadIntoSupabase(state.receivedShareData.payload, false);
      closeModal("modal-receive-share");
      history.replaceState(null, "", window.location.pathname);
      showToast("Dodano pakiet do aktualnego projektu!", "ok");
    } catch (err) {
      showToast("Błąd importu: " + err.message, "err");
    }
  });

  // Search & dropdown status filter
  $("status-filters").querySelectorAll(".menu-item[data-filter]").forEach((opt) => {
    opt.addEventListener("click", () => setStatusFilter(opt.dataset.filter));
  });

  $("btn-reset-filter")?.addEventListener("click", () => setStatusFilter("all"));

  $("search-input").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderItems();
  });
  $("btn-quick-ean-search").addEventListener("click", () => startEanScanner("search_input"));

  // Shop mode actions
  $("act-scan-receipt").addEventListener("click", () => {
    requirePin(() => {
      $("input-receipt-photo").value = "";
      $("input-receipt-photo").click();
    });
  });
  $("input-receipt-photo").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleReceiptPhotoSelected(file, true);
  });

  $("act-manual-receipt").addEventListener("click", openManualReceiptModal);
  $("btn-attach-manual-receipt-photo").addEventListener("click", () => {
    $("input-manual-receipt-photo").value = "";
    $("input-manual-receipt-photo").click();
  });
  $("input-manual-receipt-photo").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, dataUrl } = await compressImage(file, 1400, 0.8);
      state.pendingReceiptBlob = blob;
      $("rec-preview-img").src = dataUrl;
      $("rec-preview-wrap").classList.remove("hidden");
      showToast("Dodano zdjęcie paragonu", "ok");
    } catch (err) {
      showToast(err.message, "err");
    }
  });

  $("btn-add-scan-row").addEventListener("click", () => addScanItemRow({ name: "", price: 0, quantity: 1 }));

  $("form-receipt-save").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("rec-edit-id").value;
    const btn = $("btn-save-receipt");
    btn.disabled = true;
    btn.textContent = "Zapisuję…";
    try {
      let imageUrl = undefined;
      if (state.pendingReceiptBlob) imageUrl = await uploadMedia(state.pendingReceiptBlob, "receipts");

      let targetFolderId = $("rec-folder-select").value || null;
      if (targetFolderId === "__AUTO_CREATE__") {
        const pal = getCurrentThemeObj().palette;
        const { data: nf } = await sb
          .from("folders")
          .insert({
            project_id: state.activeProjectId,
            name: $("rec-store").value.trim() || "Sklep",
            icon: "🏬",
            color: pal[state.folders.length % pal.length],
            sort_order: state.folders.length
          })
          .select()
          .single();
        targetFolderId = nf?.id || null;
      }

      const recPayload = {
        project_id: state.activeProjectId,
        folder_id: targetFolderId,
        store_name: $("rec-store").value.trim(),
        document_type: $("rec-type").value,
        purchase_date: $("rec-date").value || todayISO(),
        return_deadline: $("rec-deadline").value || null,
        total_amount: Number($("rec-total").value || 0),
        document_number: $("rec-number").value.trim() || null,
        notes: $("rec-notes").value.trim() || null
      };
      if (imageUrl !== undefined) recPayload.image_url = imageUrl;

      if (editId) {
        const { error: upErr } = await sb.from("receipts").update(recPayload).eq("id", editId);
        if (upErr) throw upErr;

        if ($("rec-edit-sync-items")?.checked) {
          await sb.from("items").update({ folder_id: targetFolderId }).eq("receipt_id", editId);
        }

        closeModal("modal-receipt-review");
        showToast("Zapisano zmiany paragonu!", "ok");
        await loadProjectData();
      } else {
        recPayload.raw_ai_json = state.pendingReceiptRawAi;
        if (imageUrl === undefined) recPayload.image_url = null;

        const { data: rec, error: recErr } = await sb.from("receipts").insert(recPayload).select().single();
        if (recErr) throw recErr;

        const rows = Array.from($("scan-items-container").querySelectorAll(".scan-item-row"));
        const baseOrd = state.items.length;
        const itemsToInsert = rows
          .filter((r) => r.querySelector(".si-keep").checked && r.querySelector(".si-name").value.trim())
          .map((r, i) => ({
            project_id: state.activeProjectId,
            folder_id: targetFolderId,
            receipt_id: rec.id,
            name: r.querySelector(".si-name").value.trim(),
            price: Number(r.querySelector(".si-price").value || 0),
            quantity: Number(r.querySelector(".si-qty").value || 1),
            size: r.querySelector(".si-size").value.trim() || null,
            category: r.querySelector(".si-cat").value || "odzież",
            color: r.querySelector(".si-color").value || null,
            ean: r.querySelector(".si-ean").value || null,
            status: "kupione",
            return_deadline: recPayload.return_deadline,
            sort_order: baseOrd + i
          }));

        if (itemsToInsert.length > 0) {
          const { error: iErr } = await sb.from("items").insert(itemsToInsert);
          if (iErr) throw iErr;
        }

        closeModal("modal-receipt-review");
        showToast(`Zapisano paragon (${itemsToInsert.length} poz.)!`, "ok");
        if (targetFolderId) state.activeFolderId = targetFolderId;
        await loadProjectData();
        switchView("items");
      }
    } catch (err) {
      showToast("Błąd zapisu: " + err.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = editId ? "💾 Zapisz zmiany paragonu" : "💾 Zapisz paragon i pozycje";
    }
  });

  // Add item & edit item form
  $("act-add-item").addEventListener("click", () => openItemModal(null));
  $("act-scan-ean-lookup").addEventListener("click", () => startEanScanner("lookup"));

  $("item-status-chips").querySelectorAll(".status-chip").forEach((chip) => {
    chip.addEventListener("click", () => setItemStatusChip(chip.dataset.st));
  });

  $("item-receipt-select").addEventListener("change", () => {
    updateLinkedReceiptButton();
    const rec = getReceiptById($("item-receipt-select").value);
    if (rec?.return_deadline) $("item-deadline").value = rec.return_deadline;
  });

  $("btn-view-linked-receipt").addEventListener("click", () => {
    const rec = getReceiptById($("item-receipt-select").value);
    if (rec?.image_url) openImageViewer(rec.image_url, `${rec.store_name} · ${rec.purchase_date || ""}`);
  });

  $("btn-item-take-photo").addEventListener("click", () => {
    $("input-item-photo").value = "";
    $("input-item-photo").click();
  });
  $("input-item-photo").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleItemPhotoSelected(file);
  });
  $("btn-item-scan-ean").addEventListener("click", () => startEanScanner("fill_item"));

  $("form-item").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("item-id").value;
    try {
      let imageUrl = undefined;
      if (state.pendingItemBlob) imageUrl = await uploadMedia(state.pendingItemBlob, "items");

      const tagsArr = $("item-tags").value.split(",").map((t) => t.trim()).filter(Boolean);
      const selectedFolderId = $("item-folder-select").value || null;
      const payload = {
        project_id: state.activeProjectId,
        folder_id: selectedFolderId,
        receipt_id: $("item-receipt-select").value || null,
        name: $("item-name").value.trim(),
        status: $("item-status").value,
        price: Number($("item-price").value || 0),
        quantity: Number($("item-qty").value || 1),
        size: $("item-size").value.trim() || null,
        category: $("item-category").value,
        color: $("item-color").value.trim() || null,
        ean: $("item-ean").value.trim() || null,
        return_deadline: $("item-deadline").value || null,
        tags: tagsArr,
        notes: $("item-notes").value.trim() || null,
        ai_description: state.pendingItemAiDesc || null
      };
      if (!editId) payload.sort_order = state.items.length;
      if (imageUrl !== undefined) payload.image_url = imageUrl;

      let err;
      if (editId) ({ error: err } = await sb.from("items").update(payload).eq("id", editId));
      else ({ error: err } = await sb.from("items").insert(payload));
      if (err) throw err;

      closeModal("modal-item");
      showToast(editId ? "Zapisano zmiany!" : "Dodano przedmiot!", "ok");
      if (selectedFolderId) state.activeFolderId = selectedFolderId;
      await loadProjectData();
      switchView("items");
    } catch (err) {
      showToast("Błąd zapisu: " + err.message, "err");
    }
  });

  $("btn-delete-item").addEventListener("click", async () => {
    const editId = $("item-id").value;
    if (!editId || !confirm("Usunąć ten przedmiot?")) return;
    const { error } = await sb.from("items").delete().eq("id", editId);
    if (error) return showToast(error.message, "err");
    closeModal("modal-item");
    showToast("Przedmiot usunięty", "ok");
    await loadProjectData();
  });

  // Visual finder
  $("btn-find-by-photo").addEventListener("click", () => {
    requirePin(() => {
      $("input-find-photo").value = "";
      $("input-find-photo").click();
    });
  });
  $("input-find-photo").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleFindPhotoSelected(file);
  });
  $("btn-find-by-ean").addEventListener("click", () => startEanScanner("lookup"));

  // ==================== APP QR & PWA INSTALL MODAL ====================
  const appUrlClean = `${window.location.origin}${window.location.pathname}`;

  $("btn-pwa-install")?.addEventListener("click", async () => {
    if (!deferredPwaPrompt) return;
    deferredPwaPrompt.prompt();
    await deferredPwaPrompt.userChoice;
    deferredPwaPrompt = null;
    $("btn-pwa-install").classList.add("hidden");
  });

  const setInstallTab = (os) => {
    document.querySelectorAll(".install-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.installOs === os);
    });
    $("install-steps-ios")?.classList.toggle("hidden", os !== "ios");
    $("install-steps-android")?.classList.toggle("hidden", os !== "android");
  };

  document.querySelectorAll(".install-tab").forEach((tab) => {
    tab.addEventListener("click", () => setInstallTab(tab.dataset.installOs));
  });

  $("btn-open-app-qr")?.addEventListener("click", () => {
    const qrBox = $("app-qr-container");
    $("app-qr-url-label").textContent = appUrlClean.replace(/^https?:\/\//, "").replace(/\/$/, "");
    qrBox.innerHTML = "";
    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(appUrlClean);
        qr.make();
        qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2 });
      } catch {
        qrBox.innerHTML = `<div style="color:#111;padding:12px;font-weight:700">${esc(appUrlClean)}</div>`;
      }
    }
    const isAndroid = /android/i.test(navigator.userAgent);
    setInstallTab(isAndroid ? "android" : "ios");
    openModal("modal-app-qr");
  });

  $("btn-app-qr-copy")?.addEventListener("click", () => {
    copyText(appUrlClean, "Skopiowano link do aplikacji!");
  });

  $("btn-app-qr-share")?.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "ZWROTY — FILMBANDIT.STUDIO", url: appUrlClean });
      } catch {}
    } else {
      copyText(appUrlClean, "Skopiowano link do aplikacji!");
    }
  });
});