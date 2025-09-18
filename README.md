# Shopify Web Vitals Monitor

A Chrome extension that monitors and analyzes Core Web Vitals (LCP, FCP, CLS, TTFB) for Shopify Admin pages with real-time color-coded performance indicators.

![Chrome Web Store Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Chrome](https://img.shields.io/badge/Chrome-114%2B-orange)

## Screenshots

<img width="1473" height="944" alt="Screenshot 2025-09-18 at 6 23 58 PM" src="https://github.com/user-attachments/assets/f1166f51-379d-4c63-b039-735d431ea621" />

## Features

- **Real-time Web Vitals Monitoring**: Captures performance metrics from Shopify Admin pages
- **Color-Coded Indicators**: 
  - 🟢 Green: Good performance
  - 🟡 Yellow: Needs improvement
  - 🔴 Red: Poor performance
- **Core Metrics Tracked**:
  - **LCP** (Largest Contentful Paint): Good ≤ 2.5s, Poor > 4s
  - **FCP** (First Contentful Paint): Good ≤ 1.8s, Poor > 3s
  - **CLS** (Cumulative Layout Shift): Good ≤ 0.1, Poor > 0.25
  - **TTFB** (Time to First Byte): Good ≤ 800ms, Poor > 1.8s
- **Accumulates Metrics**: Stores up to 100 captures for historical analysis
- **Smart Formatting**: Automatically converts milliseconds to seconds for readability
- **Non-intrusive Side Panel**: Always accessible without blocking your work
- **Badge Notifications**: Shows metric count on extension icon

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

The extension monitors Web Vitals by intercepting telemetry data sent to Shopify's monitoring service:

1. **Intercepts** POST requests to `monorail-edge.shopifysvc.com`
2. **Filters** for App Bridge performance metrics schema
3. **Extracts** Core Web Vitals values (LCP, FCP, CLS, TTFB)
4. **Analyzes** metrics against Google's official thresholds
5. **Displays** color-coded results in the side panel
6. **Accumulates** metrics across multiple page loads for trend analysis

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

## Why This Extension?

This extension helps Shopify app developers and store owners monitor the real-world performance of their Shopify Admin pages. By visualizing Core Web Vitals with color-coded indicators, you can quickly identify performance bottlenecks and ensure a smooth user experience.

## Browser Support

- Chrome 114+ (required for Side Panel API)
- Edge 114+ (Chromium-based)

## Privacy

- All data is stored locally in your browser
- No data is transmitted to external servers
- No analytics or tracking

## License

MIT License - See [LICENSE](LICENSE) file for details

## Contributing

Contributions are welcome! Feel free to:
- Fork the repository
- Create a feature branch
- Submit a pull request
- Report issues or suggest improvements

## Disclaimer

This is an independent project and is not affiliated with or endorsed by Shopify Inc.
