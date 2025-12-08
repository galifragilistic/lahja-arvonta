#!/bin/bash

# Script to deploy only Firebase Functions
# Useful for updating the lottery logic without redeploying the entire app

echo "🎲 Deploying Firebase Functions..."
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI is not installed."
    echo "Please install it with: npm install -g firebase-tools"
    exit 1
fi

# Install/update functions dependencies
echo "📦 Installing Functions dependencies..."
cd functions
npm install
cd ..

echo ""
echo "🚀 Deploying functions..."

firebase deploy --only functions

if [ $? -eq 0 ]; then
    echo ""
    echo "✨ Functions deployed successfully! ✨"
    echo ""
    echo "The scheduled lottery will run automatically on January 1st."
    echo "You can also trigger it manually via the manualLottery function."
else
    echo ""
    echo "❌ Functions deployment failed"
    exit 1
fi

