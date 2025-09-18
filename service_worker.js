console.log("🚀 Service Worker Started!");
console.log("📡 Registering webRequest listener for:", "https://monorail-edge.shopifysvc.com/unstable/produce_batch");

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
    console.log("🔍 Intercepted request:", details.url, details.method);
    
    if (details.method !== "POST") {
      console.log("⏭️ Skipping non-POST request");
      return;
    }

    requestCounter++;
    console.log(`📦 POST Request #${requestCounter} intercepted`);

    const rb = details.requestBody;
    if (!rb) {
      console.log("❌ No request body found");
      return;
    }

    let jsonStr = null;
    if (rb.raw && rb.raw.length > 0) {
      jsonStr = decodeBody(rb.raw);
      console.log("📝 Decoded body length:", jsonStr?.length || 0);
    }
    
    if (!jsonStr) {
      console.log("❌ Could not decode body");
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
      console.log("✅ Parsed JSON, events count:", parsed.events?.length || 0);
    } catch (e) {
      console.error("❌ JSON parse error:", e);
      return;
    }

    const metrics = extractMetrics(parsed);
    console.log("📊 Extracted metrics:", metrics);
    
    // Only store if we have metrics
    if (metrics.length === 0) {
      console.log("⏭️ No metrics found, skipping storage");
      return;
    }
    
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
    
    console.log("💾 Stored payload:", payload);
  },
  { urls: ["https://monorail-edge.shopifysvc.com/unstable/produce_batch"] },
  ["requestBody"]
);

console.log("✅ webRequest listener registered successfully!");

// Add a simple debug listener for ANY monorail request
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    console.log("🎯 ANY Monorail request detected:", {
      url: details.url,
      method: details.method,
      type: details.type,
      hasBody: !!details.requestBody
    });
  },
  { urls: ["https://monorail-edge.shopifysvc.com/*"] },
  []
);

console.log("🔍 Debug listener also registered for all monorail requests");