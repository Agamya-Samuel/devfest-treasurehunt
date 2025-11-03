import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/dbConnect';
import QRCode from '../../../../../models/QRCode';
import SubmissionSession from '../../../../../models/SubmissionSession';
import { withAuth } from '../../../../../lib/authMiddleware';
import { haversineDistance } from '../../../../../utils/geolocation';
import { generateToken } from '../../../../../utils/crypto';

export async function POST(
  request: NextRequest,
  { params }: { params: { qrToken: string } }
) {
  try {
    await dbConnect();
    
    // Authenticate user
    const authResult = await withAuth(request);
    
    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error.message },
        { status: authResult.error.status }
      );
    }
    
    const { user } = authResult;
    const { qrToken } = params;
    
    // Parse request body
    const body = await request.json();
    const { latitude, longitude } = body;
    
    // Find the QR code by token
    const qrCode = await QRCode.findOne({ 
      qrToken, 
      isActive: true 
    });
    
    if (!qrCode) {
      return NextResponse.json(
        { error: 'QR code not found' },
        { status: 404 }
      );
    }
    
    // Check time window
    const now = new Date();
    if ((qrCode.startAt && now < qrCode.startAt) || 
        (qrCode.endAt && now > qrCode.endAt)) {
      return NextResponse.json(
        { error: 'QR code is not active at this time' },
        { status: 403 }
      );
    }
    
    // Check scan limit
    if (qrCode.scanCount >= qrCode.scanLimit) {
      return NextResponse.json(
        { error: 'Scan limit reached' },
        { status: 429 }
      );
    }
    
    // Check geolocation if coordinates are provided
    if (qrCode.coordinates && latitude !== undefined && longitude !== undefined) {
      const distance = haversineDistance(
        latitude,
        longitude,
        qrCode.coordinates.lat,
        qrCode.coordinates.lon
      );
      
      if (distance > (qrCode.radiusMeters || 20)) {
        return NextResponse.json(
          { error: 'Too far from the actual QR location' },
          { status: 403 }
        );
      }
    }
    
    // Create submission session
    const submissionToken = generateToken(48);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    const submissionSession = new SubmissionSession({
      submissionToken,
      qrId: qrCode._id,
      userId: user.id,
      expiresAt
    });
    
    await submissionSession.save();
    
    // Return submission token
    return NextResponse.json({
      submissionToken,
      expiresAt
    });
  } catch (error) {
    console.error('Error verifying QR code:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}