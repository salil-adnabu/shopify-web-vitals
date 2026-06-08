const STORAGE_CAPTURES = "webVitalsCaptures";
const STORAGE_PAUSED = "capturePaused";
const MAX_CAPTURES = 300;

chrome.runtime.onInstalled.addListener(() => {
    chrome.sidePanel
        .setPanelBehavior({ openPanelOnActionClick: true })
        .catch(() => {});
});

async function isPaused() {
    const { [STORAGE_PAUSED]: paused = false } =
        await chrome.storage.local.get(STORAGE_PAUSED);
    return paused;
}

let writeQueue = Promise.resolve();

function storeCapture(capture) {
    const next = writeQueue.then(async () => {
        const { [STORAGE_CAPTURES]: existing = [] } =
            await chrome.storage.local.get(STORAGE_CAPTURES);
        const captures = existing.concat([capture]);
        if (captures.length > MAX_CAPTURES) {
            captures.splice(0, captures.length - MAX_CAPTURES);
        }
        await chrome.storage.local.set({ [STORAGE_CAPTURES]: captures });
    });
    writeQueue = next.catch(e => {
        console.error("[SWV SW] storeCapture queue error:", e);
    });
    return next;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type !== "WEB_VITAL" || !msg.payload) return false;
    (async () => {
        try {
            if (await isPaused()) {
                sendResponse({ ok: true, paused: true });
                return;
            }
            await storeCapture({
                ...msg.payload,
                tabId: sender.tab?.id ?? null,
                frameId: sender.frameId ?? null,
                receivedAt: Date.now()
            });
            sendResponse({ ok: true });
        } catch (e) {
            console.error("[SWV SW] storeCapture failed:", e);
            sendResponse({ ok: false, error: String(e?.message || e) });
        }
    })();
    return true;
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_CAPTURES]) return;
    const captures = changes[STORAGE_CAPTURES].newValue || [];
    const latestByMetric = new Map();
    for (const c of captures) {
        const key = c.id || `${c.sessionId}:${c.name}`;
        latestByMetric.set(key, c);
    }
    const poor = [...latestByMetric.values()].filter(c => c.rating === "poor").length;
    chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
    chrome.action.setBadgeText({ text: poor > 0 ? String(poor) : "" });
});
