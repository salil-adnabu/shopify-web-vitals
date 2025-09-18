// Service Worker initialization

function decodeBody(rawParts) {
  try {
    const chunks = rawParts.map(p => new Uint8Array(p.bytes));
    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const c of chunks) { merged.set(c, offset); offset += c.length; }
    return new TextDecoder("utf-8").decode(merged);
  } catch {
    return null;
  }
}

function extractMetrics(payloadJson) {
  const TARGET = "app_bridge_embedded_apps_performance_metrics/1.1";
  const out = [];
  if (!payloadJson || !Array.isArray(payloadJson.events)) return out;
  for (const ev of payloadJson.events) {
    if (ev?.schema_id === TARGET) {
      const p = ev.payload || {};
      if (p.metric_name != null || p.value != null) {
        out.push({ metric_name: p.metric_name ?? "", value: p.value ?? "" });
      }
    }
  }
  return out;
}

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Track all requests for debugging
let requestCounter = 0;

chrome.webRequest.onBeforeRequest.addListener(
  async (details) => {
    if (details.method !== "POST") return;

    requestCounter++;

    const rb = details.requestBody;
    if (!rb) return;

    let jsonStr = null;
    if (rb.raw && rb.raw.length > 0) {
      jsonStr = decodeBody(rb.raw);
    }
    
    if (!jsonStr) return;

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      return;
    }

    const metrics = extractMetrics(parsed);
    
    // Only store if we have metrics
    if (metrics.length === 0) return;
    
    const payload = {
      capturedAt: Date.now(),
      url: details.url,
      metrics,
      hasMetrics: true,
      totalEvents: parsed.events?.length || 0,
      requestNumber: requestCounter
    };

    // Get existing captures and append new one
    const { monorailCaptures = [] } = await chrome.storage.local.get("monorailCaptures");
    monorailCaptures.push(payload);
    
    // Keep only last 100 captures to avoid storage issues
    if (monorailCaptures.length > 100) {
      monorailCaptures.shift();
    }
    
    await chrome.storage.local.set({ 
      monorailCaptures,
      monorailLatest: payload // Keep for backward compatibility
    });
    
    chrome.runtime.sendMessage({ type: "MONORAIL_CAPTURED", payload, allCaptures: monorailCaptures });

    // Show metrics count in badge
    chrome.action.setBadgeText({ 
      text: String(metrics.length)
    });
  },
  { urls: ["https://monorail-edge.shopifysvc.com/unstable/produce_batch"] },
  ["requestBody"]
);