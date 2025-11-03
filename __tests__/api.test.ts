// Mock Next.js and MongoDB for testing
jest.mock('next-auth', () => ({
  __esModule: true,
  default: () => ({
    handlers: { GET: jest.fn(), POST: jest.fn() },
    auth: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
  }),
}));

jest.mock('../../lib/dbConnect', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Import the modules we want to test
import { GET as healthCheck } from '../app/api/health/route';

describe('API Routes', () => {
  describe('Health Check', () => {
    it('should return OK status', async () => {
      // Mock the dbConnect function to resolve successfully
      jest.mock('../../lib/dbConnect', () => ({
        __esModule: true,
        default: jest.fn().mockResolvedValue({}),
      }));

      const response = await healthCheck();
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.status).toBe('OK');
    });
  });
});