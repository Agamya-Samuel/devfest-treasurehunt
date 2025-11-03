// Simple in-memory rate limiter
// Note: In production, use Redis for distributed rate limiting

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private limits: Map<string, RateLimitRecord> = new Map();
  
  constructor() {
    // Clean up expired records periodically
    setInterval(() => {
      const now = Date.now();
      for (const [key, record] of this.limits.entries()) {
        if (record.resetTime < now) {
          this.limits.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }
  
  /**
   * Check if a request is within rate limits
   * @param key Unique identifier for the rate limit (e.g., IP address + endpoint)
   * @param maxRequests Maximum number of requests allowed
   * @param windowMs Time window in milliseconds
   * @returns Object with { allowed: boolean, remaining: number, resetTime: number }
   */
  checkLimit(key: string, maxRequests: number, windowMs: number): {
    allowed: boolean;
    remaining: number;
    resetTime: number;
  } {
    const now = Date.now();
    const record = this.limits.get(key);
    
    // If no record exists or the window has expired, create a new one
    if (!record || record.resetTime < now) {
      const resetTime = now + windowMs;
      this.limits.set(key, {
        count: 1,
        resetTime
      });
      
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime
      };
    }
    
    // If we're at the limit, deny the request
    if (record.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.resetTime
      };
    }
    
    // Increment the count and allow the request
    record.count++;
    return {
      allowed: true,
      remaining: maxRequests - record.count,
      resetTime: record.resetTime
    };
  }
  
  /**
   * Get the rate limit status without incrementing
   */
  getStatus(key: string): RateLimitRecord | undefined {
    return this.limits.get(key);
  }
  
  /**
   * Reset the rate limit for a key
   */
  reset(key: string): void {
    this.limits.delete(key);
  }
}

// Create a default rate limiter instance
const rateLimiter = new RateLimiter();

export default rateLimiter;