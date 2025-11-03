import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import QRCode from '../../../../models/QRCode';
import College from '../../../../models/College';

export async function GET(
  request: NextRequest,
  { params }: { params: { qrToken: string } }
) {
  try {
    await dbConnect();
    
    const { qrToken } = params;
    
    // Find the QR code by token
    const qrCode = await QRCode.findOne({ 
      qrToken, 
      isActive: true 
    }).populate('collegeId', 'name');
    
    if (!qrCode) {
      return NextResponse.json(
        { error: 'QR code not found' },
        { status: 404 }
      );
    }
    
    // Prepare response data
    const responseData = {
      qrId: qrCode._id,
      descriptiveName: qrCode.descriptiveName,
      college: {
        id: qrCode.collegeId._id,
        name: qrCode.collegeId.name
      },
      startAt: qrCode.startAt,
      endAt: qrCode.endAt,
      scanLimit: qrCode.scanLimit,
      scanCount: qrCode.scanCount,
      coordinates: qrCode.coordinates
    };
    
    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching QR code:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}