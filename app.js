// ========================================================
// ZWROTY — FILMBANDIT.STUDIO (Supabase + Gemini AI PWA)
// ========================================================
const SUPABASE_URL = "https://jmnsdixlspqjkgnctxgm.supabase.co";
const SUPABASE_KEY = "sb_publishable_gZeOOBP4n2Kj_eIbw-gzEA_H2tzaxT9";
const AI_ENDPOINT = "/.netlify/functions/ai";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const STATUS_LABELS = {
  kupione: "Kupione",
  na_planie: "Na planie",
  do_zwrotu: "Do zwrotu",
  zwrocone: "Zwrócone",
  zostaje: "Zostaje"
};

const state = {
  projects: [],
  activeProjectId: localStorage.getItem("fb_zwroty_project_id") || "",
  receipts: [],
  items: [],
  filter: "all",
  search: "",
  pin: localStorage.getItem("fb_zwroty_pin") || "",
  pendingPinCallback: null,
  // Temp upload blobs for modals
  pendingReceiptBlob: null,
  pendingReceiptRawAi: null,
  pendingItemBlob: null,
  pendingItemAiDesc: "",
  eanMode: null, // 'lookup' | 'fill_item' | 'search_input'
  eanScanner: null
};

// -------------------- UTILS --------------------
const $ = (id) => document.getElementById(id);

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

function openModal(id) { $(id).classList.add("open"); }
function closeModal(id) { $(id).classList.remove("open"); }

// Compress image file to JPEG Blob + Base64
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

// -------------------- PIN & AI PROXY --------------------
function updatePinUI() {
  const btn = $("btn-pin-status");
  if (state.pin) {
    btn.textContent = "🔓 AI OK";
    btn.classList.add("unlocked");
  } else {
    btn.textContent = "🔒 PIN";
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
    localStorage.removeItem("fb_zwroty_pin");
    updatePinUI();
    throw new Error("Niepoprawny PIN — wpisz ponownie.");
  }
  if (!res.ok || data.error) {
    throw new Error(data.error || `Błąd serwera AI (${res.status})`);
  }
  return data;
}

// -------------------- DATA LOADING --------------------
async function loadProjects() {
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .eq("archived", false)
    .order("created_at", { ascending: false });

  if (error) {
    showToast("Błąd połączenia z Supabase: " + error.message, "err");
    return;
  }

  state.projects = data || [];
  const sel = $("project-select");

  if (state.projects.length === 0) {
    // Auto-create starter project so user can test immediately
    const { data: created, error: cErr } = await sb
      .from("projects")
      .insert({ name: "Projekt testowy", department: "kostiumy", default_return_days: 30 })
      .select()
      .single();
    if (!cErr && created) {
      state.projects = [created];
    }
  }

  sel.innerHTML = state.projects
    .map((p) => `<option value="${p.id}">${esc(p.name)}${p.client_name ? " (" + esc(p.client_name) + ")" : ""}</option>`)
    .join("");

  if (!state.activeProjectId || !state.projects.some((p) => p.id === state.activeProjectId)) {
    state.activeProjectId = state.projects[0]?.id || "";
  }
  sel.value = state.activeProjectId;
  localStorage.setItem("fb_zwroty_project_id", state.activeProjectId);

  if (state.activeProjectId) {
    await loadProjectData();
  }
}

async function loadProjectData() {
  if (!state.activeProjectId) return;
  const [recRes, itemRes] = await Promise.all([
    sb.from("receipts").select("*").eq("project_id", state.activeProjectId).order("purchase_date", { ascending: false }),
    sb.from("items").select("*").eq("project_id", state.activeProjectId).order("created_at", { ascending: false })
  ]);

  if (recRes.error) showToast("Błąd paragonów: " + recRes.error.message, "err");
  if (itemRes.error) showToast("Błąd listy rzeczy: " + itemRes.error.message, "err");

  state.receipts = recRes.data || [];
  state.items = itemRes.data || [];

  renderStats();
  renderItems();
  renderReceipts();
}

function getActiveProject() {
  return state.projects.find((p) => p.id === state.activeProjectId);
}

function getReceiptById(id) {
  return state.receipts.find((r) => r.id === id);
}

// -------------------- RENDERING --------------------
function renderStats() {
  let spent = 0;
  let toReturn = 0;
  let returned = 0;
  let urgent = 0;

  for (const it of state.items) {
    const val = Number(it.price || 0) * Number(it.quantity || 1);
    spent += val;
    if (it.status === "zwrocone") {
      returned += val;
    } else if (it.status !== "zostaje") {
      if (it.status === "do_zwrotu" || it.status === "kupione" || it.status === "na_planie") {
        toReturn += val;
      }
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

function renderItems() {
  const wrap = $("items-list");
  const q = state.search.trim().toLowerCase();

  const filtered = state.items.filter((it) => {
    const rec = getReceiptById(it.receipt_id);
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
        rec?.store_name || ""
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">🎬</div>
        <div style="font-weight:700;color:#fff;margin-bottom:4px">Brak rzeczy w tym widoku</div>
        <div style="font-size:13px">Kliknij <b>➕ Dodaj</b> na dole, żeby zeskanować paragon lub dodać pierwszą rzecz.</div>
      </div>`;
    return;
  }

  wrap.innerHTML = filtered
    .map((it) => {
      const rec = getReceiptById(it.receipt_id);
      const dl = it.return_deadline || rec?.return_deadline;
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
        <div class="card item-card" data-item-id="${it.id}">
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
    card.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === card.dataset.itemId);
      if (item) openItemModal(item);
    });
  });
}

function renderReceipts() {
  const wrap = $("receipts-list");
  if (state.receipts.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="big-ico">🧾</div>
        <div style="font-weight:700;color:#fff;margin-bottom:4px">Brak paragonów</div>
        <div style="font-size:13px">Wejdź w <b>➕ Dodaj</b> i zeskanuj pierwszy paragon albo fakturę.</div>
      </div>`;
    return;
  }

  wrap.innerHTML = state.receipts
    .map((r) => {
      const count = state.items.filter((i) => i.receipt_id === r.id).length;
      const openCount = state.items.filter((i) => i.receipt_id === r.id && i.status !== "zwrocone" && i.status !== "zostaje").length;
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
            <div>
              <div style="font-weight:800;font-size:16px;color:#fff">${esc(r.store_name)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px">
                ${r.document_type === "faktura" ? "FV" : "Paragon"}${r.document_number ? " #" + esc(r.document_number) : ""} · ${r.purchase_date || ""} · ${count} poz.
              </div>
            </div>
            <div style="font-weight:800;font-size:15px;color:#fff">${fmtMoney(r.total_amount)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:9px">
            ${openCount > 0 ? deadlineBadgeHTML(r.return_deadline, "do_zwrotu") : `<span class="badge st-zwrocone">Rozliczone</span>`}
            ${r.notes ? `<span class="badge dl-ok">${esc(r.notes)}</span>` : ""}
          </div>
          <div class="btn-row" style="margin-top:11px">
            ${r.image_url ? `<button class="btn btn-amber btn-sm" style="flex:1" data-view-rec="${r.id}">🧾 Pokaż kwit</button>` : ""}
            <button class="btn btn-ghost btn-sm" data-filter-rec="${r.id}">Pokaż rzeczy (${count})</button>
            <button class="btn btn-danger-outline btn-sm" data-del-rec="${r.id}">Usuń</button>
          </div>
        </div>`;
    })
    .join("");

  wrap.querySelectorAll("[data-view-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.viewRec);
      if (r?.image_url) openReceiptViewer(r.image_url, `${r.store_name} · ${r.purchase_date || ""}`);
    });
  });

  wrap.querySelectorAll("[data-filter-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = getReceiptById(btn.dataset.filterRec);
      if (!r) return;
      state.search = r.store_name;
      $("search-input").value = r.store_name;
      switchView("items");
      renderItems();
    });
  });

  wrap.querySelectorAll("[data-del-rec]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Usunąć ten paragon? (Przypisane rzeczy zostaną bez paragonu)")) return;
      const { error } = await sb.from("receipts").delete().eq("id", btn.dataset.delRec);
      if (error) return showToast("Błąd usuwania: " + error.message, "err");
      showToast("Paragon usunięty", "ok");
      await loadProjectData();
    });
  });
}

function openReceiptViewer(url, title) {
  $("receipt-viewer-title").textContent = title || "Paragon";
  $("receipt-viewer-img").src = url;
  $("receipt-viewer").classList.add("open");
}

// -------------------- RECEIPT SCANNING & SAVING --------------------
function addScanItemRow(item = {}) {
  const container = $("scan-items-container");
  const row = document.createElement("div");
  row.className = "scan-item-row";
  row.innerHTML = `
    <div class="scan-item-head">
      <input type="checkbox" class="si-keep" checked />
      <input class="input si-name" style="padding:8px 10px;font-size:14px" value="${esc(item.name || "")}" placeholder="Nazwa pozycji" />
    </div>
    <div class="grid-3">
      <input class="input si-price" type="number" step="0.01" style="padding:7px 9px;font-size:13px" value="${item.price ?? 0}" placeholder="Cena" />
      <input class="input si-qty" type="number" min="1" style="padding:7px 9px;font-size:13px" value="${item.quantity || 1}" placeholder="Ilość" />
      <input class="input si-size" style="padding:7px 9px;font-size:13px" value="${esc(item.size || "")}" placeholder="Rozmiar" />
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
  $("receipt-modal-title").textContent = useAI ? "🧾 Skan paragonu AI" : "✍️ Nowy paragon";
  $("form-receipt-save").style.display = "none";
  $("receipt-review-loader").style.display = "block";
  $("receipt-loader-msg").textContent = useAI ? "Kompresuję zdjęcie i odpalam AI…" : "Przygotowuję zdjęcie…";

  try {
    const { blob, base64, dataUrl } = await compressImage(file, 1400, 0.8);
    state.pendingReceiptBlob = blob;
    $("rec-preview-img").src = dataUrl;
    $("rec-preview-wrap").style.display = "flex";
    $("rec-manual-photo-row").style.display = "none";

    const projDays = getActiveProject()?.default_return_days || 30;
    let parsed = {
      store_name: "",
      purchase_date: todayISO(),
      document_type: "paragon",
      document_number: "",
      total_amount: 0,
      suggested_return_days: projDays,
      items: []
    };

    if (useAI) {
      $("receipt-loader-msg").textContent = "Gemini AI odczytuje sklep, pozycje i ceny…";
      const resp = await callAI({
        action: "scan_receipt",
        imageBase64: base64,
        defaultReturnDays: projDays
      });
      parsed = resp.data || parsed;
      state.pendingReceiptRawAi = parsed;
    }

    $("rec-store").value = parsed.store_name || "";
    $("rec-type").value = parsed.document_type === "faktura" ? "faktura" : "paragon";
    const pDate = parsed.purchase_date || todayISO();
    $("rec-date").value = pDate;
    $("rec-deadline").value = addDaysISO(pDate, parsed.suggested_return_days || projDays);
    $("rec-total").value = parsed.total_amount ?? 0;
    $("rec-number").value = parsed.document_number || "";
    $("rec-notes").value = "";

    $("scan-items-container").innerHTML = "";
    const items = Array.isArray(parsed.items) && parsed.items.length ? parsed.items : [{ name: "", price: 0, quantity: 1 }];
    items.forEach(addScanItemRow);

    $("receipt-review-loader").style.display = "none";
    $("form-receipt-save").style.display = "block";
    if (useAI) showToast(`Odczytano ${items.length} poz. ze sklepu ${parsed.store_name || ""}`, "ok");
  } catch (err) {
    closeModal("modal-receipt-review");
    showToast(err.message, "err");
  }
}

function openManualReceiptModal() {
  state.pendingReceiptBlob = null;
  state.pendingReceiptRawAi = null;
  const projDays = getActiveProject()?.default_return_days || 30;
  $("receipt-modal-title").textContent = "✍️ Nowy paragon (ręcznie)";
  $("receipt-review-loader").style.display = "none";
  $("form-receipt-save").style.display = "block";
  $("rec-preview-wrap").style.display = "none";
  $("rec-manual-photo-row").style.display = "block";
  $("rec-store").value = "";
  $("rec-type").value = "paragon";
  $("rec-date").value = todayISO();
  $("rec-deadline").value = addDaysISO(todayISO(), projDays);
  $("rec-total").value = "";
  $("rec-number").value = "";
  $("rec-notes").value = "";
  $("scan-items-container").innerHTML = "";
  addScanItemRow({ name: "", price: 0, quantity: 1 });
  openModal("modal-receipt-review");
}

// -------------------- ITEM ADD / EDIT MODAL --------------------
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
      .map(
        (r) =>
          `<option value="${r.id}">${esc(r.store_name)} · ${r.purchase_date || ""} (${fmtMoney(r.total_amount)})</option>`
      )
      .join("");
  sel.value = selectedId || "";
  updateLinkedReceiptButton();
}

function updateLinkedReceiptButton() {
  const rec = getReceiptById($("item-receipt-select").value);
  $("item-linked-receipt-box").style.display = rec?.image_url ? "block" : "none";
}

function openItemModal(item = null, prefillEan = "") {
  state.pendingItemBlob = null;
  state.pendingItemAiDesc = item?.ai_description || "";

  $("item-modal-title").textContent = item ? "Szczegóły / Edycja" : "Dodaj rzecz";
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
  populateReceiptDropdown(item?.receipt_id || "");

  if (item?.image_url) {
    $("item-preview-img").src = item.image_url;
    $("item-preview-wrap").style.display = "flex";
  } else {
    $("item-preview-wrap").style.display = "none";
  }

  $("btn-delete-item").style.display = item ? "inline-flex" : "none";
  $("item-ai-loading").style.display = "none";
  openModal("modal-item");
}

async function handleItemPhotoSelected(file) {
  if (!file) return;
  try {
    const { blob, base64, dataUrl } = await compressImage(file, 950, 0.74);
    state.pendingItemBlob = blob;
    $("item-preview-img").src = dataUrl;
    $("item-preview-wrap").style.display = "flex";

    if (!state.pin) {
      showToast("Zdjęcie dodane (odblokuj PIN, żeby użyć Auto-tag AI)", "");
      return;
    }

    $("item-ai-loading").style.display = "block";
    const resp = await callAI({ action: "tag_item", imageBase64: base64 });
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
    $("item-ai-loading").style.display = "none";
  }
}

// -------------------- REVERSE VISUAL SEARCH --------------------
async function handleFindPhotoSelected(file) {
  if (!file) return;
  const out = $("find-results");
  if (state.items.length === 0) {
    out.innerHTML = `<div class="card" style="color:var(--muted)">W aktywnym projekcie nie ma jeszcze żadnych przedmiotów do przeszukania.</div>`;
    return;
  }

  out.innerHTML = `<div class="loader-box"><div class="spinner"></div>AI porównuje zdjęcie z zakupami w projekcie…</div>`;

  try {
    const { base64, dataUrl } = await compressImage(file, 900, 0.72);
    const candidates = state.items.map((it) => {
      const rec = getReceiptById(it.receipt_id);
      return {
        id: it.id,
        name: it.name,
        category: it.category,
        color: it.color,
        size: it.size,
        price: it.price,
        tags: it.tags || [],
        desc: it.ai_description || it.notes || "",
        store: rec?.store_name || ""
      };
    });

    const resp = await callAI({
      action: "find_item",
      imageBase64: base64,
      candidates
    });

    const d = resp.data || {};
    const matches = Array.isArray(d.matches) ? d.matches : [];

    let html = `
      <div class="card" style="display:flex;gap:10px;align-items:center">
        <img src="${dataUrl}" style="width:54px;height:54px;object-fit:cover;border-radius:9px" />
        <div>
          <div style="font-size:11px;color:var(--cyan);font-weight:800;text-transform:uppercase">AI rozpoznało:</div>
          <div style="font-size:13.5px;color:#fff">${esc(d.detected_summary || "Przedmiot ze zdjęcia")}</div>
        </div>
      </div>`;

    if (matches.length === 0) {
      html += `<div class="card" style="text-align:center;color:var(--muted)">Nie znaleziono pewnego dopasowania w tym projekcie. Sprawdź inny projekt albo zeskanuj kod EAN.</div>`;
    } else {
      html += matches
        .map((m) => {
          const it = state.items.find((x) => x.id === m.item_id);
          if (!it) return "";
          const rec = getReceiptById(it.receipt_id);
          const dl = it.return_deadline || rec?.return_deadline;
          return `
            <div class="match-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
                <strong style="font-size:15px;color:#fff">${esc(it.name)}</strong>
                <span class="confidence-pill">${m.confidence || 0}%</span>
              </div>
              <div style="font-size:12.5px;color:var(--muted);margin-bottom:6px">${esc(m.reason || "")}</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
                <span class="badge st-${it.status}">${STATUS_LABELS[it.status]}</span>
                ${rec ? `<span class="badge dl-ok">🏬 ${esc(rec.store_name)} · ${rec.purchase_date || ""}</span>` : ""}
                <span class="badge dl-ok">${fmtMoney(it.price)}</span>
                ${deadlineBadgeHTML(dl, it.status)}
              </div>
              <div class="btn-row">
                ${rec?.image_url ? `<button class="btn btn-amber btn-sm" style="flex:1" data-match-rec="${rec.id}">🧾 Pokaż paragon</button>` : ""}
                <button class="btn btn-green btn-sm" style="flex:1" data-match-ret="${it.id}">✓ Oznacz ZWRÓCONE</button>
                <button class="btn btn-ghost btn-sm" data-match-open="${it.id}">Edytuj</button>
              </div>
            </div>`;
        })
        .join("");
    }

    out.innerHTML = html;

    out.querySelectorAll("[data-match-rec]").forEach((b) =>
      b.addEventListener("click", () => {
        const r = getReceiptById(b.dataset.matchRec);
        if (r?.image_url) openReceiptViewer(r.image_url, `${r.store_name} · ${r.purchase_date || ""}`);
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

    out.querySelectorAll("[data-match-open]").forEach((b) =>
      b.addEventListener("click", () => {
        const it = state.items.find((x) => x.id === b.dataset.matchOpen);
        if (it) openItemModal(it);
      })
    );
  } catch (err) {
    out.innerHTML = `<div class="card" style="color:#fca5a5">Błąd: ${esc(err.message)}</div>`;
  }
}

// -------------------- EAN BARCODE SCANNER --------------------
async function startEanScanner(mode) {
  state.eanMode = mode;
  openModal("modal-ean");

  try {
    if (state.eanScanner) {
      await stopEanScanner();
    }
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
    if (state.eanScanner.isScanning) {
      await state.eanScanner.stop();
    }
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

  // Lookup mode (from Shop Mode or Find tab)
  const found = state.items.find((i) => (i.ean || "").trim() === code);
  if (found) {
    showToast(`Znaleziono: ${found.name}`, "ok");
    openItemModal(found);
  } else {
    if (confirm(`Nie ma jeszcze kodu ${code} w tym projekcie.\nDodać nową rzecz z tym kodem EAN?`)) {
      openItemModal(null, code);
    }
  }
}

// -------------------- CSV EXPORT (POLISH EXCEL) --------------------
function exportCSV() {
  const proj = getActiveProject();
  if (!proj || state.items.length === 0) {
    showToast("Brak pozycji do wyeksportowania.", "err");
    return;
  }

  const headers = [
    "Projekt",
    "Status",
    "Przedmiot",
    "Kategoria",
    "Kolor",
    "Rozmiar",
    "EAN",
    "Ilość",
    "Cena jedn. (zł)",
    "Wartość (zł)",
    "Sklep",
    "Typ dokumentu",
    "Nr dokumentu",
    "Data zakupu",
    "Termin zwrotu",
    "Notatki",
    "Zdjęcie rzeczy",
    "Zdjęcie paragonu"
  ];

  const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = state.items.map((it) => {
    const rec = getReceiptById(it.receipt_id);
    const qty = Number(it.quantity || 1);
    const price = Number(it.price || 0);
    return [
      proj.name,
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

  const content = "\uFEFF" + headers.map(csvCell).join(";") + "\n" + rows.join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = proj.name.replace(/[^a-z0-9ąćęłńóśźż_-]+/gi, "_");
  a.href = url;
  a.download = `ZWROTY_${safeName}_${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Wyeksportowano plik CSV dla Excela!", "ok");
}

// -------------------- NAVIGATION --------------------
function switchView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(`view-${name}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-view="${name}"]`)?.classList.add("active");
}

// -------------------- EVENT LISTENERS --------------------
document.addEventListener("DOMContentLoaded", () => {
  updatePinUI();
  loadProjects();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  // Bottom nav
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Close buttons
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  $("btn-close-ean").addEventListener("click", async () => {
    await stopEanScanner();
    closeModal("modal-ean");
  });

  $("btn-close-viewer").addEventListener("click", () => {
    $("receipt-viewer").classList.remove("open");
  });

  // Project select & new project
  $("project-select").addEventListener("change", async (e) => {
    state.activeProjectId = e.target.value;
    localStorage.setItem("fb_zwroty_project_id", state.activeProjectId);
    await loadProjectData();
  });

  $("btn-new-project").addEventListener("click", () => openModal("modal-project"));

  $("form-project").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: $("proj-name").value.trim(),
      client_name: $("proj-client").value.trim() || null,
      department: $("proj-dept").value,
      default_return_days: Number($("proj-days").value || 30),
      budget: $("proj-budget").value ? Number($("proj-budget").value) : null
    };
    const { data, error } = await sb.from("projects").insert(payload).select().single();
    if (error) return showToast("Błąd: " + error.message, "err");
    state.activeProjectId = data.id;
    localStorage.setItem("fb_zwroty_project_id", data.id);
    closeModal("modal-project");
    $("form-project").reset();
    showToast(`Utworzono projekt "${data.name}"`, "ok");
    await loadProjects();
  });

  // PIN button & form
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
      localStorage.setItem("fb_zwroty_pin", state.pin);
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

  // Export CSV
  $("btn-export-csv").addEventListener("click", exportCSV);

  // Filters & search
  $("status-filters").querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("status-filters").querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.filter = pill.dataset.filter;
      renderItems();
    });
  });

  $("search-input").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderItems();
  });

  $("btn-quick-ean-search").addEventListener("click", () => startEanScanner("search_input"));

  // Shop mode buttons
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
      $("rec-preview-wrap").style.display = "flex";
      showToast("Dodano zdjęcie paragonu", "ok");
    } catch (err) {
      showToast(err.message, "err");
    }
  });

  $("btn-add-scan-row").addEventListener("click", () => addScanItemRow({ name: "", price: 0, quantity: 1 }));

  // Save Receipt + Items
  $("form-receipt-save").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("btn-save-receipt");
    btn.disabled = true;
    btn.textContent = "Zapisuję w chmurze…";

    try {
      let imageUrl = null;
      if (state.pendingReceiptBlob) {
        imageUrl = await uploadMedia(state.pendingReceiptBlob, "receipts");
      }

      const recPayload = {
        project_id: state.activeProjectId,
        store_name: $("rec-store").value.trim(),
        document_type: $("rec-type").value,
        purchase_date: $("rec-date").value || todayISO(),
        return_deadline: $("rec-deadline").value || null,
        total_amount: Number($("rec-total").value || 0),
        document_number: $("rec-number").value.trim() || null,
        notes: $("rec-notes").value.trim() || null,
        image_url: imageUrl,
        raw_ai_json: state.pendingReceiptRawAi
      };

      const { data: rec, error: recErr } = await sb.from("receipts").insert(recPayload).select().single();
      if (recErr) throw recErr;

      const rows = Array.from($("scan-items-container").querySelectorAll(".scan-item-row"));
      const itemsToInsert = rows
        .filter((r) => r.querySelector(".si-keep").checked && r.querySelector(".si-name").value.trim())
        .map((r) => ({
          project_id: state.activeProjectId,
          receipt_id: rec.id,
          name: r.querySelector(".si-name").value.trim(),
          price: Number(r.querySelector(".si-price").value || 0),
          quantity: Number(r.querySelector(".si-qty").value || 1),
          size: r.querySelector(".si-size").value.trim() || null,
          category: r.querySelector(".si-cat").value || "odzież",
          color: r.querySelector(".si-color").value || null,
          ean: r.querySelector(".si-ean").value || null,
          status: "kupione",
          return_deadline: recPayload.return_deadline
        }));

      if (itemsToInsert.length > 0) {
        const { error: iErr } = await sb.from("items").insert(itemsToInsert);
        if (iErr) throw iErr;
      }

      closeModal("modal-receipt-review");
      showToast(`Zapisano paragon (${itemsToInsert.length} poz.)!`, "ok");
      await loadProjectData();
      switchView("items");
    } catch (err) {
      showToast("Błąd zapisu: " + err.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "💾 Zapisz paragon i pozycje";
    }
  });

  // Add item button & item modal controls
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
    if (rec?.image_url) openReceiptViewer(rec.image_url, `${rec.store_name} · ${rec.purchase_date || ""}`);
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

  // Save Item (Insert or Update)
  $("form-item").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("item-id").value;
    try {
      let imageUrl = undefined;
      if (state.pendingItemBlob) {
        imageUrl = await uploadMedia(state.pendingItemBlob, "items");
      }

      const tagsArr = $("item-tags")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        project_id: state.activeProjectId,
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
      if (imageUrl !== undefined) payload.image_url = imageUrl;

      let err;
      if (editId) {
        ({ error: err } = await sb.from("items").update(payload).eq("id", editId));
      } else {
        ({ error: err } = await sb.from("items").insert(payload));
      }
      if (err) throw err;

      closeModal("modal-item");
      showToast(editId ? "Zapisano zmiany!" : "Dodano przedmiot!", "ok");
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

  // Reverse visual search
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
});
