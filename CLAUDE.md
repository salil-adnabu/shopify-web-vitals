# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome Extension (Manifest V3) for Shopify embedded app developers to monitor their app's Core Web Vitals performance within Shopify Admin. It intercepts App Bridge performance telemetry to help developers meet Built for Shopify performance requirements. The extension specifically captures metrics from the `app_bridge_embedded_apps_performance_metrics` schema sent to `monorail-edge.shopifysvc.com/unstable/produce_batch`.

## Key Architecture

### Request Interception Flow
1. **service_worker.js** uses `chrome.webRequest.onBeforeRequest` to intercept POST requests
2. Filters for schema ID: `app_bridge_embedded_apps_performance_metrics/1.1`
3. Extracts `metric_name` and `value` from event payloads
4. Only stores captures containing web vitals metrics (ignores non-metric requests)
5. Accumulates metrics in array (up to 100 captures) in `chrome.storage.local`
6. Broadcasts updates via `chrome.runtime.sendMessage`

### UI Components
- **Side Panel**: Always-available, non-blocking UI (not a popup)
- **panel.html/js**: Displays metrics with color-coded performance indicators
- Auto-updates when background sends `MONORAIL_CAPTURED` message
- Shows accumulated metrics from multiple page loads

## Common Development Tasks

### Testing the Extension
1. Load unpacked extension from `chrome://extensions`
2. Open side panel via extension icon
3. Navigate to any Shopify Admin page
4. Monitor captured metrics in side panel

### Adding New Metric Types
Modify `extractMetrics()` in service_worker.js:112-126 to handle additional schema types or payload structures

### Debugging
- Check service worker logs: chrome://extensions → Details → Service Worker
- Side panel console: Right-click panel → Inspect

## Important Implementation Details

- **Request Body Decoding**: Raw request bodies arrive as byte arrays, decoded via `decodeBody()` function
- **Message Passing**: Uses `chrome.runtime.sendMessage` for service worker → panel communication
- **Storage Keys**: 
  - `monorailCaptures`: Array of all captures (up to 100)
  - `monorailLatest`: Single latest capture (backward compatibility)
- **Badge Updates**: Shows count of metrics per capture on extension icon
- **Color Coding**: Metrics are color-coded based on Google's Core Web Vitals thresholds:
  - Green: Good performance
  - Yellow: Needs improvement
  - Red: Poor performance

## Chrome Extension APIs Used

- `chrome.webRequest`: Request interception with `requestBody` access
- `chrome.storage.local`: Persistent storage across sessions
- `chrome.runtime.sendMessage`: Inter-component messaging
- `chrome.action.setBadgeText`: Visual feedback on extension icon
- `chrome.sidePanel`: Side panel UI (Manifest V3 feature)

## Performance Metrics Captured

Typical metrics from Shopify App Bridge with thresholds:
- **TTFB** (Time To First Byte): Good ≤ 800ms, Poor > 1800ms
- **CLS** (Cumulative Layout Shift): Good ≤ 0.1, Poor > 0.25
- **LCP** (Largest Contentful Paint): Good ≤ 2500ms, Poor > 4000ms
- **FCP** (First Contentful Paint): Good ≤ 1800ms, Poor > 3000ms
- **FID** (First Input Delay): Good ≤ 100ms, Poor > 300ms
- **INP** (Interaction to Next Paint): Good ≤ 200ms, Poor > 500ms

## Security Considerations

- Extension has permissions for:
  - `monorail-edge.shopifysvc.com` (to intercept metrics)
  - `admin.shopify.com` and `*.myshopify.com` (for request context)
- No external data transmission
- All data stored locally in browser
- Automatically limits storage to last 100 captures