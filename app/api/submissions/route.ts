import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import SubmissionSession from '../../../models/SubmissionSession';
import QRCode from '../../../models/QRCode';
import Submission from '../../../models/Submission';
import Question from '../../../models/Question';
import { withAuth } from '../../../lib/authMiddleware';
import { sha256 } from '../../../utils/crypto';
import { generateToken } from '../../../utils/crypto';

export async function POST(request: NextRequest) {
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
    
    // For multipart form data, we need to parse it manually in App Router
    // In a real implementation, you would use a library like formidable or busboy
    // For now, we'll assume the data is sent as JSON for simplicity
    const body = await request.json();
    const {
      submissionToken,
      name,
      email,
      mobile,
      collegeRoll,
      answer,
      latitude,
      longitude
    } = body;
    
    // Validate submission token
    const sessionDoc = await SubmissionSession.findOne({ submissionToken });
    
    if (!sessionDoc || 
        sessionDoc.userId !== user.id || 
        sessionDoc.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'Invalid or expired submission token' },
        { status: 410 }
      );
    }
    
    // Find QR code
    const qrCode = await QRCode.findById(sessionDoc.qrId);
    
    if (!qrCode) {
      return NextResponse.json(
        { error: 'QR code not found' },
        { status: 404 }
      );
    }
    
    // Re-check time window
    const now = new Date();
    if ((qrCode.startAt && now < qrCode.startAt) || 
        (qrCode.endAt && now > qrCode.endAt)) {
      return NextResponse.json(
        { error: 'QR code is not active at this time' },
        { status: 403 }
      );
    }
    
    // In a real implementation, we would process the selfie file here
    // For now, we'll simulate the selfie hash
    const selfieBuffer = Buffer.from('sample-selfie-data'); // Placeholder
    const selfieHash = sha256(selfieBuffer);
    
    // Check for duplicate selfie
    const duplicateSubmission = await Submission.findOne({ selfieHash });
    
    if (duplicateSubmission && duplicateSubmission.userId !== user.id) {
      // In a real implementation, we would log this to auditEvents
      return NextResponse.json(
        { error: 'Selfie duplicate detected' },
        { status: 409 }
      );
    }
    
    // Validate answer
    const question = await Question.findById(qrCode.questionId);
    
    if (!question) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    let isCorrect = false;
    
    switch (question.answerSpec.type) {
      case 'exact':
        isCorrect = answer === question.answerSpec.value;
        break;
      case 'regex':
        try {
          const regex = new RegExp(question.answerSpec.value);
          isCorrect = regex.test(answer);
        } catch (err) {
          console.error('Invalid regex in question:', err);
          isCorrect = false;
        }
        break;
      case 'custom':
        // In a real implementation, you would call a custom validation function
        isCorrect = answer === question.answerSpec.value; // Simplified
        break;
    }
    
    // Atomic increment scanCount
    const updateRes = await QRCode.findOneAndUpdate(
      { _id: qrCode._id, scanCount: { $lt: qrCode.scanLimit } },
      { $inc: { scanCount: 1 } },
      { new: true }
    );
    
    if (!updateRes) {
      // Scan limit reached concurrently
      return NextResponse.json(
        { error: 'Scan limit reached' },
        { status: 429 }
      );
    }
    
    // In a real implementation, we would upload the selfie to storage
    // For now, we'll use a placeholder URL
    const selfieUrl = 'https://example.com/selfies/sample.jpg';
    
    // Create submission record
    const submission = new Submission({
      qrId: qrCode._id,
      userId: user.id,
      selfieUrl,
      selfieHash,
      name,
      email,
      mobile,
      collegeRoll,
      answer,
      isCorrect,
      ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: request.headers.get('user-agent') || '',
      location: latitude && longitude ? { lat: latitude, lon: longitude } : undefined
    });
    
    await submission.save();
    
    // Generate receipt ID
    const receiptId = `TQ-${generateToken(8).substring(0, 8).toUpperCase()}`;
    
    // Delete the submission session as it's no longer needed
    await SubmissionSession.deleteOne({ submissionToken });
    
    // Return success response
    return NextResponse.json({
      success: true,
      receiptId,
      isCorrect
    });
  } catch (error) {
    console.error('Error processing submission:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}