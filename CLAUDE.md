# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome Extension (Manifest V3) that intercepts and displays Shopify App Bridge performance metrics from Monorail POST requests. The extension specifically targets web vitals data sent to `monorail-edge.shopifysvc.com/unstable/produce_batch`.

## Key Architecture

### Request Interception Flow
1. **service_worker.js** uses `chrome.webRequest.onBeforeRequest` to intercept POST requests
2. Filters for schema ID: `app_bridge_embedded_apps_performance_metrics/1.1`
3. Extracts `metric_name` and `value` from event payloads
4. Stores in `chrome.storage.local` and broadcasts via `chrome.runtime.sendMessage`

### UI Components
- **Side Panel**: Always-available, non-blocking UI (not a popup)
- **panel.html/js**: Displays metrics list with real-time updates
- Auto-updates when background sends `MONORAIL_CAPTURED` message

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
- **Storage Key**: Latest metrics stored under `monorailLatest` key in chrome.storage.local
- **Badge Updates**: Shows count of metrics per capture on extension icon

## Chrome Extension APIs Used

- `chrome.webRequest`: Request interception with `requestBody` access
- `chrome.storage.local`: Persistent storage across sessions
- `chrome.runtime.sendMessage`: Inter-component messaging
- `chrome.action.setBadgeText`: Visual feedback on extension icon
- `chrome.sidePanel`: Side panel UI (Manifest V3 feature)

## Performance Metrics Captured

Typical metrics from Shopify App Bridge:
- TTFB (Time To First Byte)
- CLS (Cumulative Layout Shift)
- LCP (Largest Contentful Paint)
- FCP (First Contentful Paint)
- Custom app-specific metrics

## Security Considerations

- Extension only has permission for `monorail-edge.shopifysvc.com`
- No external data transmission
- All data stored locally in browser