#!/bin/bash

# Script to deploy only Firebase Hosting
# Useful for updating the frontend without redeploying functions

echo "🌐 Deploying to Firebase Hosting..."
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI is not installed."
    echo "Please install it with: npm install -g firebase-tools"
    exit 1
fi

# Build the application
echo "📦 Building application..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "🚀 Deploying to hosting..."

firebase deploy --only hosting

if [ $? -eq 0 ]; then
    echo ""
    echo "✨ Hosting deployed successfully! ✨"
    echo ""
    echo "Your application is now live!"
else
    echo ""
    echo "❌ Hosting deployment failed"
    exit 1
fi

