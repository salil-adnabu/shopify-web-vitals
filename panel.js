const metaEl = document.getElementById("meta");
const listEl = document.getElementById("list");
const refreshBtn = document.getElementById("refresh");
const clearBtn = document.getElementById("clear");

function renderCaptures(captures) {
  listEl.innerHTML = "";
  
  if (!captures || captures.length === 0) {
    metaEl.textContent = "No captures yet.";
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Waiting for Shopify Admin requests...";
    listEl.appendChild(empty);
    return;
  }

  // Update meta with total count
  const totalMetrics = captures.reduce((sum, c) => sum + (c.metrics?.length || 0), 0);
  metaEl.innerHTML = `Total: ${captures.length} captures • ${totalMetrics} metrics`;

  // Display captures in reverse order (newest first)
  captures.slice().reverse().forEach((capture, index) => {
    const group = document.createElement("div");
    group.className = "capture-group";
    
    const when = new Date(capture.capturedAt).toLocaleTimeString();
    const header = document.createElement("div");
    header.className = "capture-header";
    header.innerHTML = `
      <strong>Capture #${capture.requestNumber || (captures.length - index)}</strong>
      • ${when}
      • ${capture.totalEvents || 0} events
      ${capture.hasMetrics ? `<span class="counter-badge">${capture.metrics.length} metrics</span>` : ''}
    `;
    group.appendChild(header);

    // Since we only store captures with metrics, this should always be true
    capture.metrics.forEach(m => {
      const row = document.createElement("div");
      row.className = "metric-row";
      row.innerHTML = `
        <div class="name">${m.metric_name ?? ""}</div>
        <div class="value">${m.value ?? ""}</div>
      `;
      group.appendChild(row);
    });
    
    listEl.appendChild(group);
  });
}

// Render single payload for backward compatibility
function render(payload) {
  if (payload) {
    renderCaptures([payload]);
  } else {
    renderCaptures([]);
  }
}

refreshBtn.addEventListener("click", async () => {
  const { monorailCaptures } = await chrome.storage.local.get("monorailCaptures");
  renderCaptures(monorailCaptures);
});

clearBtn.addEventListener("click", async () => {
  await chrome.storage.local.remove(["monorailCaptures", "monorailLatest"]);
  chrome.action.setBadgeText({ text: "" });
  renderCaptures([]);
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "MONORAIL_CAPTURED") {
    if (msg.allCaptures) {
      renderCaptures(msg.allCaptures);
    } else {
      render(msg.payload);
    }
  }
});

// Load existing captures on startup
chrome.storage.local.get("monorailCaptures").then(({ monorailCaptures }) => {
  if (monorailCaptures) {
    renderCaptures(monorailCaptures);
  } else {
    // Fallback to single capture for backward compatibility
    chrome.storage.local.get("monorailLatest").then(({ monorailLatest }) => {
      render(monorailLatest);
    });
  }
});