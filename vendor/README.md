# Vendored libraries

The extension expects this file to exist:

- `web-vitals.attribution.iife.js` — the attribution build of [web-vitals](https://github.com/GoogleChrome/web-vitals).

It is **not** committed because we don't want to vendor third-party JS in source. Fetch it once before loading the extension.

## Fetch

PowerShell:

```powershell
Invoke-WebRequest -Uri "https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.iife.js" -OutFile "vendor/web-vitals.attribution.iife.js"
```

bash / WSL / git-bash:

```bash
curl -L -o vendor/web-vitals.attribution.iife.js https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.iife.js
```

After downloading, reload the extension at `chrome://extensions`. The content script reads `window.webVitals` from this file; if it's missing, every Shopify page will log `[Shopify Web Vitals] web-vitals library not loaded` to the page console and the panel will stay empty.

## Why the attribution build?

The attribution variant attaches a `metric.attribution` object to each reading with extra debugging context — for LCP the element / sub-part timings, for INP the interaction target / processing breakdown, for CLS the largest shift source. The expandable details panel surfaces these properties.
