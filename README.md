# Shopify Web Vitals Monitor for Embedded Apps

A Chrome extension for **Shopify app developers** to monitor and analyze Core Web Vitals (LCP, FCP, CLS, TTFB) of their embedded apps within Shopify Admin, helping meet performance requirements for the **Built for Shopify** badge.

## 🎯 Who is this for?

This tool is specifically designed for:
- **Shopify embedded app developers** building apps for the Shopify App Store
- Developers working on **Built for Shopify** requirements
- Teams optimizing embedded app performance in Shopify Admin

> **Note:** This extension tracks web vitals of embedded apps running inside Shopify Admin, NOT storefront/online store performance.

![Chrome Web Store Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Chrome](https://img.shields.io/badge/Chrome-114%2B-orange)

## Screenshots

<img width="1473" height="944" alt="Screenshot 2025-09-18 at 6 23 58 PM" src="https://github.com/user-attachments/assets/f1166f51-379d-4c63-b039-735d431ea621" />

## Features

- **Real-time Embedded App Monitoring**: Captures performance metrics from your embedded app in Shopify Admin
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

### Option 1: Download Ready-to-Use ZIP (Recommended for Non-Technical Users)

1. **Download the latest release:**
   - Go to [Releases](https://github.com/salil-adnabu/shopify-web-vitals/releases)
   - Download `shopify-web-vitals-vX.X.X.zip`
   
2. **Install in Chrome:**
   - Extract the ZIP file
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the extracted folder
   
📖 **[Detailed Installation Guide for Non-Technical Users](INSTALLATION.md)**

### Option 2: Clone Repository (For Developers)

1. Clone this repository:
   ```bash
   git clone https://github.com/salil-adnabu/shopify-web-vitals.git
   cd shopify-web-vitals
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" in the top right corner

4. Click "Load unpacked" and select this project directory

5. The extension icon will appear in your Chrome toolbar

### Building from Source

To create a distributable ZIP file:
```bash
./build.sh
```
This will create `shopify-web-vitals-vX.X.X.zip` in the project directory.

## Usage

1. Install the extension in Chrome
2. Click the extension icon in the toolbar
3. Click to open the side panel
4. Navigate to your embedded app in Shopify Admin
5. The panel will automatically capture and display your app's Web Vitals
6. Use the "Refresh" button to manually reload stored metrics
7. Use the "Clear" button to remove all stored metrics

## How It Works

The extension monitors your embedded app's performance by intercepting App Bridge telemetry:

1. **Intercepts** App Bridge performance metrics sent to `monorail-edge.shopifysvc.com`
2. **Filters** for embedded app performance data (`app_bridge_embedded_apps_performance_metrics`)
3. **Extracts** Core Web Vitals values from your app
4. **Analyzes** metrics against Google's official thresholds
5. **Displays** color-coded results to help you meet Built for Shopify requirements
6. **Accumulates** metrics across multiple app loads for performance trends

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

**Built for Shopify** requires embedded apps to meet specific performance standards. This extension helps app developers:

- **Monitor real performance** of their embedded apps in production
- **Identify bottlenecks** before they impact merchant experience
- **Meet Built for Shopify requirements** for app performance
- **Track improvements** over time with historical data
- **Debug performance issues** with detailed metrics

> The Built for Shopify badge requires excellent app quality, including performance. Use this tool to ensure your app meets Shopify's standards.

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
