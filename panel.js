const TARGET_METRICS = ["LCP", "INP", "CLS", "FCP", "TTFB"];
const UNITS = { LCP: "ms", FCP: "ms", CLS: "", TTFB: "ms", INP: "ms" };
const DISPLAY_NAMES = {
    LCP:  "Largest Contentful Paint",
    FCP:  "First Contentful Paint",
    CLS:  "Cumulative Layout Shift",
    TTFB: "Time to First Byte",
    INP:  "Interaction to Next Paint"
};

const el = (id) => document.getElementById(id);
const listEl         = el("list");
const metaEl         = el("meta");
const pauseBtn       = el("pause");
const clearBtn       = el("clear");
const themeBtn       = el("theme");
const consoleLogsBtn = el("console-logs");
const pausedBanner   = el("paused-banner");
const toastEl        = el("toast");

let captures = [];
let paused = false;
let consoleLogs = false;

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
}

function formatValue(name, value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    if (name === "CLS") return n.toFixed(3);
    if (UNITS[name] === "ms" && n >= 1000) return (n / 1000).toFixed(2);
    if (UNITS[name] === "ms") return Math.round(n).toString();
    return n.toFixed(2);
}

function unitFor(name, value) {
    if (name === "CLS") return "";
    const n = Number(value);
    if (UNITS[name] === "ms" && n >= 1000) return "s";
    return UNITS[name] || "";
}

function truncateUrl(u) {
    try {
        const url = new URL(u);
        const path = url.pathname + url.search;
        return path.length > 80 ? path.slice(0, 77) + "..." : path;
    } catch {
        return u.length > 80 ? u.slice(0, 77) + "..." : u;
    }
}

function groupBySession(items) {
    const groups = new Map();
    for (const c of items) {
        const key = c.sessionId || `nosession-${c.tabId ?? "x"}`;
        if (!groups.has(key)) {
            groups.set(key, {
                sessionId: c.sessionId,
                pageUrl: c.url || c.pageUrl || null,
                tabId: c.tabId,
                isTopFrame: c.isTopFrame,
                frameOrigin: c.frameOrigin,
                captures: []
            });
        }
        groups.get(key).captures.push(c);
    }
    return [...groups.values()];
}

function latestPerMetric(sessionCaptures) {
    const byKey = new Map();
    const sorted = sessionCaptures.slice().sort((a, b) => a.capturedAt - b.capturedAt);
    for (const c of sorted) {
        const key = c.id || `${c.name}:${c.source || "?"}:${c.sessionId}`;
        byKey.set(key, c);
    }
    const all = [...byKey.values()];
    const ordered = [];
    for (const name of TARGET_METRICS) {
        for (const c of all) if (c.name === name) ordered.push(c);
    }
    for (const c of all) {
        if (!TARGET_METRICS.includes(c.name)) ordered.push(c);
    }
    return ordered;
}

const VISIBLE_KEYS = [
    "rating", "delta", "id", "navigationType",
    "path", "url", "deviceType", "userAgent", "element_details"
];

function isPrimitive(v) {
    return v === null || v === undefined
        || typeof v === "string" || typeof v === "number" || typeof v === "boolean";
}

function formatScalar(v) {
    if (v === null) return `<span class="v-null">null</span>`;
    if (v === undefined) return `<span class="v-null">undefined</span>`;
    if (typeof v === "string") return v === "" ? `<span class="v-empty">""</span>` : `<span class="v-string">${escapeHtml(v)}</span>`;
    if (typeof v === "number") return `<span class="v-number">${v}</span>`;
    if (typeof v === "boolean") return `<span class="v-boolean">${String(v)}</span>`;
    return `<span class="v-string">${escapeHtml(String(v))}</span>`;
}

function flattenRows(obj, depth) {
    const rows = [];
    for (const [k, v] of Object.entries(obj)) {
        const depthCls = `prop-depth-${Math.min(depth, 3)}`;
        if (isPrimitive(v)) {
            rows.push(`<div class="prop-row ${depthCls}">
                <div class="prop-key">${escapeHtml(k)}</div>
                <div class="prop-val">${formatScalar(v)}</div>
            </div>`);
        } else if (Array.isArray(v)) {
            rows.push(`<div class="prop-row prop-group ${depthCls}">
                <div class="prop-key">${escapeHtml(k)}</div>
                <div class="prop-val v-muted">array(${v.length})</div>
            </div>`);
            v.forEach((item, i) => {
                if (isPrimitive(item)) {
                    rows.push(`<div class="prop-row prop-depth-${Math.min(depth + 1, 3)}">
                        <div class="prop-key">[${i}]</div>
                        <div class="prop-val">${formatScalar(item)}</div>
                    </div>`);
                } else {
                    rows.push(...flattenRows({ [`[${i}]`]: item }, depth + 1));
                }
            });
        } else if (typeof v === "object") {
            rows.push(`<div class="prop-row prop-group ${depthCls}">
                <div class="prop-key">${escapeHtml(k)}</div>
                <div class="prop-val v-muted">object</div>
            </div>`);
            rows.push(...flattenRows(v, depth + 1));
        }
    }
    return rows;
}

function renderHighlightButton(metric) {
    const selector = metric.element_details?.selector;
    if (!selector || metric.tabId == null) return "";
    const frameAttr = metric.frameId != null ? `data-frame="${metric.frameId}"` : "";
    return `<button class="highlight-btn"
        data-tab="${metric.tabId}" ${frameAttr}
        data-selector="${escapeHtml(selector)}"
        title="Scroll to and outline this element in the page">Highlight in page</button>`;
}

function renderMetricBody(metric) {
    const visible = {};
    for (const k of VISIBLE_KEYS) {
        if (metric[k] !== undefined) visible[k] = metric[k];
    }
    const highlight = renderHighlightButton(metric);
    if (Object.keys(visible).length === 0) {
        return `<div class="metric-body">${highlight}<div class="no-data muted">No additional data.</div></div>`;
    }
    const rows = flattenRows(visible, 0).join("");
    return `<div class="metric-body">${highlight}<div class="prop-table">${rows}</div></div>`;
}

function renderMetricCard(metric) {
    const status = metric.rating || "unknown";
    const formatted = formatValue(metric.name, metric.value);
    const unit = unitFor(metric.name, metric.value);
    const displayName = DISPLAY_NAMES[metric.name] || metric.name;
    return `<details class="metric-detail">
        <summary class="metric-row ${status}">
            <span class="metric-name">
                <span class="caret"></span>
                <span class="status-dot"></span>
                <span title="${escapeHtml(displayName)}">${escapeHtml(metric.name)}</span>
            </span>
            <span class="metric-value">
                ${escapeHtml(formatted)}${unit ? `<span class="metric-unit">${escapeHtml(unit)}</span>` : ""}
            </span>
        </summary>
        ${renderMetricBody(metric)}
    </details>`;
}

function renderSessionGroup(group) {
    const metrics = latestPerMetric(group.captures);
    if (metrics.length === 0) return "";
    const startedAt = Math.min(...group.captures.map(c => c.capturedAt));
    const when = new Date(startedAt).toLocaleTimeString();
    const pageUrl = group.pageUrl ? truncateUrl(group.pageUrl) : "Unknown page";
    const frameTag = group.isTopFrame === false
        ? `<span class="frame-tag" title="${escapeHtml(group.frameOrigin || "")}">iframe</span>`
        : "";
    return `<div class="session-group">
        <div class="session-header">
            <div class="session-title">${escapeHtml(pageUrl)} ${frameTag}</div>
            <div class="session-sub muted">${when} · ${group.captures.length} reading${group.captures.length === 1 ? "" : "s"}</div>
        </div>
        ${metrics.map(renderMetricCard).join("")}
    </div>`;
}

function renderSessions() {
    if (captures.length === 0) {
        metaEl.textContent = "";
        listEl.innerHTML = `<div class="empty">Waiting for web vitals... open a Shopify Admin page.</div>`;
        return;
    }
    const groups = groupBySession(captures).sort((a, b) => {
        const aMax = Math.max(...a.captures.map(c => c.capturedAt));
        const bMax = Math.max(...b.captures.map(c => c.capturedAt));
        return bMax - aMax;
    });
    metaEl.textContent = `${groups.length} page load${groups.length === 1 ? "" : "s"} · ${captures.length} reading${captures.length === 1 ? "" : "s"}`;
    listEl.innerHTML = groups.map(renderSessionGroup).join("");
}

function updatePauseUI() {
    pauseBtn.textContent = paused ? "Resume" : "Pause";
    pauseBtn.classList.toggle("paused", paused);
    pausedBanner.classList.toggle("hidden", !paused);
}

function updateConsoleLogsUI() {
    consoleLogsBtn.classList.toggle("active", consoleLogs);
}

let toastTimer = null;
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden", "fade");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.add("fade");
        toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 300);
    }, 1500);
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

clearBtn.addEventListener("click", async () => {
    const removed = captures.length;
    await chrome.storage.local.remove("webVitalsCaptures");
    chrome.action.setBadgeText({ text: "" });
    captures = [];
    renderSessions();
    showToast(removed > 0 ? `Cleared ${removed} reading${removed === 1 ? "" : "s"}` : "Nothing to clear");
});

pauseBtn.addEventListener("click", async () => {
    paused = !paused;
    await chrome.storage.local.set({ capturePaused: paused });
    updatePauseUI();
    showToast(paused ? "Capture paused" : "Capture resumed");
});

themeBtn.addEventListener("click", async () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    await chrome.storage.local.set({ theme: next });
});

consoleLogsBtn.addEventListener("click", async () => {
    consoleLogs = !consoleLogs;
    await chrome.storage.local.set({ consoleLogs });
    updateConsoleLogsUI();
});

listEl.addEventListener("click", async (e) => {
    const btn = e.target.closest(".highlight-btn");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const tabId = Number(btn.dataset.tab);
    const frameId = btn.dataset.frame ? Number(btn.dataset.frame) : null;
    const selector = btn.dataset.selector;
    if (!Number.isFinite(tabId) || !selector) return;
    const opts = frameId != null && Number.isFinite(frameId) ? { frameId } : undefined;
    try {
        const res = await chrome.tabs.sendMessage(tabId, { type: "HIGHLIGHT", selector }, opts);
        if (!res?.ok) showToast("Element not found in page");
    } catch (err) {
        showToast(`Highlight failed: ${err?.message || err}`);
    }
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.webVitalsCaptures) {
        captures = changes.webVitalsCaptures.newValue || [];
        renderSessions();
    }
    if (changes.capturePaused) {
        paused = !!changes.capturePaused.newValue;
        updatePauseUI();
    }
    if (changes.theme) {
        applyTheme(changes.theme.newValue || "light");
    }
    if (changes.consoleLogs) {
        consoleLogs = !!changes.consoleLogs.newValue;
        updateConsoleLogsUI();
    }
});

(async () => {
    const stored = await chrome.storage.local.get([
        "webVitalsCaptures", "capturePaused", "theme", "consoleLogs"
    ]);
    captures = stored.webVitalsCaptures || [];
    paused = !!stored.capturePaused;
    consoleLogs = !!stored.consoleLogs;
    applyTheme(stored.theme || "light");
    updatePauseUI();
    updateConsoleLogsUI();
    renderSessions();
})();
