#!/usr/bin/env ts-node

/**
 * Script to test environment variable loading
 */

console.log('Testing environment variables...\n');

console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'SET' : 'NOT SET');
console.log('NEXTAUTH_SECRET:', process.env.NEXTAUTH_SECRET ? 'SET' : 'NOT SET');
console.log('NEXTAUTH_URL:', process.env.NEXTAUTH_URL ? 'SET' : 'NOT SET');

if (process.env.MONGODB_URI) {
  console.log('\n✅ MONGODB_URI is set');
} else {
  console.log('\n❌ MONGODB_URI is not set');
  console.log('Please check your .env.local file');
}

if (process.env.NEXTAUTH_SECRET) {
  console.log('✅ NEXTAUTH_SECRET is set');
} else {
  console.log('❌ NEXTAUTH_SECRET is not set');
  console.log('Please check your .env.local file');
}

console.log('\nEnvironment test completed.');