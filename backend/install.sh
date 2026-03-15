#!/bin/bash

# Smart Recruitment & ATS Backend - Installation Script
# This script automates the backend setup process

echo "=========================================="
echo "Smart Recruitment & ATS Backend Setup"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Check if MongoDB is running (optional)
echo "Checking MongoDB connection..."
if command -v mongod &> /dev/null
then
    echo "✅ MongoDB is installed"
else
    echo "⚠️  MongoDB not found locally. You can use MongoDB Atlas instead."
fi
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo ""

# Check if .env exists
if [ -f .env ]; then
    echo "✅ .env file already exists"
else
    echo "⚠️  .env file not found. Please configure it before starting the server."
    echo ""
    echo "Required environment variables:"
    echo "  MONGO_URI=mongodb://localhost:27017/ats_database"
    echo "  JWT_SECRET=your_secret_key_here"
    echo "  EMAIL_USER=your_email@gmail.com"
    echo "  EMAIL_PASS=your_gmail_app_password"
    echo "  PORT=5000"
    echo "  NODE_ENV=development"
fi
echo ""

# Create uploads directory if it doesn't exist
if [ ! -d "uploads/resumes" ]; then
    mkdir -p uploads/resumes
    echo "✅ Created uploads/resumes directory"
fi
echo ""

echo "=========================================="
echo "Installation Complete! 🎉"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Configure your .env file with database and email credentials"
echo "2. Start MongoDB (if using local): mongod"
echo "3. Start the server: npm run dev"
echo "4. Test the API: curl http://localhost:5000/api/health"
echo ""
echo "Documentation:"
echo "  - README.md - Complete documentation"
echo "  - SETUP_GUIDE.md - Detailed setup instructions"
echo "  - API_TESTING.md - API endpoint examples"
echo "  - QUICK_REFERENCE.md - Quick commands"
echo ""
echo "Happy coding! 🚀"
