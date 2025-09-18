const metaEl = document.getElementById("meta");
const listEl = document.getElementById("list");
const refreshBtn = document.getElementById("refresh");
const clearBtn = document.getElementById("clear");

// Web Vitals thresholds based on Google's official guidelines
const THRESHOLDS = {
  LCP: { good: 2500, poor: 4000, unit: 'ms' },
  FCP: { good: 1800, poor: 3000, unit: 'ms' },
  CLS: { good: 0.1, poor: 0.25, unit: '' },
  TTFB: { good: 800, poor: 1800, unit: 'ms' },
  FID: { good: 100, poor: 300, unit: 'ms' },
  INP: { good: 200, poor: 500, unit: 'ms' }
};

function getMetricStatus(metricName, value) {
  const threshold = THRESHOLDS[metricName];
  if (!threshold) return 'unknown';
  
  const numValue = parseFloat(value);
  if (isNaN(numValue)) return 'unknown';
  
  if (numValue <= threshold.good) return 'good';
  if (numValue <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

function formatMetricValue(metricName, value) {
  const threshold = THRESHOLDS[metricName];
  const numValue = parseFloat(value);
  
  if (isNaN(numValue)) return value;
  
  // Format based on metric type
  if (metricName === 'CLS') {
    // CLS is a score, show with 3 decimal places
    return numValue.toFixed(3);
  } else if (threshold && threshold.unit === 'ms') {
    // Time-based metrics
    if (numValue >= 1000) {
      return (numValue / 1000).toFixed(2);
    }
    return Math.round(numValue).toString();
  }
  
  return numValue.toFixed(2);
}

function getMetricUnit(metricName, value) {
  const threshold = THRESHOLDS[metricName];
  if (!threshold) return '';
  
  if (metricName === 'CLS') return ''; // CLS has no unit
  
  const numValue = parseFloat(value);
  if (threshold.unit === 'ms' && numValue >= 1000) {
    return 's'; // Show seconds for values over 1000ms
  }
  
  return threshold.unit;
}

function getMetricDisplayName(metricName) {
  const displayNames = {
    'TTFB': 'Time to First Byte',
    'FCP': 'First Contentful Paint',
    'LCP': 'Largest Contentful Paint',
    'CLS': 'Cumulative Layout Shift',
    'FID': 'First Input Delay',
    'INP': 'Interaction to Next Paint'
  };
  return displayNames[metricName] || metricName;
}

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
    
    const headerLeft = document.createElement("div");
    headerLeft.innerHTML = `
      <strong>Capture #${capture.requestNumber || (captures.length - index)}</strong>
      • ${when}
      • ${capture.totalEvents || 0} events
    `;
    
    const headerRight = document.createElement("div");
    headerRight.innerHTML = `<span class="counter-badge">${capture.metrics.length} metrics</span>`;
    
    header.appendChild(headerLeft);
    header.appendChild(headerRight);
    group.appendChild(header);

    // Since we only store captures with metrics, this should always be true
    capture.metrics.forEach(m => {
      const status = getMetricStatus(m.metric_name, m.value);
      const formattedValue = formatMetricValue(m.metric_name, m.value);
      const unit = getMetricUnit(m.metric_name, m.value);
      const displayName = getMetricDisplayName(m.metric_name);
      
      const row = document.createElement("div");
      row.className = `metric-row ${status}`;
      
      const nameDiv = document.createElement("div");
      nameDiv.className = "metric-name";
      nameDiv.innerHTML = `
        <span class="status-dot"></span>
        <span title="${displayName}">${m.metric_name}</span>
      `;
      
      const valueDiv = document.createElement("div");
      valueDiv.className = `metric-value metric-${status}`;
      valueDiv.innerHTML = `
        ${formattedValue}
        ${unit ? `<span class="metric-unit">${unit}</span>` : ''}
      `;
      
      row.appendChild(nameDiv);
      row.appendChild(valueDiv);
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