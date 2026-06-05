# Installation Guide for Shopify Web Vitals Monitor

## Quick Installation (For Non-Technical Users)

This guide will help you install the Shopify Web Vitals Monitor extension in Chrome. No coding experience required!

### Step 1: Download the Extension

1. Go to the [Releases page](https://github.com/salil-adnabu/shopify-web-vitals/releases)
2. Download the latest `shopify-web-vitals-vX.X.X.zip` file
3. Save it to your Downloads folder or Desktop

> **Building from source?** Before loading the unpacked folder, fetch the bundled `web-vitals` library:
>
> ```powershell
> Invoke-WebRequest -Uri "https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.iife.js" -OutFile "vendor/web-vitals.attribution.iife.js"
> ```
>
> See `vendor/README.md` for details. Releases bundled via `build.sh` include this file already.

### Step 2: Extract the ZIP File

**Windows:**
- Right-click the ZIP file
- Select "Extract All..."
- Choose where to extract (Desktop is fine)
- Click "Extract"

**Mac:**
- Double-click the ZIP file
- It will automatically extract to a folder

**Note:** Remember where you extracted the folder - you'll need it in the next step!

### Step 3: Open Chrome Extensions Page

1. Open Google Chrome
2. Click the three dots menu (⋮) in the top-right corner
3. Go to **More tools** → **Extensions**

**OR** simply type this in your address bar: `chrome://extensions/`

### Step 4: Enable Developer Mode

In the Extensions page:
1. Look for the **"Developer mode"** toggle in the top-right corner
2. Click to turn it ON (the toggle should be blue)

### Step 5: Load the Extension

1. Click the **"Load unpacked"** button (appears after enabling Developer mode)
2. Navigate to the folder where you extracted the ZIP file
3. Select the `shopify-web-vitals-vX.X.X` folder
4. Click "Select Folder" (Windows) or "Select" (Mac)

### Step 6: Verify Installation

✅ You should see the extension appear in your extensions list
✅ The extension icon will appear in your Chrome toolbar (puzzle piece area)

## Using the Extension

1. **Pin the extension** (optional but recommended):
   - Click the puzzle piece icon in Chrome toolbar
   - Find "Shopify Web Vitals Monitor"
   - Click the pin icon to keep it visible

2. **Open the monitoring panel**:
   - Click the extension icon
   - Click "Open side panel"

3. **Start monitoring**:
   - Navigate to your Shopify Admin
   - Open your embedded app
   - The panel will automatically capture performance metrics

## Troubleshooting

### "Load unpacked" button is not visible
- Make sure Developer Mode is turned ON (toggle should be blue)

### Extension doesn't appear after loading
- Check if you selected the correct folder (should contain `manifest.json`)
- Try refreshing the Extensions page (F5 or Cmd+R)

### Side panel won't open
- Make sure you're using Chrome version 114 or newer
- Check Chrome version: Settings → About Chrome

### No metrics appearing
- Make sure you're on a Shopify Admin page with an embedded app
- Confirm `vendor/web-vitals.attribution.iife.js` exists in the extension folder. If missing, the page console will show `[Shopify Web Vitals] web-vitals library not loaded`. Re-fetch it (see Step 1) and reload the extension.
- Try refreshing the page

## Updating the Extension

When a new version is available:
1. Download the new ZIP file
2. Extract it (can overwrite the old folder)
3. Go to `chrome://extensions/`
4. Find the extension and click the refresh icon (🔄)

## Uninstalling

1. Go to `chrome://extensions/`
2. Find "Shopify Web Vitals Monitor"
3. Click "Remove"
4. Confirm removal
5. Delete the extracted folder from your computer

## Need Help?

- Check the [README](README.md) for more details
- Report issues on [GitHub Issues](https://github.com/salil-adnabu/shopify-web-vitals/issues)

## Security Note

This extension:
- ✅ Only monitors performance metrics
- ✅ Stores data locally in your browser
- ✅ Does not send data to external servers
- ✅ Does not access sensitive information
- ✅ Only works on Shopify Admin pages