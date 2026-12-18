const SUPABASE_URL = "https://mrixfhlnwmjfbuggtanj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tIxGTY9z_odsz9Mx7godZw_w-a1aDVT";
const WORKER_URL = "https://erp-kariyer-radari-bridge.mehmethakankaya.workers.dev";
const ALLOWED_USER_ID = "fab986cf-49b7-4d90-ae42-ddecfee54542";
const VISIT_POPUP_STORAGE_KEY = "radar_visit_popup_enabled";
const APPLY_NOTE_POPUP_STORAGE_KEY = "radar_apply_note_popup_enabled";
const CALLBACK_META_STORAGE_KEY = "radar_callback_meta_v2";

const LINKEDIN_POST_EXCLUDE = 'NOT ("Senior" OR "Kıdemli" OR "Lead" OR "Müdür" OR "Director" OR "5+ yıl")';
const LINKEDIN_WEEKLY_POST_QUERIES = [
  `("SAP" OR "ERP" OR "İş Analisti") AND ("özgeçmiş" OR "ekip arkadaşı" OR "iş ilanı" OR "arıyoruz") ${LINKEDIN_POST_EXCLUDE}`,
  `("SAP" OR "ERP" OR "Uygulama Destek") AND ("yetiştirilmek üzere" OR "yeni mezun" OR "uzman yardımcısı" OR "junior") ${LINKEDIN_POST_EXCLUDE}`,
  `("Logo" OR "Nebim" OR "Mikro" OR "Netsis" OR "Canias" OR "IFS" OR "Odoo" OR "Uygulama Destek") AND ("arıyoruz" OR "özgeçmiş" OR "ekip arkadaşı" OR "iş ilanı" OR "yetiştirilmek üzere") ${LINKEDIN_POST_EXCLUDE}`,
  `("Detaysoft" OR "NTT DATA" OR "Solvia" OR "Renova" OR "MBIS" OR "Vektora" OR "KoçSistem") AND ("arıyoruz" OR "özgeçmiş" OR "iş ilanı" OR "yetiştirilmek") ${LINKEDIN_POST_EXCLUDE}`,
];
const LINKEDIN_WEEKLY_POST_URLS = LINKEDIN_WEEKLY_POST_QUERIES.map(
  (q) =>
    `https://www.linkedin.com/search/results/content/?datePosted=%22past-week%22&keywords=${encodeURIComponent(q)}&origin=FACETED_SEARCH&sortBy=%22date_posted%22`
);

const DEFAULT_APPROVED_KEYWORDS = [
  { keyword: "SAP", category: "erp" },
  { keyword: "SAP Business One", category: "erp" },
  { keyword: "SAP Software", category: "erp" },
  { keyword: "ERP", category: "erp" },
  { keyword: "Logo", category: "erp" },
  { keyword: "Netsis", category: "erp" },
  { keyword: "Canias", category: "erp" },
  { keyword: "IFS", category: "erp" },
  { keyword: "Mikro", category: "erp" },
  { keyword: "Odoo", category: "erp" },
  { keyword: "Microsoft Dynamics", category: "erp" },
  { keyword: "Nebim", category: "erp" },
  { keyword: "Workcube", category: "erp" },
  { keyword: "SAP MM", category: "erp" },
  { keyword: "SAP FI", category: "erp" },
  { keyword: "SAP SD", category: "erp" },
  { keyword: "ERP Danışmanı", category: "role" },
  { keyword: "SAP Danışmanı", category: "role" },
  { keyword: "SAP Consultant", category: "role" },
  { keyword: "Junior SAP", category: "role" },
  { keyword: "ERP Uzmanı", category: "role" },
  { keyword: "ERP İş Analisti", category: "role" },
  { keyword: "İş Analisti", category: "role" },
  { keyword: "BT İş Analisti", category: "role" },
  { keyword: "Business Analyst", category: "role" },
  { keyword: "Sistem Analisti", category: "role" },
  { keyword: "İş Uygulamaları", category: "role" },
  { keyword: "Süreç Geliştirme", category: "role" },
  { keyword: "Süreç Analisti", category: "role" },
  { keyword: "İş Analitiği", category: "role" },
  { keyword: "Veri Analisti", category: "role" },
  { keyword: "Data Analyst", category: "role" },
  { keyword: "Raporlama Uzmanı", category: "role" },
  { keyword: "İş Zekası", category: "role" },
  { keyword: "Power BI", category: "role" },
  { keyword: "SAP Destek", category: "role" },
  { keyword: "IT Uzman Yardımcısı", category: "role" },
  { keyword: "BT Uzman Yardımcısı", category: "role" },
  { keyword: "Uygulama Destek Uzmanı", category: "role" },
  { keyword: "Application Support", category: "role" },
];

const DEFAULT_BLOCKED_KEYWORDS = [
  { keyword: "Senior", scope: "title" },
  { keyword: "Sr.", scope: "title" },
  { keyword: "Kıdemli", scope: "title" },
  { keyword: "Lead", scope: "title" },
  { keyword: "Principal", scope: "title" },
  { keyword: "Architect", scope: "title" },
  { keyword: "Manager", scope: "title" },
  { keyword: "Müdür", scope: "title" },
  { keyword: "Director", scope: "title" },
  { keyword: "Direktör", scope: "title" },
  { keyword: "Team Lead", scope: "title" },
  { keyword: "Takım Lideri", scope: "title" },
  { keyword: "Yönetici", scope: "title" },
  { keyword: "Head of", scope: "title" },
  { keyword: "5+ yıl", scope: "title" },
  { keyword: "Muhasebe Elemanı", scope: "title" },
  { keyword: "Payroll", scope: "title" },
];

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

function loadLocalCallbackMeta() {
  try {
    return JSON.parse(localStorage.getItem(CALLBACK_META_STORAGE_KEY) || "{}");
  } catch (_) {
    return {};
  }
}

function saveLocalCallbackMeta(map) {
  try {
    localStorage.setItem(CALLBACK_META_STORAGE_KEY, JSON.stringify(map));
  } catch (_) {}
}

const state = {
  session: null,
  settings: null,
  dashboardJobs: [],
  allJobs: [],
  allJobsStatusFilter: "all",
  selectedScores: new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  blockDeletedEnabled: true,
  visitPopupEnabled: localStorage.getItem(VISIT_POPUP_STORAGE_KEY) !== "0",
  applyNotePopupEnabled: localStorage.getItem(APPLY_NOTE_POPUP_STORAGE_KEY) !== "0",
  activeVisitJobId: null,
  activeStatsDetailJobId: null,
  activeApplyNoteJob: null,
  callbackMetaCache: loadLocalCallbackMeta(),
  dbCallbackColumnsMissing: false,
  logs: [],
  allLogs: [],
  approvedKeywords: [],
  blockedKeywords: [],
  userScrolledLogsUp: false,
  liveSerperBalance: null,
  liveGroq: null,
  pendingJobUpdates: new Map(),
  dashboardFetchSeq: 0,
  lastDashboardSig: "",
  statsDateMode: "all",
  statsDateStart: "",
  statsDateEnd: "",
  confirmCallback: null,
  pollTimer: null,
};

function $(id) {
  return document.getElementById(id);
}

function showToast(msg, duration = 2600) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), duration);
}

async function logPanelAction(moduleName, message, level = "info") {
  if (!state.session) return;
  try {
    await sb.from("system_logs").insert({ module: moduleName, message, level });
    await loadLogs();
  } catch (_) {}
}

function copyTextReliable(text) {
  let syncOk = false;
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    syncOk = document.execCommand("copy");
    document.body.removeChild(ta);
  } catch (_) {
    syncOk = false;
  }

  if (syncOk) return Promise.resolve(true);

  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  return Promise.resolve(false);
}

function formatDateTR(isoStr) {
  if (!isoStr) return "-";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return "-";
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(-2)} - ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function foldTr(str) {
  return String(str || "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .replace(/Ö/g, "o")
    .replace(/ö/g, "o")
    .replace(/Ü/g, "u")
    .replace(/ü/g, "u")
    .replace(/Ş/g, "s")
    .replace(/ş/g, "s")
    .replace(/Ç/g, "c")
    .replace(/ç/g, "c")
    .replace(/Ğ/g, "g")
    .replace(/ğ/g, "g")
    .toLowerCase()
    .trim();
}

function normalizeCityClient(rawLoc) {
  const f = foldTr(rawLoc);
  if (!f || f === "turkiye" || f === "turkey" || f === "tr" || f === "belirsiz") return "Belirsiz";
  if (f.includes("ankara")) return "Ankara";
  if (f.includes("istanbul")) {
    if (f.includes("asya") || f.includes("anadolu")) return "İstanbul (Asya)";
    if (f.includes("avr") || f.includes("avrupa")) return "İstanbul (Avrupa)";
    return "İstanbul";
  }
  if (f.includes("izmir")) return "İzmir";
  if (f.includes("bursa")) return "Bursa";
  if (f.includes("kocaeli") || f.includes("gebze")) return "Kocaeli";
  if (f.includes("eskisehir")) return "Eskişehir";
  if (f.includes("sakarya")) return "Sakarya";
  if (f.includes("remote") || f.includes("uzaktan")) return "Remote";
  return String(rawLoc).split(",")[0].trim() || "Belirsiz";
}

function scrollToBottom(el) {
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollTop = el.scrollHeight;
  });
}

function syncToolbarToggleButtons() {
  const delBtn = $("btn-toggle-block-deleted");
  const popBtn = $("btn-toggle-visit-popup");
  const noteBtn = $("btn-toggle-apply-note");
  const modChk = $("chk-visit-popup-modal");
  const noteChk = $("chk-apply-note-modal");

  if (delBtn) delBtn.classList.toggle("active", state.blockDeletedEnabled);
  if (popBtn) popBtn.classList.toggle("active", state.visitPopupEnabled);
  if (noteBtn) noteBtn.classList.toggle("active", state.applyNotePopupEnabled);
  if (modChk) modChk.checked = state.visitPopupEnabled;
  if (noteChk) noteChk.checked = state.applyNotePopupEnabled;
}

function setVisitPopupEnabled(val) {
  state.visitPopupEnabled = Boolean(val);
  localStorage.setItem(VISIT_POPUP_STORAGE_KEY, state.visitPopupEnabled ? "1" : "0");
  syncToolbarToggleButtons();
  logPanelAction(
    "Panel",
    `İlana Git pop-up ayarı: ${state.visitPopupEnabled ? "AÇIK" : "KAPALI"}.`,
    "info"
  );
}

function setApplyNotePopupEnabled(val) {
  state.applyNotePopupEnabled = Boolean(val);
  localStorage.setItem(APPLY_NOTE_POPUP_STORAGE_KEY, state.applyNotePopupEnabled ? "1" : "0");
  syncToolbarToggleButtons();
  logPanelAction(
    "Panel",
    `Başvurdum notu pop-up ayarı: ${state.applyNotePopupEnabled ? "AÇIK" : "KAPALI"}.`,
    "info"
  );
}

function computeSlotsPreview(scansPerDay) {
  const n = Math.max(1, Math.min(8, Number(scansPerDay) || 3));
  const startMin = 10 * 60 + 30;
  const endMin = 20 * 60 + 30;
  const mins = [];
  if (n === 1) {
    mins.push(startMin);
  } else if (n === 2) {
    mins.push(startMin, endMin);
  } else {
    const step = (endMin - startMin) / (n - 1);
    for (let i = 0; i < n; i++) {
      mins.push(startMin + Math.round(i * step));
    }
  }
  const pad = (x) => String(x).padStart(2, "0");
  return mins.map((m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
}

function renderAutoScanPreview(scansPerDay) {
  const n = Math.max(1, Math.min(8, Number(scansPerDay) || 3));
  $("val-scans-per-day").textContent = `${n} kez`;

  const xrayCreditsPerScan = 5;
  const sniperCreditsDay = 6;
  const hrCreditsPerScan = 2;
  const estDailySerper = n * (xrayCreditsPerScan + hrCreditsPerScan) + sniperCreditsDay;

  $("autoscan-credit-lines").innerHTML = [
    `<div>JobSpy + LinkedIn Anlık: 0 kredi</div>`,
    `<div>X-Ray (LinkedIn Post / Kariyer / Youthall): ${xrayCreditsPerScan} kredi / tarama</div>`,
    `<div>Sniper (Türkiye SAP/Odoo/ERP Partner &amp; Destek): ${sniperCreditsDay} kredi / gün</div>`,
    `<div>İK Radarı (7+ puanlı yeni firmalar): ~${hrCreditsPerScan} kredi / tarama (önbellekli)</div>`,
    `<div>Groq AI Puanlama: ~2-5 istek / tarama (1.000/gün kota)</div>`,
    `<div style="margin-top:4px;color:#FFC90E;font-weight:700;">Tahmini Günlük Tüketim: ~${estDailySerper} Serper kredisi</div>`,
  ].join("");

  const slots = computeSlotsPreview(n);
  $("autoscan-schedule-lines").innerHTML = [
    `<div style="font-weight:700;">Tahmini Tarama Saatleri (TSİ):</div>`,
    `<div>${slots.join("  •  ")}</div>`,
    `<div style="color:#AAB8C2;font-size:12px;">İlk tarama her gün 10:30 • 22:00–08:00 kapalı</div>`,
  ].join("");
}

function openConfirm(title, message, onOk) {
  $("confirm-title").textContent = title;
  $("confirm-message").textContent = message;
  state.confirmCallback = onOk;
  $("modal-confirm").classList.remove("hidden");
}

function closeConfirm() {
  state.confirmCallback = null;
  $("modal-confirm").classList.add("hidden");
}

function closeScoreDrawer() {
  const drawer = $("score-filter-drawer");
  if (drawer) drawer.classList.add("hidden");
}

function switchView(viewName) {
  closeScoreDrawer();
  $("view-dashboard").classList.toggle("hidden", viewName !== "dashboard");
  $("view-stats").classList.toggle("hidden", viewName !== "stats");
  $("view-all-jobs").classList.toggle("hidden", viewName !== "all-jobs");
  $("view-all-logs").classList.toggle("hidden", viewName !== "all-logs");

  if (viewName === "dashboard") {
    state.userScrolledLogsUp = false;
    scrollToBottom($("live-logs-box"));
    loadDashboardJobs();
  } else if (viewName === "stats") {
    loadStatsAndRender();
  } else if (viewName === "all-jobs") {
    syncToolbarToggleButtons();
    loadAllJobsAndRender();
  } else if (viewName === "all-logs") {
    loadAllLogsAndRender();
  }
}

/* ==================== AUTH ==================== */
$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("login-error").textContent = "";
  const email = $("login-email").value.trim();
  const password = $("login-password").value;
  $("login-btn").disabled = true;

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  $("login-btn").disabled = false;

  if (error) {
    $("login-error").textContent = error.message || "Giriş başarısız.";
    return;
  }
  if (!data.user || data.user.id !== ALLOWED_USER_ID) {
    await sb.auth.signOut();
    $("login-error").textContent = "Bu panel için yetkiniz bulunmuyor.";
    return;
  }
  state.session = data.session;
  enterApp();
  await logPanelAction("Panel", "Panele yetkili giriş yapıldı.", "info");
});

async function checkInitialSession() {
  const { data } = await sb.auth.getSession();
  if (data.session && data.session.user?.id === ALLOWED_USER_ID) {
    state.session = data.session;
    enterApp();
  } else {
    $("login-screen").classList.remove("hidden");
    $("app-shell").classList.add("hidden");
  }
}

function enterApp() {
  $("login-screen").classList.add("hidden");
  $("app-shell").classList.remove("hidden");
  syncToolbarToggleButtons();
  switchView("dashboard");
  refreshAll();
  refreshTokensFromWorker(true);
  clearInterval(state.pollTimer);
  state.pollTimer = setInterval(refreshAll, 3000);
}

/* ==================== VERİ ÇEKME ==================== */
async function refreshAll() {
  if (!state.session) return;
  try {
    await Promise.all([loadSettings(), loadDashboardJobs(), loadLogs()]);
  } catch (_) {}
}

async function refreshTokensFromWorker(silent = false) {
  if (!state.session) return;
  const btn = $("btn-refresh-tokens");
  if (btn) btn.disabled = true;
  try {
    const resp = await fetch(`${WORKER_URL}/serper-balance${silent ? "" : "?manual=1"}`, {
      headers: { Authorization: `Bearer ${state.session.access_token}` },
    });
    const data = await resp.json();
    if (data && data.ok && typeof data.balance === "number") {
      state.liveSerperBalance = data.balance;
    }
    if (data && data.groq && data.groq.ok) {
      state.liveGroq = data.groq;
    }
    await loadSettings();
    if (!silent) {
      await loadLogs();
      if (data && data.groq && data.groq.missingKey) {
        showToast("Serper yenilendi. Groq için Cloudflare'e GROQ_API_KEY ekle.", 4000);
      } else if (data && data.groq && data.groq.ok) {
        const tLbl = data.groq.tier > 0 ? `${data.groq.tier}. model` : "Tümü Dolu";
        showToast(`Yenilendi • Groq: ${tLbl}`);
      } else {
        showToast("Token bakiyeleri yenilendi.");
      }
    }
  } catch (err) {
    if (!silent) {
      await logPanelAction("Token", `Token yenileme hatası: ${err.message}`, "error");
      showToast("Token yenileme başarısız.");
    }
  } finally {
    if (btn && !(state.settings && state.settings.is_running)) btn.disabled = false;
  }
}

function applyScanButtonState(btn, isRunning) {
  if (!btn) return;
  btn.disabled = false;
  if (isRunning) {
    btn.textContent = "İptal";
    btn.classList.remove("outline-yellow-btn");
    btn.classList.add("cancel-scan-btn");
  } else {
    btn.textContent = "Manuel Arama";
    btn.classList.remove("cancel-scan-btn");
    btn.classList.add("outline-yellow-btn");
  }
}

function applyScanningLockUI(isRunning) {
  const panel = $("settings-panel");
  if (panel) {
    const keepEnabled = new Set(["btn-manual-scan", "btn-linkedin-posts", "btn-open-stats"]);
    panel.querySelectorAll("button, input").forEach((el) => {
      el.disabled = keepEnabled.has(el.id) ? false : isRunning;
    });
  }

  const mobStatusBtn = $("btn-mobile-system-status");
  if (mobStatusBtn) mobStatusBtn.disabled = isRunning;

  applyScanButtonState($("btn-manual-scan"), isRunning);
  applyScanButtonState($("btn-mobile-manual-scan"), isRunning);
}

function syncStatusButtonUI(statusBtn, fillEl, labelEl, data, isRunning, progress) {
  if (!statusBtn || !fillEl || !labelEl) return;
  statusBtn.classList.remove("status-active", "status-inactive", "status-error", "status-running");
  if (isRunning) {
    statusBtn.classList.add("status-running");
    fillEl.style.width = `${Math.max(5, progress)}%`;
    labelEl.textContent = `%${progress}`;
  } else {
    fillEl.style.width = "0%";
    if (data.last_status === "error") {
      labelEl.textContent = "Sorun Var!";
      statusBtn.classList.add("status-error");
    } else if (data.is_system_active) {
      labelEl.textContent = "Sistem Aktif";
      statusBtn.classList.add("status-active");
    } else {
      labelEl.textContent = "Sistem Kapalı";
      statusBtn.classList.add("status-inactive");
    }
  }
}

async function loadSettings() {
  const { data, error } = await sb.from("bot_settings").select("*").eq("id", 1).single();
  if (error || !data) return;
  state.settings = data;

  const isRunning = Boolean(data.is_running);
  const progress = Math.max(0, Math.min(100, Number(data.scan_progress ?? (isRunning ? 5 : 0))));

  syncStatusButtonUI(
    $("btn-system-status"),
    $("status-progress-fill"),
    $("status-btn-label"),
    data,
    isRunning,
    progress
  );
  syncStatusButtonUI(
    $("btn-mobile-system-status"),
    $("mobile-status-progress-fill"),
    $("mobile-status-btn-label"),
    data,
    isRunning,
    progress
  );

  const pScore = Number(data.min_panel_score ?? 5);
  const tScore = Number(data.min_telegram_score ?? 7);
  if (document.activeElement !== $("slider-panel-score")) {
    $("slider-panel-score").value = pScore;
  }
  if (document.activeElement !== $("slider-tg-score")) {
    $("slider-tg-score").value = tScore;
  }
  $("val-panel-score").textContent = `${pScore}/10`;
  $("val-tg-score").textContent = `${tScore}/10`;

  const tgBtn = $("btn-telegram-toggle");
  const tgOn = Boolean(data.telegram_enabled);
  tgBtn.classList.toggle("tg-on", tgOn);
  tgBtn.classList.toggle("tg-off", !tgOn);
  tgBtn.textContent = tgOn ? "Telegram Bağlantısı: AKTİF" : "Telegram Bağlantısı: PASİF";

  const groqRem =
    data.groq_remaining_requests ??
    (state.liveGroq && typeof state.liveGroq.remaining === "number" ? state.liveGroq.remaining : "?");
  const groqLim =
    data.groq_limit_requests ??
    (state.liveGroq && typeof state.liveGroq.limit === "number" ? state.liveGroq.limit : "?");
  const groqTier =
    typeof data.groq_model_tier === "number"
      ? data.groq_model_tier
      : (state.liveGroq && typeof state.liveGroq.tier === "number" ? state.liveGroq.tier : null);
  const groqModelName = data.groq_active_model || (state.liveGroq && state.liveGroq.model) || "";

  const groqEl = $("credit-groq");
  let tierHtml = "";
  if (groqTier === 0) {
    tierHtml = ` <span class="groq-tier tier-0">(Dolu)</span>`;
  } else if (groqTier >= 1 && groqTier <= 3) {
    tierHtml = ` <span class="groq-tier tier-${groqTier}">(${groqTier}. model)</span>`;
  }
  groqEl.innerHTML = `${escapeHtml(String(groqRem))}/${escapeHtml(String(groqLim))}${tierHtml}`;
  groqEl.title = groqModelName ? `Aktif Groq modeli: ${groqModelName}` : "Groq günlük istek kotası";

  const usedTotal = Number(data.serper_credits_used_total ?? 0);
  const serperLeft =
    typeof state.liveSerperBalance === "number"
      ? state.liveSerperBalance
      : Math.max(0, 2500 - usedTotal);
  $("credit-serper").textContent = `${serperLeft}/2500`;

  applyScanningLockUI(isRunning);
}

function getJobsSignature(list) {
  return list
    .map((j) => `${j.id}:${j.status}:${j.ai_score}:${j.company_name || ""}`)
    .join("|");
}

function renderDashboardPreservingScroll(force = false) {
  const container = $("dashboard-jobs-list");
  if (!container) return;
  const sig = getJobsSignature(state.dashboardJobs);
  if (!force && sig === state.lastDashboardSig) return;
  const prevScroll = container.scrollTop;
  state.lastDashboardSig = sig;
  renderJobCards(container, state.dashboardJobs, { selectable: false });
  container.scrollTop = prevScroll;
}

async function loadDashboardJobs() {
  const mySeq = ++state.dashboardFetchSeq;
  const minScore = state.settings ? Number(state.settings.min_panel_score ?? 5) : 5;
  const { data, error } = await sb
    .from("jobs")
    .select("*")
    .in("status", ["new", "later"])
    .gte("ai_score", minScore)
    .order("ai_score", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(120);

  if (error || mySeq !== state.dashboardFetchSeq) return;

  const now = Date.now();
  for (const [k, v] of state.pendingJobUpdates.entries()) {
    if (now - v.ts > 10000) state.pendingJobUpdates.delete(k);
  }

  const filtered = [];
  for (const row of data || []) {
    const pend = state.pendingJobUpdates.get(String(row.id));
    if (pend) {
      if (pend.status === "applied" || pend.status === "dismissed") continue;
      filtered.push({ ...row, status: pend.status });
    } else {
      filtered.push(row);
    }
  }

  state.dashboardJobs = filtered;
  renderDashboardPreservingScroll(false);
}

async function loadLogs() {
  const { data, error } = await sb
    .from("system_logs")
    .select("*")
    .order("id", { ascending: false })
    .limit(120);

  if (error) return;
  state.logs = (data || []).reverse();
  renderLogsBox($("live-logs-box"), state.logs, !state.userScrolledLogsUp);
}

function renderLogsBox(container, logsArr, forceBottom) {
  if (!logsArr.length) {
    container.innerHTML = `<div class="log-line log-even">Henüz log kaydı yok.</div>`;
    return;
  }
  container.innerHTML = logsArr
    .map((row, idx) => {
      const cls = row.level === "error" ? "log-error" : idx % 2 === 0 ? "log-even" : "log-odd";
      const timeStr = formatDateTR(row.created_at);
      const mod = escapeHtml(row.module || "SYS");
      const msg = escapeHtml(row.message || "");
      return `<div class="log-line ${cls}">${timeStr} [${mod}] ${msg}</div>`;
    })
    .join("");

  if (forceBottom) {
    scrollToBottom(container);
  }
}

$("live-logs-box").addEventListener("scroll", () => {
  const el = $("live-logs-box");
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 28;
  state.userScrolledLogsUp = !nearBottom;
});

/* ==================== İLAN KARTLARI & İLANA GİT POP-UP ==================== */
function parseJobSummaryAndCrit(job) {
  const raw = String(job.raw_summary || "");
  const marker = "Kritik Şartlar:";
  const idx = raw.indexOf(marker);
  let cleanSummary = raw.trim();
  let critRaw = "";

  if (idx !== -1) {
    cleanSummary = raw.slice(0, idx).trim();
    critRaw = raw.slice(idx + marker.length).trim();
  }

  const fields = {
    deneyim: "",
    araclar: "",
    ingilizce: "",
    askerlik: "",
    egitim: "",
  };

  if (critRaw) {
    critRaw.split("|").forEach((seg) => {
      const colon = seg.indexOf(":");
      if (colon === -1) return;
      const k = foldTr(seg.slice(0, colon));
      const v = seg.slice(colon + 1).trim();
      if (k.includes("deneyim")) fields.deneyim = v;
      else if (k.includes("arac")) fields.araclar = v;
      else if (k.includes("ingilizce") || k.includes("dil")) fields.ingilizce = v;
      else if (k.includes("asker")) fields.askerlik = v;
      else if (k.includes("egitim")) fields.egitim = v;
    });
  } else {
    // Eski kayıtlar için metinden akıllı yedek çıkarım
    const blob = `${job.title || ""} ${job.ai_reason || ""} ${cleanSummary}`;
    const norm = foldTr(blob);

    const expM = blob.match(/(\d+\s*[-–]\s*\d+\s*y[ıi]l|\d+\+?\s*y[ıi]l\s*deneyim(?:li)?|yeni\s*mezun|yeti[şs]tirilmek\s*[üu]zere)/i);
    if (expM) fields.deneyim = expM[1].trim();
    else if (job.ai_level && job.ai_level !== "Belirsiz") fields.deneyim = job.ai_level;

    const toolList = [];
    const knownTools = [
      ["SAP B1", /\bsap\s*(?:b1|business\s*one)\b/i],
      ["SAP MM", /\bsap\s*mm\b/i],
      ["SAP SD", /\bsap\s*sd\b/i],
      ["SAP FI", /\bsap\s*fi\b/i],
      ["SAP CO", /\bsap\s*co\b/i],
      ["SAP EWM", /\bsap\s*ewm\b/i],
      ["SAP S/4HANA", /s\/?4\s*hana/i],
      ["SAP ABAP", /\babap\b/i],
      ["SAP", /\bsap\b/i],
      ["Logo ERP", /\blogo\b/i],
      ["Netsis", /\bnetsis\b/i],
      ["Canias", /\bcanias\b/i],
      ["IFS", /\bifs\b/i],
      ["Odoo", /\bodoo\b/i],
      ["Nebim", /\bnebim\b/i],
      ["Dynamics", /\bdynamics\b/i],
      ["SQL", /\b(?:t-?sql|pl\/?sql|ms\s*sql|sql)\b/i],
      ["Python", /\bpython\b/i],
      ["Excel/VBA", /\b(?:excel|vba)\b/i],
      ["Power BI", /power\s*bi/i],
    ];
    for (const [label, re] of knownTools) {
      if (re.test(blob)) toolList.push(label);
    }
    if (!toolList.length && job.erp_type && job.erp_type !== "ERP Dışı") toolList.push(job.erp_type);
    if (toolList.length) fields.araclar = toolList.slice(0, 8).join(", ");

    if (norm.includes("ingilizce") || norm.includes("english")) {
      if (norm.includes("ileri") || norm.includes("akici") || norm.includes("fluent") || norm.includes("advanced")) {
        fields.ingilizce = "İleri / Akıcı";
      } else if (norm.includes("iyi")) {
        fields.ingilizce = "İyi derece";
      } else {
        fields.ingilizce = "İsteniyor (ilanda kontrol et)";
      }
    }
    if (norm.includes("ikinci yabanci dil")) {
      fields.ingilizce = fields.ingilizce ? `${fields.ingilizce} + 2. yabancı dil` : "2. yabancı dil zorunlu";
    }

    if (norm.includes("askerlik") || norm.includes("tecil")) {
      const tM = blob.match(/(\d+\s*y[ıi]l\s*tecil(?:li)?)/i);
      fields.askerlik = tM ? tM[1] : "Askerlik şartı mevcut (ilanda kontrol et)";
    }
    if (norm.includes("yalniz muhendislik") || norm.includes("sadece muhendislik")) {
      fields.egitim = "Sadece Mühendislik";
    } else if (norm.includes("ybs") || norm.includes("yonetim bilisim")) {
      fields.egitim = "YBS / İlgili lisans";
    }
  }

  return {
    cleanSummary,
    critRaw,
    deneyim: fields.deneyim || "Belirtilmemiş",
    araclar: fields.araclar || "Belirtilmemiş",
    ingilizce: fields.ingilizce || "Belirtilmemiş",
    askerlik: fields.askerlik || "Belirtilmemiş",
    egitim: fields.egitim || "Belirtilmemiş",
  };
}

function buildGeminiCopyText(job) {
  const hrList = Array.isArray(job.hr_contacts) && job.hr_contacts.length
    ? job.hr_contacts.map((c) => `${c.name}${c.role ? ` | ${c.role}` : ""} (${c.url})`).join(" ; ")
    : "Yok";
  const parsed = parseJobSummaryAndCrit(job);
  const levelPart = job.ai_level && job.ai_level !== "Belirsiz" ? ` • ${job.ai_level}` : "";

  return [
    `Pozisyon: ${job.title}`,
    `Şirket: ${job.company_name}`,
    `Şehir: ${normalizeCityClient(job.location)}`,
    `Uyum Puanı: ${job.ai_score}/10 (${job.erp_type || "ERP"}${levelPart})`,
    `Başvuru: ${job.apply_method === "E-posta" && job.apply_email ? job.apply_email : job.url}`,
    `İK / Yetkili: ${hrList}`,
    `Kritik Şartlar:`,
    `- Deneyim Yılı: ${parsed.deneyim}`,
    `- İstenen Araçlar: ${parsed.araclar}`,
    `- İngilizce / Dil: ${parsed.ingilizce}`,
    `- Askerlik Durumu: ${parsed.askerlik}`,
    `- Eğitim: ${parsed.egitim}`,
    `Özet & Değerlendirme: ${job.ai_reason || ""} ${parsed.cleanSummary || ""}`.trim(),
    `Görev: Bu ilandaki kritik şartları profilimle (YBS mezunu, 70 gün SAP Business One stajı, T-SQL, Python, Excel VBA, askerlik tecil Ağustos 2028) kıyaslayıp önce tek bakışta uygunluk analizimi yap, uygunsa kısa ve net bir başvuru mesajı/mail taslağı hazırla.`,
  ].join("\n");
}

function renderJobCards(container, jobsArr, opts = { selectable: false }) {
  if (!jobsArr.length) {
    container.innerHTML = `<div class="empty-state">Gösterilecek ilan bulunamadı.</div>`;
    return;
  }

  container.innerHTML = jobsArr
    .map((job) => {
      const jobIdStr = escapeHtml(String(job.id));
      const cleanCity = normalizeCityClient(job.location);
      const hrArr = Array.isArray(job.hr_contacts) ? job.hr_contacts : [];
      const hrHtml = hrArr
        .slice(0, 3)
        .map((c) => {
          const rolePart = c.role ? ` | ${escapeHtml(c.role)}` : "";
          return `<a class="hr-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">👤 ${escapeHtml(c.name)}${rolePart}</a>`;
        })
        .join("");

      const cardStatusClass =
        job.status === "applied"
          ? "job-card-applied"
          : job.status === "later"
          ? "job-card-later"
          : job.status === "dismissed"
          ? "job-card-dismissed"
          : "";

      const statusBadge =
        job.status === "applied"
          ? `<span style="color:#2AD95D;font-weight:700;">[Başvuruldu]</span>`
          : job.status === "later"
          ? `<span style="color:#FFC90E;font-weight:700;">[Sonraya Ertelendi]</span>`
          : job.status === "dismissed"
          ? `<span style="color:#EB3324;font-weight:700;">[Boşverildi]</span>`
          : job.status === "archived"
          ? `<span style="color:#9AA3AD;">[Arşivlendi]</span>`
          : "";

      const checkboxHtml = opts.selectable
        ? `<input type="checkbox" class="job-checkbox" data-job-id="${jobIdStr}" />`
        : "";

      const parsed = parseJobSummaryAndCrit(job);
      const descText = `${job.ai_reason ? `${job.ai_reason} — ` : ""}${parsed.cleanSummary || ""}`.trim();
      const critHtml = parsed.critRaw
        ? `<div class="job-crit-line"><strong>Kritik Şartlar:</strong> ${escapeHtml(parsed.critRaw)}</div>`
        : "";

      return `
        <article class="job-card ${cardStatusClass}" data-id="${jobIdStr}">
          <div class="job-card-top">
            <div class="job-left">
              <div class="job-select-wrap">
                ${checkboxHtml}
                <span class="job-city">${escapeHtml(cleanCity)} ${statusBadge}</span>
              </div>
              <div class="job-title">${escapeHtml(job.title)}</div>
              <div class="job-company">${escapeHtml(job.company_name)}</div>
              ${descText ? `<div class="job-desc">${escapeHtml(descText)}</div>` : ""}
              ${critHtml}
            </div>
            <div class="job-right">
              <div class="job-score">Puan: ${escapeHtml(job.ai_score)}/10</div>
              <div class="job-date">${formatDateTR(job.created_at)}</div>
              <div class="job-actions">
                <button class="btn-apply ${job.status === "applied" ? "is-active" : ""}" data-action="apply" data-id="${jobIdStr}" type="button">Başvurdum</button>
                <button class="btn-later ${job.status === "later" ? "is-active" : ""}" data-action="later" data-id="${jobIdStr}" type="button">Sonra</button>
                <button class="btn-dismiss ${job.status === "dismissed" ? "is-active" : ""}" data-action="dismiss" data-id="${jobIdStr}" type="button">Boşverdim</button>
                <a class="btn-link-bar" data-bg-open="1" href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer" title="Arka planda yeni sekmede aç (Pop-up açmaz)" aria-label="Arka planda yeni sekmede aç"></a>
                <a class="btn-link" data-visit-id="${jobIdStr}" href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">İlana Git</a>
              </div>
            </div>
          </div>
          <div class="job-meta-footer">
            <span>${escapeHtml(job.erp_type || "ERP")} • ${escapeHtml(job.source || "")}</span>
            ${job.apply_email ? `<span>✉️ ${escapeHtml(job.apply_email)}</span>` : ""}
            ${hrHtml}
            <button class="btn-copy" data-action="copy" data-id="${jobIdStr}" type="button">📋 Kopyala</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function findKnownJob(rawId) {
  const s = String(rawId);
  return (
    state.dashboardJobs.find((j) => String(j.id) === s) ||
    state.allJobs.find((j) => String(j.id) === s) ||
    null
  );
}

async function updateJobStatus(rawId, requestedStatus) {
  const sId = String(rawId);
  const job = findKnownJob(sId);
  const newStatus = job && job.status === requestedStatus ? "new" : requestedStatus;
  const nowIso = newStatus === "applied" ? new Date().toISOString() : null;

  const labelMap = {
    new: "Normal (Sıfırlandı)",
    applied: "Başvuruldu",
    later: "Sonraya Ertelendi",
    dismissed: "Boşverildi",
  };
  const label = labelMap[newStatus] || newStatus;

  state.dashboardFetchSeq++;
  state.pendingJobUpdates.set(sId, { status: newStatus, ts: Date.now() });

  if (newStatus === "applied") {
    const prev = state.callbackMetaCache[sId] || {};
    state.callbackMetaCache[sId] = { ...prev, appliedAt: nowIso };
    saveLocalCallbackMeta(state.callbackMetaCache);
  }

  if (newStatus === "applied" || newStatus === "dismissed") {
    state.dashboardJobs = state.dashboardJobs.filter((j) => String(j.id) !== sId);
  } else {
    state.dashboardJobs.forEach((j) => {
      if (String(j.id) === sId) {
        j.status = newStatus;
      }
    });
  }
  state.allJobs.forEach((j) => {
    if (String(j.id) === sId) {
      j.status = newStatus;
      if (nowIso) j.applied_at = nowIso;
    }
  });

  renderDashboardPreservingScroll(true);
  if (!$("view-all-jobs").classList.contains("hidden")) {
    applyAllJobsFilters();
  }
  if (!$("view-stats").classList.contains("hidden")) {
    renderStatsView();
  }

  const updatePayload = nowIso ? { status: newStatus, applied_at: nowIso } : { status: newStatus };
  let { error } = await sb
    .from("jobs")
    .update(updatePayload)
    .eq("id", job ? job.id : rawId);

  if (error && nowIso && /applied_at/i.test(error.message || "")) {
    const retry = await sb
      .from("jobs")
      .update({ status: newStatus })
      .eq("id", job ? job.id : rawId);
    error = retry.error;
  }

  if (!error) {
    setTimeout(() => state.pendingJobUpdates.delete(sId), 1500);
    showToast(newStatus === "new" ? "İlan durumu sıfırlandı." : `${label} olarak işaretlendi.`);
    await logPanelAction(
      "Panel",
      `İlan '${label}' işaretlendi: ${job ? `${job.title} (${job.company_name})` : rawId}.`,
      "info"
    );
    if (newStatus === "new") {
      await loadDashboardJobs();
    }
  } else {
    state.pendingJobUpdates.delete(sId);
    showToast(`Durum güncellenemedi: ${error.message}`);
    await loadDashboardJobs();
    if (!$("view-all-jobs").classList.contains("hidden")) {
      await loadAllJobsAndRender();
    }
  }
}

function openVisitActionModal(job) {
  if (!job) return;
  const jobIdStr = escapeHtml(String(job.id));
  state.activeVisitJobId = String(job.id);

  const cleanCity = normalizeCityClient(job.location);
  const parsed = parseJobSummaryAndCrit(job);
  const descText = `${job.ai_reason ? `${job.ai_reason} — ` : ""}${parsed.cleanSummary || ""}`.trim();
  const hrArr = Array.isArray(job.hr_contacts) ? job.hr_contacts : [];
  const hrHtml = hrArr
    .slice(0, 4)
    .map((c) => {
      const rolePart = c.role ? ` | ${escapeHtml(c.role)}` : "";
      return `<a class="hr-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">👤 ${escapeHtml(c.name)}${rolePart}</a>`;
    })
    .join("");

  const statusBadge =
    job.status === "applied"
      ? `<span style="color:#2AD95D;font-weight:700;">[Başvuruldu]</span>`
      : job.status === "later"
      ? `<span style="color:#FFC90E;font-weight:700;">[Sonraya Ertelendi]</span>`
      : job.status === "dismissed"
      ? `<span style="color:#EB3324;font-weight:700;">[Boşverildi]</span>`
      : "";

  const levelTag = job.ai_level && job.ai_level !== "Belirsiz" ? ` • ${escapeHtml(job.ai_level)}` : "";

  $("visit-modal-job-info").innerHTML = `
    <div class="visit-rich-top">
      <div class="visit-rich-head">
        <div class="visit-rich-city">${escapeHtml(cleanCity)} ${statusBadge}</div>
        <div class="visit-rich-title">${escapeHtml(job.title)}</div>
        <div class="visit-rich-company">${escapeHtml(job.company_name)}</div>
      </div>
      <div class="visit-rich-scorebox">
        <div class="visit-rich-score">Puan: ${escapeHtml(job.ai_score)}/10</div>
        <div class="visit-rich-date">${formatDateTR(job.created_at)}</div>
      </div>
    </div>

    <div class="visit-rich-crit">
      <div class="visit-rich-crit-title">Kritik Şartlar</div>
      <div><strong>Deneyim:</strong> ${escapeHtml(parsed.deneyim)} &nbsp;•&nbsp; <strong>Araçlar:</strong> ${escapeHtml(parsed.araclar)}</div>
      <div><strong>İngilizce:</strong> ${escapeHtml(parsed.ingilizce)} &nbsp;•&nbsp; <strong>Askerlik:</strong> ${escapeHtml(parsed.askerlik)} &nbsp;•&nbsp; <strong>Eğitim:</strong> ${escapeHtml(parsed.egitim)}</div>
    </div>

    ${descText ? `<div class="visit-rich-desc">${escapeHtml(descText)}</div>` : ""}

    <div class="visit-rich-meta">
      <span>${escapeHtml(job.erp_type || "ERP")}${levelTag} • ${escapeHtml(job.source || "")}</span>
      ${job.apply_email ? `<span>✉️ ${escapeHtml(job.apply_email)}</span>` : ""}
    </div>

    <div class="visit-rich-tools">
      ${hrHtml}
      <button class="btn-copy" data-action="copy" data-id="${jobIdStr}" type="button">📋 Kopyala</button>
      <a class="visit-reopen-link" href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">↗ İlanı Tekrar Aç</a>
    </div>
  `;

  syncToolbarToggleButtons();
  $("modal-visit-action").classList.remove("hidden");
}

function handleJobCardClick(e) {
  const visitLink = e.target.closest("a[data-visit-id]");
  if (visitLink) {
    const job = findKnownJob(visitLink.dataset.visitId);
    if (job && state.visitPopupEnabled) {
      openVisitActionModal(job);
    }
    return;
  }

  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const rawId = String(btn.dataset.id);
  const job = findKnownJob(rawId);

  if (action === "copy") {
    if (!job) {
      showToast("İlan bilgisi bulunamadı.");
      return;
    }
    copyTextReliable(buildGeminiCopyText(job)).then((ok) => {
      if (ok) {
        showToast("Gemini için ilan özeti panoya kopyalandı.");
        logPanelAction("Panel", `İlan özeti kopyalandı: ${job.title} (${job.company_name}).`, "info");
      } else {
        showToast("Tarayıcı kopyalamayı engelledi.");
      }
    });
    return;
  }

  if (action === "apply") {
    const willBeApplied = !(job && job.status === "applied");
    const jobSnap = job ? { ...job } : null;
    updateJobStatus(rawId, "applied");
    if (willBeApplied && state.applyNotePopupEnabled && jobSnap) {
      openApplyNoteModal(jobSnap);
    }
  } else if (action === "later") {
    updateJobStatus(rawId, "later");
  } else if (action === "dismiss") {
    updateJobStatus(rawId, "dismissed");
  }
}

$("dashboard-jobs-list").addEventListener("click", handleJobCardClick);
$("all-jobs-list").addEventListener("click", handleJobCardClick);
$("visit-modal-job-info").addEventListener("click", handleJobCardClick);

$("btn-visit-applied").addEventListener("click", () => {
  const id = state.activeVisitJobId;
  if (!id) {
    $("modal-visit-action").classList.add("hidden");
    return;
  }
  const job = findKnownJob(id);
  const willBeApplied = !(job && job.status === "applied");
  const jobSnap = job ? { ...job } : null;
  updateJobStatus(id, "applied");
  if (willBeApplied && state.applyNotePopupEnabled && jobSnap) {
    openApplyNoteModal(jobSnap);
  } else {
    $("modal-visit-action").classList.add("hidden");
  }
});
$("btn-visit-later").addEventListener("click", () => {
  const id = state.activeVisitJobId;
  $("modal-visit-action").classList.add("hidden");
  if (id) updateJobStatus(id, "later");
});
$("btn-visit-dismissed").addEventListener("click", () => {
  const id = state.activeVisitJobId;
  $("modal-visit-action").classList.add("hidden");
  if (id) updateJobStatus(id, "dismissed");
});

$("btn-toggle-block-deleted").addEventListener("click", () => {
  state.blockDeletedEnabled = !state.blockDeletedEnabled;
  syncToolbarToggleButtons();
});

$("btn-toggle-visit-popup").addEventListener("click", () => {
  setVisitPopupEnabled(!state.visitPopupEnabled);
});

$("chk-visit-popup-modal").addEventListener("change", (e) => setVisitPopupEnabled(e.target.checked));

/* ==================== SAĞ PANEL & MOBİL KONTROLLERİ ==================== */
async function handleSystemStatusClick() {
  if (!state.settings || state.settings.is_running) return;
  if (state.settings.last_status === "error") {
    await sb.from("bot_settings").update({ last_status: "ok", is_system_active: true }).eq("id", 1);
    await logPanelAction("Panel", "Hata durumu temizlendi, sistem tekrar AKTİF yapıldı.", "success");
    showToast("Sistem tekrar AKTİF.");
  } else {
    const nextVal = !state.settings.is_system_active;
    await sb.from("bot_settings").update({ is_system_active: nextVal }).eq("id", 1);
    await logPanelAction("Panel", `Sistem durumu değiştirildi: ${nextVal ? "AKTİF" : "KAPALI"}.`, "info");
    showToast(nextVal ? "Sistem AKTİF." : "Sistem KAPALI.");
  }
  await loadSettings();
}

$("btn-system-status").addEventListener("click", handleSystemStatusClick);
$("btn-mobile-system-status").addEventListener("click", handleSystemStatusClick);

$("btn-linkedin-posts").addEventListener("click", () => {
  let opened = 0;
  for (const url of LINKEDIN_WEEKLY_POST_URLS) {
    const win = window.open(url, "_blank");
    if (win) {
      try { win.opener = null; } catch (_) {}
      opened++;
    }
  }
  if (opened < LINKEDIN_WEEKLY_POST_URLS.length) {
    showToast("Tarayıcı ekstra sekmeleri engelledi — adres çubuğundan pop-up izni ver.", 4200);
  } else {
    showToast(`${LINKEDIN_WEEKLY_POST_URLS.length} haftalık LinkedIn gönderi araması açıldı.`);
  }
});

$("btn-open-stats").addEventListener("click", () => switchView("stats"));

$("slider-panel-score").addEventListener("input", (e) => {
  $("val-panel-score").textContent = `${e.target.value}/10`;
});
$("slider-panel-score").addEventListener("change", async (e) => {
  const val = Number(e.target.value);
  await sb.from("bot_settings").update({ min_panel_score: val }).eq("id", 1);
  await logPanelAction("Panel", `Listeleme puanı güncellendi: ${val}/10 ve üzeri.`, "info");
  await loadSettings();
  await loadDashboardJobs();
});

$("slider-tg-score").addEventListener("input", (e) => {
  $("val-tg-score").textContent = `${e.target.value}/10`;
});
$("slider-tg-score").addEventListener("change", async (e) => {
  const val = Number(e.target.value);
  await sb.from("bot_settings").update({ min_telegram_score: val }).eq("id", 1);
  await logPanelAction("Panel", `Telegram bildirim puanı güncellendi: ${val}/10 ve üzeri.`, "info");
  await loadSettings();
});

$("btn-telegram-toggle").addEventListener("click", async () => {
  if (!state.settings || state.settings.is_running) return;
  const nextVal = !state.settings.telegram_enabled;
  await sb.from("bot_settings").update({ telegram_enabled: nextVal }).eq("id", 1);
  await logPanelAction("Telegram", `Telegram bağlantısı panelden ${nextVal ? "AKTİF" : "PASİF"} yapıldı.`, "info");
  await loadSettings();
  showToast(nextVal ? "Telegram bağlantısı AKTİF." : "Telegram bağlantısı PASİF.");
});

$("btn-telegram-test").addEventListener("click", async () => {
  if (!state.session || (state.settings && state.settings.is_running)) return;
  const btn = $("btn-telegram-test");
  btn.disabled = true;
  await logPanelAction("Telegram", "Telegram test mesajı gönderiliyor...", "info");
  try {
    const resp = await fetch(`${WORKER_URL}/telegram-test`, {
      method: "POST",
      headers: { Authorization: `Bearer ${state.session.access_token}` },
    });
    const text = await resp.text();
    let data = {};
    try { data = JSON.parse(text); } catch (_) {}

    if (resp.ok && data.ok) {
      showToast("Telegram test mesajı gönderildi.");
      await loadLogs();
    } else {
      const errMsg = data.error || `Worker HTTP ${resp.status}`;
      await logPanelAction("Telegram", `Test mesajı başarısız: ${errMsg}`, "error");
      showToast(errMsg);
    }
  } catch (err) {
    await logPanelAction("Telegram", `Test mesajı bağlantı hatası: ${err.message}`, "error");
    showToast(`Bağlantı hatası: ${err.message}`);
  } finally {
    if (!(state.settings && state.settings.is_running)) btn.disabled = false;
  }
});

$("btn-refresh-tokens").addEventListener("click", () => refreshTokensFromWorker(false));

$("btn-credit-help").addEventListener("click", () => {
  $("modal-credit-help").classList.remove("hidden");
});

/* ==================== DÖNÜŞ İSTATİSTİĞİ SAYFASI ==================== */
function getJobCallbackInfo(job) {
  const local = state.callbackMetaCache[String(job.id)] || {};
  const interview =
    typeof job.interview_invited === "boolean"
      ? job.interview_invited
      : Boolean(local.interview);
  const replied =
    typeof job.callback_received === "boolean"
      ? (job.callback_received || interview)
      : Boolean(local.replied || interview);
  const rejected =
    typeof job.rejected === "boolean"
      ? job.rejected
      : Boolean(local.rejected);
  const mail =
    typeof job.callback_mail === "string"
      ? job.callback_mail
      : (local.mail || "");
  const appliedAt = job.applied_at || local.appliedAt || job.created_at;
  return { replied, interview, rejected, mail, appliedAt };
}

async function persistJobCallback(jobIdStr, patch, fallbackJob = null) {
  const job = findKnownJob(jobIdStr) || fallbackJob;
  const prev = getJobCallbackInfo(job || { id: jobIdStr });

  let nextReplied = typeof patch.replied === "boolean" ? patch.replied : prev.replied;
  let nextInterview = typeof patch.interview === "boolean" ? patch.interview : prev.interview;
  let nextRejected = typeof patch.rejected === "boolean" ? patch.rejected : prev.rejected;

  if (patch.interview === true) {
    nextReplied = true;
  }
  if (patch.replied === false) {
    nextInterview = false;
  }

  const nextMail = typeof patch.mail === "string" ? patch.mail : prev.mail;

  state.callbackMetaCache[jobIdStr] = {
    ...(state.callbackMetaCache[jobIdStr] || {}),
    replied: nextReplied,
    interview: nextInterview,
    rejected: nextRejected,
    mail: nextMail,
    appliedAt: prev.appliedAt,
  };
  saveLocalCallbackMeta(state.callbackMetaCache);

  if (job) {
    job.callback_received = nextReplied;
    job.interview_invited = nextInterview;
    job.rejected = nextRejected;
    job.callback_mail = nextMail;
  }

  if (!$("view-stats").classList.contains("hidden")) {
    renderStatsView();
  }
  if (
    !$("modal-stats-detail").classList.contains("hidden") &&
    state.activeStatsDetailJobId === String(jobIdStr) &&
    job
  ) {
    openStatsDetailModal(job);
  }

  let { error } = await sb
    .from("jobs")
    .update({
      callback_received: nextReplied,
      interview_invited: nextInterview,
      rejected: nextRejected,
      callback_mail: nextMail,
    })
    .eq("id", job ? job.id : jobIdStr);

  if (error && /rejected/i.test(error.message || "")) {
    const retry = await sb
      .from("jobs")
      .update({
        callback_received: nextReplied,
        interview_invited: nextInterview,
        callback_mail: nextMail,
      })
      .eq("id", job ? job.id : jobIdStr);
    if (!state.dbCallbackColumnsMissing) {
      state.dbCallbackColumnsMissing = true;
      showToast("Reddedildim tarayıcıya kaydedildi (PC-Mobil için Supabase SQL'ini çalıştır).", 4200);
    }
    error = retry.error;
    if (!error) return;
  }

  if (error) {
    if (!state.dbCallbackColumnsMissing && /callback_|interview_invited|rejected/i.test(error.message || "")) {
      state.dbCallbackColumnsMissing = true;
      showToast("Tarayıcıya kaydedildi (PC-Mobil senkronu için Supabase SQL'ini çalıştır).", 4200);
    }
  } else {
    showToast(typeof patch.mail === "string" ? "Mail / başvuru notu kaydedildi." : "Başvuru durumu kaydedildi.");
  }
}

function openApplyNoteModal(job) {
  if (!job) return;
  state.activeApplyNoteJob = { ...job };
  const info = getJobCallbackInfo(job);
  $("apply-note-job-info").innerHTML =
    `<strong>${escapeHtml(job.company_name || "Belirtilmemiş Firma")}</strong> — ${escapeHtml(job.title)}`;
  const inp = $("input-apply-note");
  if (inp) {
    inp.value = info.mail || "";
    setTimeout(() => inp.focus(), 40);
  }
  $("modal-apply-note").classList.remove("hidden");
}

function closeApplyNoteModal() {
  state.activeApplyNoteJob = null;
  $("modal-apply-note").classList.add("hidden");
  $("modal-visit-action").classList.add("hidden");
}

async function saveApplyNoteAndClose() {
  const job = state.activeApplyNoteJob;
  const noteVal = ($("input-apply-note").value || "").trim();
  closeApplyNoteModal();
  if (job && noteVal) {
    await persistJobCallback(String(job.id), { mail: noteVal }, job);
  }
}

function openStatsDetailModal(job) {
  if (!job) return;
  const jobIdStr = escapeHtml(String(job.id));
  state.activeStatsDetailJobId = String(job.id);

  const info = getJobCallbackInfo(job);
  const cleanCity = normalizeCityClient(job.location);
  const parsed = parseJobSummaryAndCrit(job);
  const descText = `${job.ai_reason ? `${job.ai_reason} — ` : ""}${parsed.cleanSummary || ""}`.trim();
  const hrArr = Array.isArray(job.hr_contacts) ? job.hr_contacts : [];
  const hrHtml = hrArr
    .slice(0, 4)
    .map((c) => {
      const rolePart = c.role ? ` | ${escapeHtml(c.role)}` : "";
      return `<a class="hr-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">👤 ${escapeHtml(c.name)}${rolePart}</a>`;
    })
    .join("");

  const badges = [];
  if (info.interview) badges.push(`<span style="color:#FFC90E;font-weight:700;">[Mülakata Çağrıldım]</span>`);
  else if (info.replied) badges.push(`<span style="color:#2AD95D;font-weight:700;">[Dönüş Yapıldı]</span>`);
  if (info.rejected) badges.push(`<span style="color:#EB3324;font-weight:700;">[Reddedildim]</span>`);
  if (!badges.length) badges.push(`<span style="color:#2AD95D;font-weight:700;">[Başvuruldu]</span>`);

  const levelTag = job.ai_level && job.ai_level !== "Belirsiz" ? ` • ${escapeHtml(job.ai_level)}` : "";

  $("stats-detail-job-info").innerHTML = `
    <div class="visit-rich-top">
      <div class="visit-rich-head">
        <div class="visit-rich-city">${escapeHtml(cleanCity)} ${badges.join(" ")}</div>
        <div class="visit-rich-title">${escapeHtml(job.title)}</div>
        <div class="visit-rich-company">${escapeHtml(job.company_name)}</div>
      </div>
      <div class="visit-rich-scorebox">
        <div class="visit-rich-score">Puan: ${escapeHtml(job.ai_score)}/10</div>
        <div class="visit-rich-date">Başvuru: ${formatDateTR(info.appliedAt)}</div>
      </div>
    </div>

    <div class="visit-rich-crit">
      <div class="visit-rich-crit-title">Kritik Şartlar</div>
      <div><strong>Deneyim:</strong> ${escapeHtml(parsed.deneyim)} &nbsp;•&nbsp; <strong>Araçlar:</strong> ${escapeHtml(parsed.araclar)}</div>
      <div><strong>İngilizce:</strong> ${escapeHtml(parsed.ingilizce)} &nbsp;•&nbsp; <strong>Askerlik:</strong> ${escapeHtml(parsed.askerlik)} &nbsp;•&nbsp; <strong>Eğitim:</strong> ${escapeHtml(parsed.egitim)}</div>
    </div>

    ${descText ? `<div class="visit-rich-desc">${escapeHtml(descText)}</div>` : ""}

    <div class="visit-rich-meta">
      <span>${escapeHtml(job.erp_type || "ERP")}${levelTag} • ${escapeHtml(job.source || "")}</span>
      ${info.mail ? `<span>📝 Mail / Not: ${escapeHtml(info.mail)}</span>` : ""}
      ${job.apply_email ? `<span>✉️ İlan Maili: ${escapeHtml(job.apply_email)}</span>` : ""}
    </div>

    <div class="visit-rich-tools">
      ${hrHtml}
      <button class="btn-copy" data-action="copy" data-id="${jobIdStr}" type="button">📋 Kopyala</button>
      <a class="visit-reopen-link" href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">↗ İlanı Aç</a>
    </div>
  `;

  const btnRep = $("btn-stats-detail-replied");
  const btnInt = $("btn-stats-detail-interview");
  const btnRej = $("btn-stats-detail-rejected");
  if (btnRep) {
    btnRep.classList.toggle("is-active", info.replied);
    btnRep.textContent = info.replied ? "✓ Dönüş Yapıldı" : "Dönüş Yapıldı";
  }
  if (btnInt) {
    btnInt.classList.toggle("is-active", info.interview);
    btnInt.textContent = info.interview ? "★ Mülakata Çağrıldım" : "Mülakata Çağrıldım";
  }
  if (btnRej) {
    btnRej.classList.toggle("is-active", info.rejected);
    btnRej.textContent = info.rejected ? "✕ Reddedildim" : "Reddedildim";
  }

  $("modal-stats-detail").classList.remove("hidden");
}

async function loadStatsAndRender() {
  const { data, error } = await sb
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (!error && Array.isArray(data)) {
    state.allJobs = data;
  }
  renderStatsView();
}

function avgScore(list) {
  if (!list.length) return 0;
  const total = list.reduce((acc, j) => acc + Number(j.ai_score || 0), 0);
  return total / list.length;
}

function buildBreakdownHtml(items, keyFn, barClass, maxRows = 5) {
  if (!items.length) {
    return `<div class="muted-hint">Henüz başvuru verisi yok.</div>`;
  }
  const map = new Map();
  items.forEach((j) => {
    const k = keyFn(j) || "Diğer";
    const info = getJobCallbackInfo(j);
    const cur = map.get(k) || { label: k, applied: 0, replied: 0, interview: 0 };
    cur.applied += 1;
    if (info.replied) cur.replied += 1;
    if (info.interview) cur.interview += 1;
    map.set(k, cur);
  });

  const sorted = Array.from(map.values())
    .sort((a, b) => b.applied - a.applied || b.replied - a.replied)
    .slice(0, maxRows);
  const maxVal = Math.max(1, sorted[0].applied);

  return sorted
    .map((row) => {
      const pct = Math.round((row.applied / maxVal) * 100);
      const subParts = [`${row.applied} başv.`];
      if (row.replied > 0) subParts.push(`${row.replied} dönüş`);
      if (row.interview > 0) subParts.push(`${row.interview} mülakat`);
      return `
        <div class="funnel-row">
          <div class="funnel-label-row">
            <span>${escapeHtml(row.label)}</span>
            <strong>${subParts.join(" • ")}</strong>
          </div>
          <div class="stat-bar-track is-thin">
            <div class="${barClass}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function toLocalYMD(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatShortDM(ymd) {
  const parts = String(ymd || "").split("-");
  return parts.length === 3 ? `${parts[2]}.${parts[1]}` : "";
}

function getStatsDateWindow() {
  if (state.statsDateMode === "today") {
    const now = new Date();
    const startMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
    const endMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
    return { startMs, endMs, label: "Bugün" };
  }
  if (state.statsDateMode === "range" && state.statsDateStart && state.statsDateEnd) {
    let s = state.statsDateStart;
    let e = state.statsDateEnd;
    if (s > e) [s, e] = [e, s];
    const [sy, sm, sd] = s.split("-").map(Number);
    const [ey, em, ed] = e.split("-").map(Number);
    const startMs = new Date(sy, sm - 1, sd, 0, 0, 0, 0).getTime();
    const endMs = new Date(ey, em - 1, ed, 23, 59, 59, 999).getTime();
    return { startMs, endMs, label: `${formatShortDM(s)} - ${formatShortDM(e)}` };
  }
  return null;
}

function syncStatsDateButtons() {
  const bRange = $("btn-stats-date-range");
  const bToday = $("btn-stats-today");
  const bAll = $("btn-stats-all");
  if (bRange) {
    bRange.classList.toggle("active", state.statsDateMode === "range");
    const win = state.statsDateMode === "range" ? getStatsDateWindow() : null;
    bRange.textContent = win ? `Tarih: ${win.label}` : "Tarih Seç";
  }
  if (bToday) bToday.classList.toggle("active", state.statsDateMode === "today");
  if (bAll) bAll.classList.toggle("active", state.statsDateMode === "all");
}

function renderStatsView() {
  syncStatsDateButtons();
  const win = getStatsDateWindow();
  const inWindow = (iso) => {
    if (!win) return true;
    const ms = new Date(iso).getTime();
    return !Number.isNaN(ms) && ms >= win.startMs && ms <= win.endMs;
  };

  const appliedJobs = state.allJobs
    .filter((j) => j.status === "applied" && inWindow(getJobCallbackInfo(j).appliedAt))
    .sort((a, b) =>
      String(a.company_name || "").localeCompare(String(b.company_name || ""), "tr", { sensitivity: "base" })
    );

  const appliedIdSet = new Set(appliedJobs.map((j) => String(j.id)));
  const scopedJobs = win
    ? state.allJobs.filter((j) => inWindow(j.created_at) || appliedIdSet.has(String(j.id)))
    : state.allJobs;

  const totalJobs = scopedJobs.length;
  const laterCount = scopedJobs.filter((j) => j.status === "later").length;
  const dismissedCount = scopedJobs.filter((j) => j.status === "dismissed").length;
  const newCount = scopedJobs.filter((j) => j.status === "new").length;

  const appliedCount = appliedJobs.length;
  const repliedJobs = appliedJobs.filter((j) => getJobCallbackInfo(j).replied);
  const interviewJobs = appliedJobs.filter((j) => getJobCallbackInfo(j).interview);
  const rejectedJobs = appliedJobs.filter((j) => getJobCallbackInfo(j).rejected);

  const repliedCount = repliedJobs.length;
  const interviewCount = interviewJobs.length;
  const rejectedCount = rejectedJobs.length;
  const notRepliedCount = appliedJobs.filter((j) => {
    const inf = getJobCallbackInfo(j);
    return !inf.replied && !inf.rejected;
  }).length;
  const mailFilledCount = appliedJobs.filter((j) => getJobCallbackInfo(j).mail.trim() !== "").length;

  const applyPctNum = totalJobs > 0 ? (appliedCount / totalJobs) * 100 : 0;
  const replyPctNum = appliedCount > 0 ? (repliedCount / appliedCount) * 100 : 0;
  const interviewPctNum = appliedCount > 0 ? (interviewCount / appliedCount) * 100 : 0;
  const rejectedPctNum = appliedCount > 0 ? (rejectedCount / appliedCount) * 100 : 0;
  const replyToInterviewPctNum = repliedCount > 0 ? (interviewCount / repliedCount) * 100 : 0;

  const applyPctStr = applyPctNum.toFixed(1);
  const replyPctStr = replyPctNum.toFixed(1);
  const interviewPctStr = interviewPctNum.toFixed(1);
  const rejectedPctStr = rejectedPctNum.toFixed(1);
  const replyToInterviewPctStr = replyToInterviewPctNum.toFixed(1);

  const oneInReply = repliedCount > 0 ? Math.round(appliedCount / repliedCount) : null;
  const oneInInterview = interviewCount > 0 ? Math.round(appliedCount / interviewCount) : null;

  const avgAll = avgScore(scopedJobs);
  const avgApplied = avgScore(appliedJobs);
  const avgReplied = avgScore(repliedJobs);
  const avgInterview = avgScore(interviewJobs);

  const scoreBands = [
    { label: "9–10 Puan (Süper Uyum)", min: 9, max: 10 },
    { label: "7–8 Puan (Güçlü Uyum)", min: 7, max: 8 },
    { label: "5–6 Puan (Orta Uyum)", min: 5, max: 6 },
    { label: "1–4 Puan (Düşük Uyum)", min: 1, max: 4 },
  ];
  const scoreBandHtml = scoreBands
    .map((b) => {
      const bandApplied = appliedJobs.filter((j) => {
        const s = Math.round(Number(j.ai_score || 0));
        return s >= b.min && s <= b.max;
      });
      const bandReplied = bandApplied.filter((j) => getJobCallbackInfo(j).replied).length;
      const pct = bandApplied.length > 0 ? Math.round((bandReplied / bandApplied.length) * 100) : 0;
      return `
        <div class="funnel-row">
          <div class="funnel-label-row">
            <span>${b.label}</span>
            <strong>${bandApplied.length} başv. / ${bandReplied} dönüş (%${pct})</strong>
          </div>
          <div class="stat-bar-track is-thin">
            <div class="stat-bar-fill-green" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join("");

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  let last7Count = 0;
  let earliestAppliedMs = null;
  let oldestWaitingJob = null;
  let oldestWaitingMs = null;

  appliedJobs.forEach((j) => {
    const info = getJobCallbackInfo(j);
    const ms = new Date(info.appliedAt).getTime();
    if (!Number.isNaN(ms)) {
      if (nowMs - ms <= sevenDaysMs) last7Count += 1;
      if (earliestAppliedMs === null || ms < earliestAppliedMs) earliestAppliedMs = ms;
      if (!info.replied && !info.rejected && (oldestWaitingMs === null || ms < oldestWaitingMs)) {
        oldestWaitingMs = ms;
        oldestWaitingJob = j;
      }
    }
  });

  const activeDays = earliestAppliedMs !== null
    ? Math.max(1, Math.ceil((nowMs - earliestAppliedMs) / (24 * 60 * 60 * 1000)))
    : 1;
  const dailyTempo = appliedCount > 0 ? (appliedCount / activeDays).toFixed(1) : "0.0";
  const oldestWaitingDays = oldestWaitingMs !== null
    ? Math.max(0, Math.floor((nowMs - oldestWaitingMs) / (24 * 60 * 60 * 1000)))
    : null;
  const oldestWaitingLabel = oldestWaitingJob
    ? `${oldestWaitingJob.company_name} (${oldestWaitingDays === 0 ? "bugün" : `${oldestWaitingDays} gün`})`
    : "Bekleyen yok";

  const cityBreakdownHtml = buildBreakdownHtml(
    appliedJobs,
    (j) => normalizeCityClient(j.location),
    "stat-bar-fill-blue",
    5
  );
  const erpBreakdownHtml = buildBreakdownHtml(
    appliedJobs,
    (j) => j.erp_type || "ERP",
    "stat-bar-fill-purple",
    5
  );
  const sourceBreakdownHtml = buildBreakdownHtml(
    appliedJobs,
    (j) => j.source || "Diğer",
    "stat-bar-fill-yellow",
    4
  );

  $("stats-header-badge").textContent = `${appliedCount} Başvuru • ${repliedCount} Dönüş • ${interviewCount} Mülakat • ${rejectedCount} Ret`;
  $("stats-applied-subcount").textContent = `${appliedCount} şirket`;

  const listEl = $("stats-applied-list");
  if (!appliedJobs.length) {
    listEl.innerHTML = `<div class="empty-state">${win ? `Seçilen dönem (${escapeHtml(win.label)}) için başvuru kaydı bulunamadı.` : `Henüz "Başvurdum" olarak işaretlenmiş ilan yok.`}</div>`;
  } else {
    listEl.innerHTML = appliedJobs
      .map((job) => {
        const jId = escapeHtml(String(job.id));
        const info = getJobCallbackInfo(job);
        const cleanCity = normalizeCityClient(job.location);
        const cardCls = info.rejected
          ? "has-rejected"
          : info.interview
          ? "has-interview"
          : info.replied
          ? "has-callback"
          : "";

        return `
          <article class="stats-app-card ${cardCls}" data-stats-id="${jId}">
            <div class="stats-app-left">
              <div class="stats-company-top">
                <div class="stats-company-row">
                  <div class="stats-company-name">${escapeHtml(job.company_name || "Belirtilmemiş Firma")}</div>
                  <span class="stats-job-sub">(${escapeHtml(job.title)} • ${escapeHtml(cleanCity)} • ${escapeHtml(job.ai_score)}/10)</span>
                </div>
                <button type="button" class="btn-stats-detail" data-open-stats-detail-id="${jId}">Detay</button>
              </div>

              <div class="stats-applied-date">Başvuru Tarihi: ${formatDateTR(info.appliedAt)}</div>

              <div class="stats-mail-block">
                <label class="stats-mail-label" for="mail-input-${jId}">Ulaşılan Mail Adresi / Başvuru Notu</label>
                <input
                  type="text"
                  id="mail-input-${jId}"
                  class="stats-mail-input"
                  data-mail-job-id="${jId}"
                  value="${escapeHtml(info.mail)}"
                  placeholder="Ulaştığınız mail adresini ya da notu buraya yazınız..."
                />
              </div>
            </div>

            <div class="stats-app-right">
              <button
                type="button"
                class="btn-callback-toggle ${info.replied ? "is-replied" : ""}"
                data-toggle-callback-id="${jId}"
              >
                ${info.replied ? "✓ Dönüş Yapıldı" : "Dönüş Yapıldı"}
              </button>

              <button
                type="button"
                class="btn-interview-toggle ${info.interview ? "is-interview" : ""}"
                data-toggle-interview-id="${jId}"
              >
                ${info.interview ? "★ Mülakata Çağrıldım" : "Mülakata Çağrıldım"}
              </button>

              <button
                type="button"
                class="btn-rejected-toggle ${info.rejected ? "is-rejected" : ""}"
                data-toggle-rejected-id="${jId}"
              >
                ${info.rejected ? "✕ Reddedildim" : "Reddedildim"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const interviewChipsHtml = interviewJobs.length
    ? `<div class="stat-replied-chips">${interviewJobs
        .map((j) => `<span class="stat-interview-chip">${escapeHtml(j.company_name)}</span>`)
        .join("")}</div>`
    : `<div class="muted-hint">Henüz mülakat işaretlenmedi.</div>`;

  const repliedChipsHtml = repliedJobs.length
    ? `<div class="stat-replied-chips">${repliedJobs
        .map((j) => `<span class="stat-replied-chip">${escapeHtml(j.company_name)}</span>`)
        .join("")}</div>`
    : `<div class="muted-hint">Henüz dönüş işaretlenmedi.</div>`;

  const rejectedChipsHtml = rejectedJobs.length
    ? `<div class="stat-replied-chips">${rejectedJobs
        .map((j) => `<span class="stat-rejected-chip">${escapeHtml(j.company_name)}</span>`)
        .join("")}</div>`
    : `<div class="muted-hint">Henüz ret işaretlenmedi.</div>`;

  $("stats-summary-box").innerHTML = `
    <div class="stat-metric-box">
      <div class="stat-metric-title">Özet Dönüş &amp; Mülakat Oranları</div>
      <div class="stat-kpi-grid">
        <div class="stat-kpi-card">
          <span class="stat-kpi-label">Dönüş Oranı</span>
          <span class="stat-big-percent">%${replyPctStr}</span>
          <span class="stat-kpi-sub">${repliedCount} / ${appliedCount} başvuru</span>
        </div>
        <div class="stat-kpi-card">
          <span class="stat-kpi-label">Mülakat Oranı</span>
          <span class="stat-big-percent is-yellow">%${interviewPctStr}</span>
          <span class="stat-kpi-sub">${interviewCount} / ${appliedCount} başvuru</span>
        </div>
        <div class="stat-kpi-card">
          <span class="stat-kpi-label">Dönüş → Mülakat</span>
          <span class="stat-big-percent is-purple">%${replyToInterviewPctStr}</span>
          <span class="stat-kpi-sub">${interviewCount} / ${repliedCount} dönüş</span>
        </div>
        <div class="stat-kpi-card">
          <span class="stat-kpi-label">Ret Oranı</span>
          <span class="stat-big-percent is-red">%${rejectedPctStr}</span>
          <span class="stat-kpi-sub">${rejectedCount} / ${appliedCount} başvuru</span>
        </div>
      </div>

      <div class="stat-bar-track">
        <div class="stat-bar-fill-yellow" style="width:${Math.round(interviewPctNum)}%" title="Mülakat"></div>
        <div class="stat-bar-fill-green" style="width:${Math.max(0, Math.round(replyPctNum - interviewPctNum))}%" title="Sadece Dönüş"></div>
        <div class="stat-bar-fill-red" style="width:${Math.round(rejectedPctNum)}%" title="Reddedildim"></div>
      </div>

      <div class="stat-kv-row"><span>Havuz → Başvuru:</span><strong>%${applyPctStr} (${appliedCount}/${totalJobs})</strong></div>
      <div class="stat-kv-row"><span>Dönüş Sıklığı:</span><strong>${oneInReply ? `${oneInReply} başvuruda 1 dönüş` : "Henüz veri yok"}</strong></div>
      <div class="stat-kv-row"><span>Mülakat Sıklığı:</span><strong>${oneInInterview ? `${oneInInterview} başvuruda 1 mülakat` : "Henüz veri yok"}</strong></div>
      <div class="stat-story-line">${totalJobs} ilandan <strong>${appliedCount}</strong>'ine başvuruldu; <strong>${repliedCount}</strong> dönüş, <strong>${interviewCount}</strong> mülakat, <strong>${rejectedCount}</strong> ret, <strong>${notRepliedCount}</strong> bekleyen.</div>
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Yatay Başvuru Hunisi</div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Havuzdaki Toplam İlan</span><strong>${totalJobs} (%100)</strong></div>
        <div class="stat-bar-track"><div class="stat-bar-fill-gray" style="width:${totalJobs > 0 ? 100 : 0}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Başvurulan</span><strong>${appliedCount} (%${applyPctStr})</strong></div>
        <div class="stat-bar-track"><div class="stat-bar-fill-blue" style="width:${Math.round(applyPctNum)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Dönüş Yapıldı</span><strong>${repliedCount} (%${replyPctStr})</strong></div>
        <div class="stat-bar-track"><div class="stat-bar-fill-green" style="width:${Math.round(replyPctNum)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Mülakata Çağrıldım</span><strong>${interviewCount} (%${interviewPctStr})</strong></div>
        <div class="stat-bar-track"><div class="stat-bar-fill-yellow" style="width:${Math.round(interviewPctNum)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Reddedildim</span><strong>${rejectedCount} (%${rejectedPctStr})</strong></div>
        <div class="stat-bar-track"><div class="stat-bar-fill-red" style="width:${Math.round(rejectedPctNum)}%"></div></div>
      </div>
      <div class="stat-kv-row" style="margin-top:2px;">
        <span>Yeni: <strong>${newCount}</strong></span>
        <span>Sonra: <strong style="color:#FFC90E;">${laterCount}</strong></span>
        <span>Boşver: <strong style="color:#EB3324;">${dismissedCount}</strong></span>
      </div>
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Ortalama Uyum Puanı Karşılaştırması</div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Tüm İlan Havuzu</span><strong>${avgAll.toFixed(1)} / 10</strong></div>
        <div class="stat-bar-track is-thin"><div class="stat-bar-fill-gray" style="width:${Math.round(avgAll * 10)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Başvurulan İlanlar</span><strong>${avgApplied.toFixed(1)} / 10</strong></div>
        <div class="stat-bar-track is-thin"><div class="stat-bar-fill-blue" style="width:${Math.round(avgApplied * 10)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Dönüş Yapan İlanlar</span><strong>${repliedCount ? `${avgReplied.toFixed(1)} / 10` : "-"}</strong></div>
        <div class="stat-bar-track is-thin"><div class="stat-bar-fill-green" style="width:${Math.round(avgReplied * 10)}%"></div></div>
      </div>
      <div class="funnel-row">
        <div class="funnel-label-row"><span>Mülakata Çağıran İlanlar</span><strong>${interviewCount ? `${avgInterview.toFixed(1)} / 10` : "-"}</strong></div>
        <div class="stat-bar-track is-thin"><div class="stat-bar-fill-yellow" style="width:${Math.round(avgInterview * 10)}%"></div></div>
      </div>
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Puan Bandına Göre Dönüş Performansı</div>
      ${scoreBandHtml}
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Şehre Göre Başvurular (İlk 5)</div>
      ${cityBreakdownHtml}
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">ERP Türüne Göre Başvurular</div>
      ${erpBreakdownHtml}
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Kaynağa Göre Başvurular</div>
      ${sourceBreakdownHtml}
    </div>

    <div class="stat-metric-box">
      <div class="stat-metric-title">Başvuru Temposu &amp; Bekleme</div>
      <div class="stat-kv-row"><span>Son 7 Günde Başvuru:</span><strong>${last7Count}</strong></div>
      <div class="stat-kv-row"><span>Günlük Ortalama Tempo:</span><strong>${dailyTempo} başvuru/gün</strong></div>
      <div class="stat-kv-row"><span>Mail Kaydı Girilen Firma:</span><strong>${mailFilledCount} / ${appliedCount}</strong></div>
      <div class="stat-kv-row"><span>En Uzun Bekleyen:</span><strong style="color:#FFC90E;">${escapeHtml(oldestWaitingLabel)}</strong></div>
      <div class="stat-metric-title" style="margin-top:4px;">Mülakata Çağıranlar</div>
      ${interviewChipsHtml}
      <div class="stat-metric-title" style="margin-top:4px;">Dönüş Yapanlar</div>
      ${repliedChipsHtml}
      <div class="stat-metric-title" style="margin-top:4px;">Reddedilenler</div>
      ${rejectedChipsHtml}
    </div>
  `;
}

$("stats-applied-list").addEventListener("click", (e) => {
  const detailBtn = e.target.closest("button[data-open-stats-detail-id]");
  if (detailBtn) {
    const job = findKnownJob(detailBtn.dataset.openStatsDetailId);
    if (job) openStatsDetailModal(job);
    return;
  }

  const cbBtn = e.target.closest("button[data-toggle-callback-id]");
  if (cbBtn) {
    const jobIdStr = cbBtn.dataset.toggleCallbackId;
    const job = findKnownJob(jobIdStr);
    const cur = getJobCallbackInfo(job || { id: jobIdStr });
    persistJobCallback(jobIdStr, { replied: !cur.replied });
    return;
  }

  const intBtn = e.target.closest("button[data-toggle-interview-id]");
  if (intBtn) {
    const jobIdStr = intBtn.dataset.toggleInterviewId;
    const job = findKnownJob(jobIdStr);
    const cur = getJobCallbackInfo(job || { id: jobIdStr });
    persistJobCallback(jobIdStr, { interview: !cur.interview });
    return;
  }

  const rejBtn = e.target.closest("button[data-toggle-rejected-id]");
  if (rejBtn) {
    const jobIdStr = rejBtn.dataset.toggleRejectedId;
    const job = findKnownJob(jobIdStr);
    const cur = getJobCallbackInfo(job || { id: jobIdStr });
    persistJobCallback(jobIdStr, { rejected: !cur.rejected });
  }
});

$("stats-applied-list").addEventListener("change", (e) => {
  const inp = e.target.closest("input[data-mail-job-id]");
  if (!inp) return;
  persistJobCallback(inp.dataset.mailJobId, { mail: inp.value.trim() });
});

$("stats-applied-list").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("input[data-mail-job-id]")) {
    e.preventDefault();
    e.target.blur();
  }
});

/* ==================== ANAHTAR KELİMELER POP-UP ==================== */
async function openKeywordsModal() {
  $("modal-keywords").classList.remove("hidden");
  await loadKeywordsModalData();
}

async function loadKeywordsModalData() {
  const [{ data: kwData }, { data: blData }] = await Promise.all([
    sb.from("search_keywords").select("*").order("id", { ascending: true }),
    sb.from("blacklist_keywords").select("*").order("id", { ascending: true }),
  ]);

  state.approvedKeywords = kwData || [];
  state.blockedKeywords = blData || [];

  $("approved-kw-list").innerHTML = state.approvedKeywords
    .map(
      (k) => `
      <span class="kw-chip kw-chip-green">
        ${escapeHtml(k.keyword)}
        <button data-del-kw="${escapeHtml(String(k.id))}" data-kw-text="${escapeHtml(k.keyword)}" type="button" title="Sil">✕</button>
      </span>
    `
    )
    .join("");

  $("blocked-kw-list").innerHTML = state.blockedKeywords
    .map(
      (b) => `
      <span class="kw-chip kw-chip-red">
        ${escapeHtml(b.keyword)} ${b.scope === "company" ? "(Firma)" : ""}
        <button data-del-bl="${escapeHtml(String(b.id))}" data-bl-text="${escapeHtml(b.keyword)}" type="button" title="Sil">✕</button>
      </span>
    `
    )
    .join("");
}

$("btn-open-keywords").addEventListener("click", openKeywordsModal);

$("btn-add-approved-kw").addEventListener("click", async () => {
  const val = $("input-approved-kw").value.trim();
  if (!val) return;
  const { error } = await sb.from("search_keywords").insert({ keyword: val, category: "custom", is_active: true });
  if (!error) {
    $("input-approved-kw").value = "";
    await loadKeywordsModalData();
    await logPanelAction("Kelime", `Onaylı arama kelimesi eklendi: "${val}".`, "success");
    showToast("Onaylı kelime eklendi.");
  }
});

$("approved-kw-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-del-kw]");
  if (!btn) return;
  const kwText = btn.dataset.kwText || "";
  await sb.from("search_keywords").delete().eq("id", btn.dataset.delKw);
  await loadKeywordsModalData();
  await logPanelAction("Kelime", `Onaylı arama kelimesi silindi: "${kwText}".`, "info");
});

$("btn-add-blocked-kw").addEventListener("click", async () => {
  const val = $("input-blocked-kw").value.trim();
  const scope = $("select-blocked-scope").value || "title";
  if (!val) return;
  const { error } = await sb.from("blacklist_keywords").insert({ keyword: val, scope });
  if (!error) {
    $("input-blocked-kw").value = "";
    await loadKeywordsModalData();
    await logPanelAction("Kelime", `Yasaklı kelime eklendi (${scope}): "${val}".`, "warning");
    showToast("Yasaklı kelime eklendi.");
  }
});

$("blocked-kw-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-del-bl]");
  if (!btn) return;
  const blText = btn.dataset.blText || "";
  await sb.from("blacklist_keywords").delete().eq("id", btn.dataset.delBl);
  await loadKeywordsModalData();
  await logPanelAction("Kelime", `Yasaklı kelime silindi: "${blText}".`, "info");
});

/* ==================== OTO TARAMA POP-UP ==================== */
$("btn-open-autoscan").addEventListener("click", () => {
  const cur = state.settings ? Number(state.settings.scans_per_day ?? 3) : 3;
  $("slider-scans-per-day").value = cur;
  renderAutoScanPreview(cur);
  $("modal-autoscan").classList.remove("hidden");
});

$("slider-scans-per-day").addEventListener("input", (e) => {
  renderAutoScanPreview(Number(e.target.value));
});

$("btn-save-autoscan").addEventListener("click", async () => {
  const val = Number($("slider-scans-per-day").value);
  const { error } = await sb.from("bot_settings").update({ scans_per_day: val }).eq("id", 1);
  if (!error) {
    $("modal-autoscan").classList.add("hidden");
    const slots = computeSlotsPreview(val).join(", ");
    await logPanelAction("Panel", `Oto tarama güncellendi: Günde ${val} kez [${slots}].`, "success");
    await loadSettings();
    showToast(`Oto tarama günlük ${val} kez olarak kaydedildi.`);
  }
});

/* ==================== MANUEL ARAMA / İPTAL / TEST ==================== */
async function triggerWorkflow(mode) {
  if (!state.session) return;
  const label = mode === "test" ? "Sistem Testi" : "Manuel Arama";
  showToast(`${label} tetikleniyor...`);
  state.userScrolledLogsUp = false;
  applyScanningLockUI(true);

  try {
    const resp = await fetch(`${WORKER_URL}/trigger`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${state.session.access_token}`,
      },
      body: JSON.stringify({ mode }),
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok) {
      applyScanningLockUI(false);
      await logPanelAction("Panel", `${label} tetikleme hatası: ${data.error || resp.status}`, "error");
      showToast(data.error || "Tetikleme başarısız.");
    } else {
      showToast(`${label} başlatıldı, loglar akıyor.`);
      await refreshAll();
    }
  } catch (err) {
    applyScanningLockUI(false);
    await logPanelAction("Panel", `${label} bağlantı hatası: ${err.message}`, "error");
    showToast(`Bağlantı hatası: ${err.message}`);
  }
}

async function cancelRunningScan() {
  if (!state.session) return;
  [$("btn-manual-scan"), $("btn-mobile-manual-scan")].forEach((b) => {
    if (!b) return;
    b.disabled = true;
    b.textContent = "İptal ediliyor...";
  });
  try {
    const resp = await fetch(`${WORKER_URL}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${state.session.access_token}` },
    });
    const data = await resp.json();
    if (resp.ok && data.ok) {
      showToast("Tarama iptal edildi.");
      await refreshAll();
    } else {
      showToast(data.error || "İptal isteği başarısız.");
      await loadSettings();
    }
  } catch (err) {
    showToast(`İptal hatası: ${err.message}`);
    await loadSettings();
  }
}

function handleManualScanClick() {
  if (state.settings && state.settings.is_running) {
    cancelRunningScan();
  } else {
    triggerWorkflow("manual");
  }
}

$("btn-manual-scan").addEventListener("click", handleManualScanClick);
$("btn-mobile-manual-scan").addEventListener("click", handleManualScanClick);

$("btn-run-test").addEventListener("click", () => triggerWorkflow("test"));

/* ==================== TÜM İLANLAR & SAHİBİNDEN TARZI PUAN FİLTRESİ ==================== */
$("btn-go-all-jobs").addEventListener("click", () => switchView("all-jobs"));
$("btn-mobile-all-jobs").addEventListener("click", () => switchView("all-jobs"));
$("btn-go-all-logs").addEventListener("click", () => switchView("all-logs"));
document.querySelectorAll(".back-home-btn").forEach((b) => {
  b.addEventListener("click", () => switchView("dashboard"));
});

function renderScoreFilterDrawer() {
  const counts = {};
  for (let s = 1; s <= 10; s++) counts[s] = 0;
  state.allJobs.forEach((j) => {
    const sc = Math.max(1, Math.min(10, Math.round(Number(j.ai_score || 0))));
    counts[sc] = (counts[sc] || 0) + 1;
  });

  const optsEl = $("score-filter-options");
  if (optsEl) {
    const rows = [];
    for (let s = 1; s <= 10; s++) {
      const checked = state.selectedScores.has(s) ? "checked" : "";
      rows.push(`
        <label class="score-drawer-item">
          <span class="score-drawer-item-left">
            <input type="checkbox" data-score-val="${s}" ${checked} />
            <span>${s} Puan</span>
          </span>
          <span class="score-drawer-count">(${counts[s]})</span>
        </label>
      `);
    }
    optsEl.innerHTML = rows.join("");
  }

  const badge = $("score-filter-badge");
  if (badge) {
    const sz = state.selectedScores.size;
    if (sz === 10) {
      badge.textContent = "Tümü";
    } else if (sz === 0) {
      badge.textContent = "Seçilmedi";
    } else {
      const sorted = Array.from(state.selectedScores).sort((a, b) => a - b);
      badge.textContent = sorted.length <= 4 ? sorted.join(", ") : `${sorted.length} seçili`;
    }
  }
}

$("btn-score-filter").addEventListener("click", (e) => {
  e.stopPropagation();
  renderScoreFilterDrawer();
  $("score-filter-drawer").classList.toggle("hidden");
});

$("score-filter-drawer").addEventListener("click", (e) => {
  e.stopPropagation();
});

$("score-filter-options").addEventListener("change", (e) => {
  const cb = e.target.closest("input[data-score-val]");
  if (!cb) return;
  const val = Number(cb.dataset.scoreVal);
  if (cb.checked) state.selectedScores.add(val);
  else state.selectedScores.delete(val);
  renderScoreFilterDrawer();
  applyAllJobsFilters();
});

$("btn-scores-select-all").addEventListener("click", () => {
  state.selectedScores = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  renderScoreFilterDrawer();
  applyAllJobsFilters();
});

$("btn-scores-clear-all").addEventListener("click", () => {
  state.selectedScores.clear();
  renderScoreFilterDrawer();
  applyAllJobsFilters();
});

document.addEventListener("click", (e) => {
  const wrap = $("score-filter-wrap");
  if (wrap && !wrap.contains(e.target)) {
    closeScoreDrawer();
  }
});

document.querySelectorAll(".status-tab-btn").forEach((tabBtn) => {
  tabBtn.addEventListener("click", () => {
    document.querySelectorAll(".status-tab-btn").forEach((b) => b.classList.remove("active"));
    tabBtn.classList.add("active");
    state.allJobsStatusFilter = tabBtn.dataset.statusFilter || "all";
    applyAllJobsFilters();
  });
});

function updateSelectVisibleBtnLabel() {
  const btn = $("btn-select-visible-jobs");
  if (!btn) return;
  const boxes = Array.from(document.querySelectorAll("#all-jobs-list .job-checkbox"));
  const allChecked = boxes.length > 0 && boxes.every((cb) => cb.checked);
  btn.textContent = allChecked ? "Seçimi Kaldır" : "Şu Andakileri Seç";
}

function updateLaterWaitingNotice() {
  const notice = $("later-waiting-notice");
  if (!notice) return;
  const laterCount = state.allJobs.filter((j) => j.status === "later").length;
  if (laterCount > 0) {
    notice.textContent = `${laterCount} ilan sizi bekliyor`;
    notice.classList.remove("hidden");
  } else {
    notice.textContent = "";
    notice.classList.add("hidden");
  }
}

async function loadAllJobsAndRender() {
  const { data, error } = await sb
    .from("jobs")
    .select("*")
    .order("ai_score", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(500);

  if (error) return;
  state.allJobs = data || [];

  const citySelect = $("filter-city");
  const prevCity = citySelect.value;
  const cities = Array.from(new Set(state.allJobs.map((j) => normalizeCityClient(j.location)))).sort((a, b) =>
    a.localeCompare(b, "tr")
  );
  citySelect.innerHTML =
    `<option value="">Tüm Şehirler</option>` +
    cities.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (cities.includes(prevCity)) citySelect.value = prevCity;

  renderScoreFilterDrawer();
  applyAllJobsFilters();
}

function applyAllJobsFilters() {
  const q = ($("filter-search").value || "").trim().toLowerCase();
  const city = $("filter-city").value;
  const sort = $("filter-sort").value;
  const statusFilter = state.allJobsStatusFilter || "all";

  let list = state.allJobs.filter((j) => {
    const sc = Math.max(1, Math.min(10, Math.round(Number(j.ai_score || 0))));
    if (!state.selectedScores.has(sc)) return false;

    if (statusFilter === "applied" && j.status !== "applied") return false;
    if (statusFilter === "later" && j.status !== "later") return false;
    if (statusFilter === "dismissed" && j.status !== "dismissed") return false;
    const normCity = normalizeCityClient(j.location);
    if (city && normCity !== city) return false;
    if (q) {
      const hay = `${j.title || ""} ${j.company_name || ""} ${normCity}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === "score_desc") {
    list = [...list].sort((a, b) => {
      const diff = Number(b.ai_score || 0) - Number(a.ai_score || 0);
      if (diff !== 0) return diff;
      const tDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return tDiff !== 0 ? tDiff : Number(b.id || 0) - Number(a.id || 0);
    });
  } else if (sort === "score_asc") {
    list = [...list].sort((a, b) => {
      const diff = Number(a.ai_score || 0) - Number(b.ai_score || 0);
      return diff !== 0 ? diff : Number(b.id || 0) - Number(a.id || 0);
    });
  } else if (sort === "date_desc") {
    list = [...list].sort((a, b) => {
      const tDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return tDiff !== 0 ? tDiff : Number(b.id || 0) - Number(a.id || 0);
    });
  }

  $("all-jobs-count").textContent = `${list.length} ilan`;
  updateLaterWaitingNotice();
  renderJobCards($("all-jobs-list"), list, { selectable: true });
  updateSelectVisibleBtnLabel();
}

$("filter-search").addEventListener("input", applyAllJobsFilters);
$("filter-city").addEventListener("change", applyAllJobsFilters);
$("filter-sort").addEventListener("change", applyAllJobsFilters);

async function deleteJobsByIds(rawIds) {
  if (!rawIds.length) return;
  const blockForever = state.blockDeletedEnabled;
  const idSet = new Set(rawIds.map(String));
  const targetJobs = state.allJobs.filter((j) => idSet.has(String(j.id)));
  const dbIds = targetJobs.map((j) => j.id);

  if (blockForever && targetJobs.length) {
    const hashes = targetJobs.map((j) => ({ job_hash: j.job_hash })).filter((x) => x.job_hash);
    if (hashes.length) {
      await sb.from("deleted_jobs").upsert(hashes, { onConflict: "job_hash" });
    }
  }

  await sb.from("jobs").delete().in("id", dbIds);
  await logPanelAction(
    "Panel",
    `${dbIds.length} ilan silindi (${blockForever ? "kara listeye eklendi, tekrar gelmez" : "sonraki taramada tekrar gelebilir"}).`,
    "warning"
  );
  showToast(`${dbIds.length} ilan silindi.`);
  await loadAllJobsAndRender();
  await loadDashboardJobs();
}

$("btn-delete-selected").addEventListener("click", () => {
  const checked = Array.from(document.querySelectorAll("#all-jobs-list .job-checkbox:checked")).map(
    (cb) => cb.dataset.jobId
  );
  if (!checked.length) {
    showToast("Önce silmek istediğin ilanları seç.");
    return;
  }
  openConfirm("İlanları Sil", `Seçili ${checked.length} ilan silinsin mi?`, () => deleteJobsByIds(checked));
});

$("btn-delete-all-jobs").addEventListener("click", () => {
  const allIds = state.allJobs.map((j) => String(j.id));
  if (!allIds.length) return;
  openConfirm("Tüm İlanları Sil", `Listedeki ${allIds.length} ilanın tamamı silinsin mi?`, () => deleteJobsByIds(allIds));
});

/* ==================== SİSTEMİ SIFIRLA (LOGLAR SAYFASINDA SAĞ ALT) ==================== */
$("btn-factory-reset").addEventListener("click", () => {
  openConfirm(
    "Sistemi Sıfırla",
    "Tüm ilanlar ve silinen geçmişi temizlenecek; anahtar kelimeler ve ayarlar ilk haline döndürülecek. Onaylıyor musun?",
    async () => {
      try {
        await sb.from("jobs").delete().neq("job_hash", "__never__");
        await sb.from("deleted_jobs").delete().neq("job_hash", "__never__");

        await sb.from("search_keywords").delete().neq("keyword", "__never__");
        await sb.from("search_keywords").insert(
          DEFAULT_APPROVED_KEYWORDS.map((k) => ({ ...k, is_active: true }))
        );

        await sb.from("blacklist_keywords").delete().neq("keyword", "__never__");
        await sb.from("blacklist_keywords").insert(DEFAULT_BLOCKED_KEYWORDS);

        await sb
          .from("bot_settings")
          .update({
            is_system_active: true,
            telegram_enabled: true,
            min_panel_score: 5,
            min_telegram_score: 7,
            scans_per_day: 3,
            is_running: false,
            scan_progress: 0,
            cancel_requested: false,
            last_status: "ok",
            last_auto_scan_at: null,
            last_sniper_date: null,
          })
          .eq("id", 1);

        await logPanelAction(
          "System",
          "=== SİSTEM FABRİKA AYARLARINA SIFIRLANDI ===",
          "warning"
        );
        showToast("Sistem ilk haline sıfırlandı!");
        await refreshAll();
        if (!$("view-all-jobs").classList.contains("hidden")) {
          await loadAllJobsAndRender();
        }
        if (!$("view-all-logs").classList.contains("hidden")) {
          await loadAllLogsAndRender();
        }
      } catch (err) {
        await logPanelAction("System", `Sıfırlama hatası: ${err.message}`, "error");
        showToast(`Sıfırlama hatası: ${err.message}`);
      }
    }
  );
});

async function loadAllLogsAndRender() {
  const { data, error } = await sb
    .from("system_logs")
    .select("*")
    .order("id", { ascending: false })
    .limit(1000);

  if (error) return;
  state.allLogs = (data || []).reverse();
  $("all-logs-count").textContent = `${state.allLogs.length} kayıt`;
  renderLogsBox($("all-logs-list"), state.allLogs, true);
}

$("btn-copy-5m-logs").addEventListener("click", () => {
  if (!state.allLogs.length) {
    showToast("Kopyalanacak log bulunamadı.");
    return;
  }
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  let recent = state.allLogs.filter((r) => new Date(r.created_at).getTime() >= oneHourAgo);
  let label = "Son 1 saatin logları";
  if (!recent.length) {
    const latestMs = new Date(state.allLogs[state.allLogs.length - 1].created_at).getTime();
    recent = state.allLogs.filter((r) => new Date(r.created_at).getTime() >= latestMs - 60 * 60 * 1000);
    label = "En son aktif 1 saatin logları";
  }
  const text = recent
    .map((r) => `${formatDateTR(r.created_at)} [${r.module || "SYS"}] ${r.message || ""}`)
    .join("\n");

  copyTextReliable(text).then(async (ok) => {
    if (ok) {
      showToast(`${label} kopyalandı (${recent.length} satır).`);
      await logPanelAction("Panel", `${label} panoya kopyalandı (${recent.length} satır).`, "info");
      await loadAllLogsAndRender();
    } else {
      showToast("Panoya kopyalama başarısız.");
    }
  });
});

$("btn-clear-logs").addEventListener("click", () => {
  openConfirm("Logları Sil", "Tüm sistem logları kalıcı olarak silinsin mi?", async () => {
    await sb.from("system_logs").delete().gt("id", 0);
    await logPanelAction("Panel", "Tüm geçmiş loglar temizlendi.", "info");
    showToast("Loglar temizlendi.");
    await loadAllLogsAndRender();
  });
});

/* ==================== MODAL KAPATMA & ONAY ==================== */
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    $(btn.dataset.close).classList.add("hidden");
  });
});

$("btn-confirm-cancel").addEventListener("click", closeConfirm);
$("btn-confirm-ok").addEventListener("click", async () => {
  const fn = state.confirmCallback;
  closeConfirm();
  if (typeof fn === "function") await fn();
});

/* ==================== v6.9 EK KONTROLLER ==================== */
$("btn-stats-all").addEventListener("click", () => {
  state.statsDateMode = "all";
  renderStatsView();
});

$("btn-stats-today").addEventListener("click", () => {
  state.statsDateMode = "today";
  renderStatsView();
});

$("btn-stats-date-range").addEventListener("click", () => {
  const todayStr = toLocalYMD(new Date());
  const weekAgoStr = toLocalYMD(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
  $("input-stats-start").value = state.statsDateStart || weekAgoStr;
  $("input-stats-end").value = state.statsDateEnd || todayStr;
  $("modal-stats-date").classList.remove("hidden");
});

$("btn-apply-stats-date").addEventListener("click", () => {
  const startVal = $("input-stats-start").value;
  const endVal = $("input-stats-end").value;
  if (!startVal || !endVal) {
    showToast("Lütfen başlangıç ve bitiş tarihlerini seç.");
    return;
  }
  state.statsDateStart = startVal <= endVal ? startVal : endVal;
  state.statsDateEnd = startVal <= endVal ? endVal : startVal;
  state.statsDateMode = "range";
  $("modal-stats-date").classList.add("hidden");
  renderStatsView();
});

$("btn-select-visible-jobs").addEventListener("click", () => {
  const boxes = Array.from(document.querySelectorAll("#all-jobs-list .job-checkbox"));
  if (!boxes.length) {
    showToast("Ekranda seçilecek ilan yok.");
    return;
  }
  const shouldCheck = !boxes.every((cb) => cb.checked);
  boxes.forEach((cb) => {
    cb.checked = shouldCheck;
  });
  updateSelectVisibleBtnLabel();
  showToast(shouldCheck ? `Ekrandaki ${boxes.length} ilan seçildi.` : "Seçim kaldırıldı.");
});

$("all-jobs-list").addEventListener("change", (e) => {
  if (e.target.matches(".job-checkbox")) {
    updateSelectVisibleBtnLabel();
  }
});

$("btn-deleted-help").addEventListener("click", () => {
  $("modal-deleted-help").classList.remove("hidden");
});

$("later-waiting-notice").addEventListener("click", () => {
  const laterTab = document.querySelector('.status-tab-btn[data-status-filter="later"]');
  if (laterTab) laterTab.click();
});

/* ==================== v7.0: DETAY & BAŞVURU NOTU DİNLEYİCİLERİ ==================== */
$("btn-toggle-apply-note").addEventListener("click", () => {
  setApplyNotePopupEnabled(!state.applyNotePopupEnabled);
});

$("chk-apply-note-modal").addEventListener("change", (e) => {
  setApplyNotePopupEnabled(e.target.checked);
});

$("btn-close-apply-note").addEventListener("click", closeApplyNoteModal);
$("btn-skip-apply-note").addEventListener("click", closeApplyNoteModal);
$("btn-save-apply-note").addEventListener("click", saveApplyNoteAndClose);
$("input-apply-note").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    saveApplyNoteAndClose();
  }
});

$("stats-detail-job-info").addEventListener("click", handleJobCardClick);

$("btn-stats-detail-replied").addEventListener("click", () => {
  const id = state.activeStatsDetailJobId;
  if (!id) return;
  const cur = getJobCallbackInfo(findKnownJob(id) || { id });
  persistJobCallback(id, { replied: !cur.replied });
});

$("btn-stats-detail-interview").addEventListener("click", () => {
  const id = state.activeStatsDetailJobId;
  if (!id) return;
  const cur = getJobCallbackInfo(findKnownJob(id) || { id });
  persistJobCallback(id, { interview: !cur.interview });
});

$("btn-stats-detail-rejected").addEventListener("click", () => {
  const id = state.activeStatsDetailJobId;
  if (!id) return;
  const cur = getJobCallbackInfo(findKnownJob(id) || { id });
  persistJobCallback(id, { rejected: !cur.rejected });
});

checkInitialSession();
