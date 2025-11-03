import { NextRequest, NextResponse } from 'next/server';
import { LeaderboardGenerator } from '../../../lib/leaderboard';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const collegeId = searchParams.get('collegeId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    
    const leaderboard = await LeaderboardGenerator.generateLeaderboard(collegeId, limit);
    
    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}