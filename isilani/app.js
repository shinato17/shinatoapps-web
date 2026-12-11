const SUPABASE_URL = "https://mrixfhlnwmjfbuggtanj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tIxGTY9z_odsz9Mx7godZw_w-a1aDVT";
const WORKER_URL = "https://erp-kariyer-radari-bridge.mehmethakankaya.workers.dev";
const ALLOWED_USER_ID = "fab986cf-49b7-4d90-ae42-ddecfee54542";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const state = {
  session: null,
  settings: null,
  dashboardJobs: [],
  allJobs: [],
  logs: [],
  allLogs: [],
  approvedKeywords: [],
  blockedKeywords: [],
  userScrolledLogsUp: false,
  liveSerperBalance: null,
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

function scrollToBottom(el) {
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollTop = el.scrollHeight;
  });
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
    `<div>JobSpy (LinkedIn &amp; Indeed): 0 kredi</div>`,
    `<div>X-Ray (LinkedIn Post / Kariyer / Youthall): ${xrayCreditsPerScan} kredi / tarama</div>`,
    `<div>Sniper (Türkiye SAP/Odoo/ERP Partner &amp; IT): ${sniperCreditsDay} kredi / gün</div>`,
    `<div>İK Radarı (7+ puanlı yeni firmalar): ~${hrCreditsPerScan} kredi / tarama (önbellekli)</div>`,
    `<div>Groq AI Puanlama: ~1-3 istek / tarama (1.000/gün kota)</div>`,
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

function switchView(viewName) {
  $("view-dashboard").classList.toggle("hidden", viewName !== "dashboard");
  $("view-all-jobs").classList.toggle("hidden", viewName !== "all-jobs");
  $("view-all-logs").classList.toggle("hidden", viewName !== "all-logs");

  if (viewName === "dashboard") {
    state.userScrolledLogsUp = false;
    scrollToBottom($("live-logs-box"));
  } else if (viewName === "all-jobs") {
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
    const resp = await fetch(`${WORKER_URL}/serper-balance`, {
      headers: { Authorization: `Bearer ${state.session.access_token}` },
    });
    const data = await resp.json();
    if (data && data.ok && typeof data.balance === "number") {
      state.liveSerperBalance = data.balance;
    }
    await loadSettings();
    if (!silent) showToast("Token bakiyeleri yenilendi.");
  } catch (_) {
    if (!silent) showToast("Token yenileme başarısız.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function loadSettings() {
  const { data, error } = await sb.from("bot_settings").select("*").eq("id", 1).single();
  if (error || !data) return;
  state.settings = data;

  const isRunning = Boolean(data.is_running);
  const statusBtn = $("btn-system-status");
  statusBtn.classList.remove("status-active", "status-inactive", "status-error");
  if (data.last_status === "error") {
    statusBtn.textContent = "Sorun Var!";
    statusBtn.classList.add("status-error");
  } else if (data.is_system_active) {
    statusBtn.textContent = "Sistem Aktif";
    statusBtn.classList.add("status-active");
  } else {
    statusBtn.textContent = "Sistem Kapalı";
    statusBtn.classList.add("status-inactive");
  }
  statusBtn.disabled = isRunning;

  const pScore = Number(data.min_panel_score ?? 1);
  const tScore = Number(data.min_telegram_score ?? 5);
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

  const groqRem = data.groq_remaining_requests ?? "?";
  const groqLim = data.groq_limit_requests ?? "?";
  $("credit-groq").textContent = `${groqRem}/${groqLim}`;

  const usedTotal = Number(data.serper_credits_used_total ?? 0);
  const serperLeft =
    typeof state.liveSerperBalance === "number"
      ? state.liveSerperBalance
      : Math.max(0, 2500 - usedTotal);
  $("credit-serper").textContent = `${serperLeft}/2500`;

  $("btn-manual-scan").textContent = isRunning ? "Aranıyor..." : "Manuel Arama";
  $("btn-manual-scan").disabled = isRunning;
  $("btn-run-test").disabled = isRunning;
}

async function loadDashboardJobs() {
  const minScore = state.settings ? Number(state.settings.min_panel_score ?? 1) : 1;
  const { data, error } = await sb
    .from("jobs")
    .select("*")
    .eq("status", "new")
    .gte("ai_score", minScore)
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) return;
  state.dashboardJobs = data || [];
  renderJobCards($("dashboard-jobs-list"), state.dashboardJobs, { selectable: false });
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

/* ==================== İLAN KARTLARI ==================== */
function buildGeminiCopyText(job) {
  const hrList = Array.isArray(job.hr_contacts)
    ? job.hr_contacts.map((c) => `${c.name} (${c.role}) - ${c.url}`).join(" | ")
    : "Yok";
  return [
    `Pozisyon: ${job.title}`,
    `Şirket: ${job.company_name}`,
    `Şehir: ${job.location}`,
    `Uyum Puanı: ${job.ai_score}/10 (${job.erp_type || "ERP"})`,
    `Başvuru: ${job.apply_method === "E-posta" && job.apply_email ? job.apply_email : job.url}`,
    `İK / Yetkili: ${hrList || "Yok"}`,
    `Özet: ${job.ai_reason || ""} ${job.raw_summary || ""}`.trim(),
    `Görev: Bu ilana ve aday profilime (YBS mezunu, 70 gün SAP Business One stajı, T-SQL, Python, Excel VBA) uygun kısa ve net bir başvuru mesajı/mail taslağı hazırla.`,
  ].join("\n");
}

function renderJobCards(container, jobsArr, opts = { selectable: false }) {
  if (!jobsArr.length) {
    container.innerHTML = `<div class="empty-state">Gösterilecek ilan bulunamadı.</div>`;
    return;
  }

  container.innerHTML = jobsArr
    .map((job) => {
      const hrArr = Array.isArray(job.hr_contacts) ? job.hr_contacts : [];
      const hrHtml = hrArr
        .slice(0, 3)
        .map(
          (c) =>
            `<a class="hr-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">👤 ${escapeHtml(c.name)}</a>`
        )
        .join("");

      const statusBadge =
        job.status === "applied"
          ? `<span style="color:#2AD95D;font-weight:700;">[Başvuruldu]</span>`
          : job.status === "dismissed"
          ? `<span style="color:#EB3324;font-weight:700;">[Boşverildi]</span>`
          : job.status === "archived"
          ? `<span style="color:#9AA3AD;">[Arşivlendi]</span>`
          : "";

      const checkboxHtml = opts.selectable
        ? `<input type="checkbox" class="job-checkbox" data-job-id="${job.id}" />`
        : "";

      return `
        <article class="job-card" data-id="${job.id}">
          <div class="job-card-top">
            <div class="job-left">
              <div class="job-select-wrap">
                ${checkboxHtml}
                <span class="job-city">${escapeHtml(job.location)} ${statusBadge}</span>
              </div>
              <div class="job-title">${escapeHtml(job.title)}</div>
              <div class="job-company">${escapeHtml(job.company_name)}</div>
            </div>
            <div class="job-right">
              <div class="job-score">Puan: ${escapeHtml(job.ai_score)}/10</div>
              <div class="job-date">${formatDateTR(job.created_at)}</div>
              <div class="job-actions">
                <a class="btn-link" href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">İlana Git</a>
                <button class="btn-apply" data-action="apply" data-id="${job.id}" type="button">Başvurdum</button>
                <button class="btn-dismiss" data-action="dismiss" data-id="${job.id}" type="button">Boşverdim</button>
              </div>
            </div>
          </div>
          <div class="job-desc">
            ${escapeHtml(job.ai_reason ? `${job.ai_reason} — ` : "")}${escapeHtml(job.raw_summary || "")}
          </div>
          <div class="job-meta-footer">
            <span>${escapeHtml(job.erp_type || "ERP")} • ${escapeHtml(job.source || "")}</span>
            ${job.apply_email ? `<span>✉️ ${escapeHtml(job.apply_email)}</span>` : ""}
            ${hrHtml}
            <button class="btn-copy" data-action="copy" data-id="${job.id}" type="button">📋 Kopyala</button>
          </div>
        </article>
      `;
    })
    .join("");
}

async function handleJobCardClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const jobId = Number(btn.dataset.id);
  const allKnown = [...state.dashboardJobs, ...state.allJobs];
  const job = allKnown.find((j) => Number(j.id) === jobId);

  if (action === "copy" && job) {
    try {
      await navigator.clipboard.writeText(buildGeminiCopyText(job));
      showToast("Gemini için ilan özeti panoya kopyalandı.");
    } catch (_) {
      showToast("Kopyalama başarısız oldu.");
    }
    return;
  }

  if (action === "apply" || action === "dismiss") {
    const newStatus = action === "apply" ? "applied" : "dismissed";
    const { error } = await sb.from("jobs").update({ status: newStatus }).eq("id", jobId);
    if (!error) {
      showToast(action === "apply" ? "Başvuruldu olarak işaretlendi." : "Boşverildi olarak işaretlendi.");
      await loadDashboardJobs();
      if (!$("view-all-jobs").classList.contains("hidden")) {
        await loadAllJobsAndRender();
      }
    }
  }
}

$("dashboard-jobs-list").addEventListener("click", handleJobCardClick);
$("all-jobs-list").addEventListener("click", handleJobCardClick);

/* ==================== SAĞ PANEL KONTROLLERİ ==================== */
$("btn-system-status").addEventListener("click", async () => {
  if (!state.settings || state.settings.is_running) return;
  if (state.settings.last_status === "error") {
    await sb.from("bot_settings").update({ last_status: "ok", is_system_active: true }).eq("id", 1);
  } else {
    const nextVal = !state.settings.is_system_active;
    await sb.from("bot_settings").update({ is_system_active: nextVal }).eq("id", 1);
  }
  await loadSettings();
});

$("slider-panel-score").addEventListener("input", (e) => {
  $("val-panel-score").textContent = `${e.target.value}/10`;
});
$("slider-panel-score").addEventListener("change", async (e) => {
  const val = Number(e.target.value);
  await sb.from("bot_settings").update({ min_panel_score: val }).eq("id", 1);
  await loadSettings();
  await loadDashboardJobs();
});

$("slider-tg-score").addEventListener("input", (e) => {
  $("val-tg-score").textContent = `${e.target.value}/10`;
});
$("slider-tg-score").addEventListener("change", async (e) => {
  const val = Number(e.target.value);
  await sb.from("bot_settings").update({ min_telegram_score: val }).eq("id", 1);
  await loadSettings();
});

$("btn-telegram-toggle").addEventListener("click", async () => {
  if (!state.settings) return;
  const nextVal = !state.settings.telegram_enabled;
  await sb.from("bot_settings").update({ telegram_enabled: nextVal }).eq("id", 1);
  await loadSettings();
  showToast(nextVal ? "Telegram bağlantısı AKTİF." : "Telegram bağlantısı PASİF.");
});

$("btn-telegram-test").addEventListener("click", async () => {
  if (!state.session) return;
  const btn = $("btn-telegram-test");
  btn.disabled = true;
  try {
    const resp = await fetch(`${WORKER_URL}/telegram-test`, {
      method: "POST",
      headers: { Authorization: `Bearer ${state.session.access_token}` },
    });
    const data = await resp.json();
    if (resp.ok && data.ok) {
      showToast("Telegram test mesajı gönderildi.");
      await loadLogs();
    } else {
      showToast(data.error || "Test mesajı gönderilemedi.");
    }
  } catch (err) {
    showToast(`Bağlantı hatası: ${err.message}`);
  } finally {
    btn.disabled = false;
  }
});

$("btn-refresh-tokens").addEventListener("click", () => refreshTokensFromWorker(false));

$("btn-credit-help").addEventListener("click", () => {
  $("modal-credit-help").classList.remove("hidden");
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
        <button data-del-kw="${k.id}" type="button" title="Sil">✕</button>
      </span>
    `
    )
    .join("");

  $("blocked-kw-list").innerHTML = state.blockedKeywords
    .map(
      (b) => `
      <span class="kw-chip kw-chip-red">
        ${escapeHtml(b.keyword)} ${b.scope === "company" ? "(Firma)" : ""}
        <button data-del-bl="${b.id}" type="button" title="Sil">✕</button>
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
    showToast("Onaylı kelime eklendi.");
  }
});

$("approved-kw-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-del-kw]");
  if (!btn) return;
  await sb.from("search_keywords").delete().eq("id", Number(btn.dataset.delKw));
  await loadKeywordsModalData();
});

$("btn-add-blocked-kw").addEventListener("click", async () => {
  const val = $("input-blocked-kw").value.trim();
  const scope = $("select-blocked-scope").value || "title";
  if (!val) return;
  const { error } = await sb.from("blacklist_keywords").insert({ keyword: val, scope });
  if (!error) {
    $("input-blocked-kw").value = "";
    await loadKeywordsModalData();
    showToast("Yasaklı kelime eklendi.");
  }
});

$("blocked-kw-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-del-bl]");
  if (!btn) return;
  await sb.from("blacklist_keywords").delete().eq("id", Number(btn.dataset.delBl));
  await loadKeywordsModalData();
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
    await loadSettings();
    showToast(`Oto tarama günlük ${val} kez olarak kaydedildi.`);
  }
});

/* ==================== MANUEL ARAMA & TEST TETİKLEYİCİ ==================== */
async function triggerWorkflow(mode) {
  if (!state.session) return;
  const label = mode === "test" ? "Sistem Testi" : "Manuel Arama";
  showToast(`${label} tetikleniyor...`);
  state.userScrolledLogsUp = false;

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
      showToast(data.error || "Tetikleme başarısız.");
    } else {
      showToast(`${label} başlatıldı, loglar akıyor.`);
      await refreshAll();
    }
  } catch (err) {
    showToast(`Bağlantı hatası: ${err.message}`);
  }
}

$("btn-manual-scan").addEventListener("click", () => triggerWorkflow("manual"));
$("btn-run-test").addEventListener("click", () => triggerWorkflow("test"));

/* ==================== TÜM İLANLAR & TÜM LOGLAR ==================== */
$("btn-go-all-jobs").addEventListener("click", () => switchView("all-jobs"));
$("btn-go-all-logs").addEventListener("click", () => switchView("all-logs"));
document.querySelectorAll(".back-home-btn").forEach((b) => {
  b.addEventListener("click", () => switchView("dashboard"));
});

async function loadAllJobsAndRender() {
  const { data, error } = await sb
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) return;
  state.allJobs = data || [];

  const citySelect = $("filter-city");
  const prevCity = citySelect.value;
  const cities = Array.from(new Set(state.allJobs.map((j) => j.location).filter(Boolean))).sort();
  citySelect.innerHTML =
    `<option value="">Tüm Şehirler</option>` +
    cities.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (cities.includes(prevCity)) citySelect.value = prevCity;

  applyAllJobsFilters();
}

function applyAllJobsFilters() {
  const q = ($("filter-search").value || "").trim().toLowerCase();
  const city = $("filter-city").value;
  const sort = $("filter-sort").value;

  let list = state.allJobs.filter((j) => {
    if (city && j.location !== city) return false;
    if (q) {
      const hay = `${j.title || ""} ${j.company_name || ""} ${j.location || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === "score_desc") {
    list = [...list].sort((a, b) => (b.ai_score || 0) - (a.ai_score || 0));
  } else if (sort === "score_asc") {
    list = [...list].sort((a, b) => (a.ai_score || 0) - (b.ai_score || 0));
  }

  $("all-jobs-count").textContent = `${list.length} ilan`;
  renderJobCards($("all-jobs-list"), list, { selectable: true });
}

$("filter-search").addEventListener("input", applyAllJobsFilters);
$("filter-city").addEventListener("change", applyAllJobsFilters);
$("filter-sort").addEventListener("change", applyAllJobsFilters);

async function deleteJobsByIds(ids) {
  if (!ids.length) return;
  const blockForever = $("chk-block-deleted").checked;
  const targetJobs = state.allJobs.filter((j) => ids.includes(Number(j.id)));

  if (blockForever && targetJobs.length) {
    const hashes = targetJobs.map((j) => ({ job_hash: j.job_hash })).filter((x) => x.job_hash);
    if (hashes.length) {
      await sb.from("deleted_jobs").upsert(hashes, { onConflict: "job_hash" });
    }
  }

  await sb.from("jobs").delete().in("id", ids);
  showToast(`${ids.length} ilan silindi${blockForever ? " (bir daha gelmeyecek)" : ""}.`);
  await loadAllJobsAndRender();
  await loadDashboardJobs();
}

$("btn-delete-selected").addEventListener("click", () => {
  const checked = Array.from(document.querySelectorAll("#all-jobs-list .job-checkbox:checked")).map((cb) =>
    Number(cb.dataset.jobId)
  );
  if (!checked.length) {
    showToast("Önce silmek istediğin ilanları seç.");
    return;
  }
  openConfirm("İlanları Sil", `Seçili ${checked.length} ilan silinsin mi?`, () => deleteJobsByIds(checked));
});

$("btn-delete-all-jobs").addEventListener("click", () => {
  const allIds = state.allJobs.map((j) => Number(j.id));
  if (!allIds.length) return;
  openConfirm("Tüm İlanları Sil", `Listedeki ${allIds.length} ilanın tamamı silinsin mi?`, () => deleteJobsByIds(allIds));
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

$("btn-copy-5m-logs").addEventListener("click", async () => {
  if (!state.allLogs.length) {
    showToast("Kopyalanacak log bulunamadı.");
    return;
  }
  const fiveMinAgo = Date.now() - 5 * 60 * 1000;
  let recent = state.allLogs.filter((r) => new Date(r.created_at).getTime() >= fiveMinAgo);
  let label = "Son 5 dakikanın logları";
  if (!recent.length) {
    const latestMs = new Date(state.allLogs[state.allLogs.length - 1].created_at).getTime();
    recent = state.allLogs.filter((r) => new Date(r.created_at).getTime() >= latestMs - 5 * 60 * 1000);
    label = "En son aktif 5 dakikanın logları";
  }
  const text = recent
    .map((r) => `${formatDateTR(r.created_at)} [${r.module || "SYS"}] ${r.message || ""}`)
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} kopyalandı (${recent.length} satır).`);
  } catch (_) {
    showToast("Panoya kopyalama başarısız.");
  }
});

$("btn-clear-logs").addEventListener("click", () => {
  openConfirm("Logları Sil", "Tüm sistem logları kalıcı olarak silinsin mi?", async () => {
    await sb.from("system_logs").delete().gt("id", 0);
    showToast("Tüm loglar silindi.");
    await loadAllLogsAndRender();
    await loadLogs();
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

checkInitialSession();