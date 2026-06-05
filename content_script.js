(function () {
    const wv = (typeof webVitals !== "undefined" && webVitals)
        || (typeof globalThis !== "undefined" && globalThis.webVitals)
        || null;
    if (!wv) return;

    const sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const isTopFrame = window === window.top;

    function getDeviceType() {
        const ua = navigator.userAgent || "";
        if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
            return "tablet";
        }
        if (/Mobile|iPhone|iPod|Android|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
            return "mobile";
        }
        return "desktop";
    }

    function cssEscape(s) {
        if (window.CSS && CSS.escape) return CSS.escape(s);
        return String(s).replace(/[^\w-]/g, "\\$&");
    }

    function buildSelector(el) {
        if (!el || el.nodeType !== 1) return null;
        if (el.id) {
            const sel = `#${cssEscape(el.id)}`;
            try {
                if (document.querySelectorAll(sel).length === 1) return sel;
            } catch {}
        }
        const path = [];
        let cur = el;
        while (cur && cur.nodeType === 1 && cur !== document.body && path.length < 8) {
            if (cur.id) {
                path.unshift(`#${cssEscape(cur.id)}`);
                break;
            }
            let part = cur.tagName.toLowerCase();
            if (cur.classList && cur.classList.length) {
                const cls = [...cur.classList].slice(0, 2).map(cssEscape).join(".");
                if (cls) part += "." + cls;
            }
            const parent = cur.parentNode;
            if (parent && parent.children) {
                const sameTag = [...parent.children].filter(c => c.tagName === cur.tagName);
                if (sameTag.length > 1) {
                    part += `:nth-of-type(${sameTag.indexOf(cur) + 1})`;
                }
            }
            path.unshift(part);
            cur = cur.parentNode;
        }
        return path.join(" > ") || null;
    }

    function summarizeDomElement(el) {
        return {
            tag: (el.tagName || "").toLowerCase() || null,
            id: el.id || null,
            className: typeof el.className === "string" ? el.className : null,
            src: el.src || null,
            href: el.href || null,
            text: (el.textContent || "").trim().slice(0, 500) || null,
            innerHtml: (el.innerHTML || "").slice(0, 1000) || null,
            outerHtml: (el.outerHTML || "").slice(0, 1000) || null,
            selector: buildSelector(el)
        };
    }

    function extractElement(entries) {
        const last = entries?.[entries.length - 1];
        return last?.element || null;
    }

    function extractSize(metric) {
        if (typeof metric.size === "number") return metric.size;
        const last = metric.entries?.[metric.entries.length - 1];
        if (typeof last?.size === "number") return last.size;
        return null;
    }

    function buildElementReport(metric) {
        const el = extractElement(metric.entries);
        if (!el || typeof Element === "undefined" || !(el instanceof Element)) return null;
        const summary = summarizeDomElement(el);
        if (typeof summary.size === "number") return summary;
        const size = extractSize(metric);
        return size !== null ? { ...summary, size } : summary;
    }

    function buildPayload(source, metric) {
        return {
            source,
            name: metric.name,
            value: metric.value,
            rating: metric.rating || null,
            id: metric.id || null,
            navigationType: metric.navigationType || null,
            delta: metric.delta,
            path: location.pathname,
            url: location.href,
            deviceType: getDeviceType(),
            userAgent: navigator.userAgent || null,
            element_details: buildElementReport(metric),
            capturedAt: Date.now(),
            isTopFrame,
            sessionId
        };
    }

    const METRIC_COLORS = {
        LCP:  "#facc15",
        FCP:  "#4ade80",
        TTFB: "#fb923c",
        CLS:  "#06b6d4",
        INP:  "#a78bfa"
    };

    function formatLogValue(name, value) {
        if (name === "CLS") return Number(value).toFixed(3);
        return `${Math.round(value)}ms`;
    }

    let consoleLogs = false;
    chrome.storage.local.get("consoleLogs").then(({ consoleLogs: on }) => {
        consoleLogs = !!on;
    });
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === "local" && changes.consoleLogs) {
            consoleLogs = !!changes.consoleLogs.newValue;
        }
    });

    function logMetric(payload, metric) {
        if (!consoleLogs) return;
        const color = METRIC_COLORS[payload.name] || "#6b7280";
        const { source, ...display } = payload;
        console.log(
            `%c${payload.name}: ${formatLogValue(payload.name, payload.value)}`,
            `color: ${color}; font-weight: bold`,
            { ...display, element: extractElement(metric.entries), entries: metric.entries }
        );
    }

    function send(source, metric) {
        if (location.pathname.startsWith("/store")) return;
        const payload = buildPayload(source, metric);
        logMetric(payload, metric);
        try {
            chrome.runtime.sendMessage({ type: "WEB_VITAL", payload }, () => {
                void chrome.runtime.lastError;
            });
        } catch {}
    }

    function safe(_name, fn) {
        try { fn(); } catch {}
    }

    function subscribeLocal() {
        const opts = { reportAllChanges: true };
        safe("onLCP",  () => wv.onLCP(m  => send("Local", m), opts));
        safe("onFCP",  () => wv.onFCP(m  => send("Local", m), opts));
        safe("onCLS",  () => wv.onCLS(m  => send("Local", m), opts));
        safe("onINP",  () => wv.onINP(m  => send("Local", m), opts));
        safe("onTTFB", () => wv.onTTFB(m => send("Local", m)));
    }

    function trySubscribeShopify() {
        if (!window.shopify?.webVitals?.onReport) return false;
        window.shopify.webVitals.onReport(metrics => {
            const list = Array.isArray(metrics) ? metrics : [metrics];
            list.forEach(m => send("Shopify", m));
        });
        return true;
    }

    function pollShopify() {
        if (trySubscribeShopify()) return;
        let tries = 0;
        const max = 20;
        const interval = setInterval(() => {
            if (trySubscribeShopify() || ++tries >= max) clearInterval(interval);
        }, 500);
    }

    function highlightSelector(selector) {
        let el;
        try { el = document.querySelector(selector); } catch { return false; }
        if (!el) return false;
        try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch {}

        const overlay = document.createElement("div");
        overlay.setAttribute("data-swv-overlay", "1");
        Object.assign(overlay.style, {
            position: "fixed",
            top: "0", left: "0", width: "0", height: "0",
            border: "2px solid #ef4444",
            background: "rgba(239,68,68,0.15)",
            zIndex: "2147483647",
            pointerEvents: "none",
            transition: "opacity 0.4s ease",
            opacity: "1",
            boxSizing: "border-box"
        });
        document.body.appendChild(overlay);

        const showMs = 2500;
        const fadeMs = 400;
        const startedAt = performance.now();

        function place(target) {
            const rect = target.getBoundingClientRect();
            overlay.style.top = `${rect.top}px`;
            overlay.style.left = `${rect.left}px`;
            overlay.style.width = `${rect.width}px`;
            overlay.style.height = `${rect.height}px`;
        }

        function tick() {
            const elapsed = performance.now() - startedAt;
            if (!el || !el.isConnected) {
                try { el = document.querySelector(selector); } catch { el = null; }
            }
            if (el) place(el);
            if (elapsed >= showMs && overlay.style.opacity !== "0") {
                overlay.style.opacity = "0";
            }
            if (elapsed >= showMs + fadeMs) {
                overlay.remove();
                return;
            }
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        return true;
    }

    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
        if (msg?.type === "HIGHLIGHT" && msg.selector) {
            const ok = highlightSelector(msg.selector);
            sendResponse({ ok });
            return true;
        }
        if (msg?.type === "PING_VITALS") {
            sendResponse({ ok: true, isTopFrame, url: location.href });
            return true;
        }
    });

    subscribeLocal();
    pollShopify();
})();
