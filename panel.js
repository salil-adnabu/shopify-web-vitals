const metaEl = document.getElementById("meta");
const listEl = document.getElementById("list");
const refreshBtn = document.getElementById("refresh");
const clearBtn = document.getElementById("clear");

function render(payload) {
  listEl.innerHTML = "";
  if (!payload) {
    metaEl.textContent = "No captures yet.";
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Waiting for Shopify Admin requests...";
    listEl.appendChild(empty);
    return;
  }

  const when = new Date(payload.capturedAt).toLocaleString();
  const requestInfo = payload.requestNumber ? ` • Request #${payload.requestNumber}` : "";
  const eventInfo = payload.totalEvents !== undefined ? ` • ${payload.totalEvents} events` : "";
  metaEl.textContent = `Captured: ${when}${requestInfo}${eventInfo}`;

  if (!payload.metrics || payload.metrics.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    if (payload.totalEvents > 0) {
      empty.innerHTML = `
        <div>✅ POST request detected!</div>
        <div style="margin-top: 8px; font-size: 11px;">
          Found ${payload.totalEvents} events but no performance metrics.
        </div>
        <div style="margin-top: 4px; font-size: 11px; color: #888;">
          Looking for schema: app_bridge_embedded_apps_performance_metrics/1.1
        </div>
      `;
    } else {
      empty.textContent = "Request detected but no events found.";
    }
    listEl.appendChild(empty);
    return;
  }

  // Add success header
  const header = document.createElement("div");
  header.style.cssText = "color: green; margin-bottom: 8px; font-weight: 600;";
  header.textContent = `✅ Found ${payload.metrics.length} performance metrics:`;
  listEl.appendChild(header);

  for (const m of payload.metrics) {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `
      <div class="name">${m.metric_name ?? ""}</div>
      <div class="value">${m.value ?? ""}</div>
    `;
    listEl.appendChild(row);
  }
}

refreshBtn.addEventListener("click", async () => {
  const { monorailLatest } = await chrome.storage.local.get("monorailLatest");
  render(monorailLatest);
});

clearBtn.addEventListener("click", async () => {
  await chrome.storage.local.remove("monorailLatest");
  chrome.action.setBadgeText({ text: "" });
  render(null);
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "MONORAIL_CAPTURED") {
    render(msg.payload);
  }
});

chrome.storage.local.get("monorailLatest").then(({ monorailLatest }) => render(monorailLatest));