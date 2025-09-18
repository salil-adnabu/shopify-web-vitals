#!/bin/bash

# Build script for Shopify Web Vitals Monitor Chrome Extension
# Creates a production-ready ZIP file for distribution

VERSION=$(grep '"version"' manifest.json | cut -d'"' -f4)
EXTENSION_NAME="shopify-web-vitals-v${VERSION}"
BUILD_DIR="build"
ZIP_FILE="${EXTENSION_NAME}.zip"

echo "Building Shopify Web Vitals Monitor v${VERSION}..."

# Clean up any previous builds
rm -rf "$BUILD_DIR"
rm -f *.zip

# Create build directory
mkdir -p "$BUILD_DIR/$EXTENSION_NAME"

# Copy essential extension files
echo "Copying extension files..."
cp manifest.json "$BUILD_DIR/$EXTENSION_NAME/"
cp service_worker.js "$BUILD_DIR/$EXTENSION_NAME/"
cp panel.html "$BUILD_DIR/$EXTENSION_NAME/"
cp panel.js "$BUILD_DIR/$EXTENSION_NAME/"
cp LICENSE "$BUILD_DIR/$EXTENSION_NAME/"

# Create ZIP file
echo "Creating ZIP file..."
cd "$BUILD_DIR"
zip -r "../$ZIP_FILE" "$EXTENSION_NAME"
cd ..

# Clean up build directory
rm -rf "$BUILD_DIR"

echo "✅ Build complete!"
echo "📦 Created: $ZIP_FILE"
echo ""
echo "To install:"
echo "1. Extract the ZIP file"
echo "2. Open Chrome and go to chrome://extensions/"
echo "3. Enable 'Developer mode'"
echo "4. Click 'Load unpacked' and select the extracted folder"