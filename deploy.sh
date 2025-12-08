#!/bin/bash

# Deployment script for Lahja-arvonta application
# This script builds and deploys the application to Firebase

echo "🎄 Lahja-arvonta Deployment Script 🎁"
echo "======================================"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI is not installed."
    echo "Please install it with: npm install -g firebase-tools"
    exit 1
fi

echo "✓ Firebase CLI found"

# Check if user is logged in
if ! firebase projects:list &> /dev/null; then
    echo "❌ Not logged in to Firebase."
    echo "Please run: firebase login"
    exit 1
fi

echo "✓ Logged in to Firebase"
echo ""

# Build the application
echo "📦 Building application..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✓ Build completed"
echo ""

# Deploy to Firebase
echo "🚀 Deploying to Firebase..."
echo ""

# Deploy everything
firebase deploy

if [ $? -eq 0 ]; then
    echo ""
    echo "✨ Deployment successful! ✨"
    echo ""
    echo "Your application is now live!"
    echo "Check your Firebase console for the hosting URL."
else
    echo ""
    echo "❌ Deployment failed"
    echo "Please check the error messages above."
    exit 1
fi

