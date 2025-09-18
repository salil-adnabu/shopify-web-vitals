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
    empty.textContent = "Trigger Shopify Admin to send metrics…";
    listEl.appendChild(empty);
    return;
  }

  const when = new Date(payload.capturedAt).toLocaleString();
  metaEl.textContent = `Captured: ${when} • URL: ${payload.url}`;

  if (!payload.metrics || payload.metrics.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No matching metrics in the last capture.";
    listEl.appendChild(empty);
    return;
  }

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