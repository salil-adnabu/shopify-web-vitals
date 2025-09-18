# Monorail Metrics Inspector

A Chrome extension that intercepts and displays Shopify App Bridge performance metrics (Web Vitals) from Monorail POST requests in a convenient side panel.

## Features

- Intercepts POST requests to `monorail-edge.shopifysvc.com/unstable/produce_batch`
- Filters for `app_bridge_embedded_apps_performance_metrics/1.1` schema events
- Displays performance metrics in a side panel:
  - TTFB (Time To First Byte)
  - CLS (Cumulative Layout Shift)
  - LCP (Largest Contentful Paint)
  - FCP (First Contentful Paint)
  - And other custom metrics
- Real-time updates with badge count
- Persistent storage of latest metrics
- Clear and refresh functionality

## Installation

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd shopify-web-vitals
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" in the top right corner

4. Click "Load unpacked" and select this project directory

5. The extension icon will appear in your Chrome toolbar

## Usage

1. Click the extension icon in the toolbar
2. Select "Open side panel" from the menu
3. Pin the side panel for easy access (optional)
4. Navigate to any Shopify Admin page
5. The side panel will automatically update when performance metrics are captured
6. Use the "Refresh" button to manually reload stored metrics
7. Use the "Clear" button to remove all stored metrics

## How It Works

The extension uses Chrome's webRequest API to intercept POST requests to Shopify's Monorail service. When a request contains App Bridge performance metrics:

1. The service worker parses the request body
2. Filters for the specific schema ID
3. Extracts metric names and values
4. Stores them in Chrome's local storage
5. Broadcasts updates to the side panel
6. Updates the badge with the count of metrics

## Development

### File Structure

```
shopify-web-vitals/
├── manifest.json       # Chrome extension configuration
├── service_worker.js   # Background script for request interception
├── panel.html         # Side panel UI structure
├── panel.js          # Side panel functionality
├── .gitignore        # Git ignore rules
├── README.md         # This file
└── CLAUDE.md         # Development guidance
```

### Key Components

- **service_worker.js**: Intercepts and processes HTTP requests
- **panel.html/js**: Provides the user interface for viewing metrics
- **manifest.json**: Configures extension permissions and components

## Permissions

The extension requires:
- `webRequest`: To intercept network requests
- `storage`: To persist captured metrics
- Host permission for `monorail-edge.shopifysvc.com`

## Future Enhancements

- Export metrics to CSV/JSON
- Historical metrics tracking
- Filtering by metric type
- Performance trending graphs
- Threshold alerts
- Multiple capture sessions

## License

[Add your license here]

## Contributing

[Add contribution guidelines if needed]