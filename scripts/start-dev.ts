#!/usr/bin/env ts-node

/**
 * Script to start the development server with proper environment setup
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

// Function to check if .env file exists
function checkEnvFile() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) {
    console.log('⚠️  .env.local file not found. Please create one based on .env.example');
    console.log('   Copy .env.example to .env.local and fill in the required values.');
    return false;
  }
  return true;
}

// Function to start the development server
function startDevServer() {
  console.log('🚀 Starting DevFest Treasure Hunt Development Server...');
  console.log('   Checking environment setup...\n');
  
  // Check for environment file
  if (!checkEnvFile()) {
    console.log('\n💡 Tip: Run `cp .env.example .env.local` and edit the values');
    process.exit(1);
  }
  
  // Start Next.js development server
  const devProcess = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  });
  
  // Handle process events
  devProcess.on('close', (code) => {
    console.log(`\n🛑 Development server exited with code ${code}`);
    process.exit(code || 0);
  });
  
  devProcess.on('error', (error) => {
    console.error('❌ Failed to start development server:', error);
    process.exit(1);
  });
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down development server...');
    devProcess.kill('SIGINT');
  });
  
  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down development server...');
    devProcess.kill('SIGTERM');
  });
}

// Run the development server
startDevServer();