#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

echo "🚀 Installing TurboRepo globally (if not present) to scaffold the workspace..."
# We use a temporary directory name for create-turbo to avoid conflicts with existing files in the current dir
npx create-turbo@latest temp-workspace -m pnpm --example basic

echo "📂 Moving TurboRepo files into the current root..."
# Move everything from temp-workspace to current directory (including hidden files)
mv temp-workspace/* temp-workspace/.* . 2>/dev/null || true
rm -rf temp-workspace

echo "🧹 Removing default Next.js apps (we are using Vite + Express)..."
rm -rf apps/web apps/docs

echo "🐾 Creating User App (React/Vite)..."
cd apps
npm create vite@latest user-client --yes -- --template react-ts

echo "🩺 Creating Vet App (React/Vite)..."
npm create vite@latest vet-client --yes -- --template react-ts

echo "⚙️ Creating API Server (Express/Node.js)..."
mkdir api-server
cd api-server
npm init -y
npm install express cors dotenv
npm install -D typescript @types/express @types/cors tsx @types/node
npx tsc --init
cd ../..

echo "✅ Project Initialized successfully! Run 'pnpm install' to link everything."
