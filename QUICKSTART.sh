#!/bin/bash

# Home Command Center - Quick Start Script
# Automated setup for development environment

set -e

echo "🏠 Home Command Center - Setup Script"
echo "======================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+."
    exit 1
fi

echo "✅ Node.js $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo ""

# Create .env.local
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local template..."
    cp .env.local.example .env.local
    echo "⚠️  Please edit .env.local with your Supabase and Resend keys"
    echo ""
else
    echo "✅ .env.local already exists"
    echo ""
fi

# Build check
echo "🔨 Running build check..."
npm run build
echo ""

# Cleanup
echo "🧹 Cleaning up build..."
rm -rf .next
echo ""

echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Edit .env.local with your API keys:"
echo "      - NEXT_PUBLIC_SUPABASE_URL"
echo "      - NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo "      - SUPABASE_SERVICE_ROLE_KEY"
echo "      - RESEND_API_KEY"
echo ""
echo "   2. Run the database schema in Supabase SQL Editor:"
echo "      - Copy contents of supabase/schema.sql"
echo "      - Paste into Supabase SQL Editor"
echo "      - Click 'Run'"
echo ""
echo "   3. Start development server:"
echo "      npm run dev"
echo ""
echo "   4. Open http://localhost:3000"
echo "      Login with PIN: 1234"
echo ""
echo "📖 For full setup guide, see SETUP.md"
echo ""
