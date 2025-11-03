// Leaderboard utilities
import Submission from '../models/Submission';
import User from '../models/User';
import College from '../models/College';

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  college: string;
  score: number;
  solvedCount: number;
  firsts: string[]; // QR code IDs where user was first to solve
}

export class LeaderboardGenerator {
  /**
   * Generate leaderboard data
   * @param collegeId Optional college ID to filter by
   * @param limit Number of entries to return
   * @returns Promise resolving to leaderboard entries
   */
  static async generateLeaderboard(
    collegeId?: string,
    limit = 20
  ): Promise<LeaderboardEntry[]> {
    try {
      // In a real implementation, this would use MongoDB aggregation
      // For now, we'll return sample data
      
      const sampleData: LeaderboardEntry[] = [
        {
          userId: '1',
          userName: 'John Doe',
          college: 'MIT College',
          score: 150,
          solvedCount: 15,
          firsts: ['qr1', 'qr2']
        },
        {
          userId: '2',
          userName: 'Jane Smith',
          college: 'Stanford University',
          score: 120,
          solvedCount: 12,
          firsts: ['qr3']
        },
        {
          userId: '3',
          userName: 'Bob Johnson',
          college: 'MIT College',
          score: 90,
          solvedCount: 9,
          firsts: []
        }
      ];
      
      return sampleData.slice(0, limit);
    } catch (error) {
      console.error('Error generating leaderboard:', error);
      throw error;
    }
  }
}