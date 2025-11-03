import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ 
      status: 'OK', 
      message: 'Treasure Hunt API is running',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      { 
        status: 'ERROR', 
        message: 'Database connection failed',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}