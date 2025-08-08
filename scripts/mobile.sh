#!/bin/bash

# Build web app and prepare for mobile
echo "Building web application..."
npm run build

# Copy web assets to native projects  
echo "Copying web assets to mobile projects..."
npx cap copy

# Sync native dependencies
echo "Syncing native dependencies..."
npx cap sync

echo "Mobile build preparation complete!"
echo "To open Android Studio: npx cap open android"
echo "To open Xcode: npx cap open ios"
