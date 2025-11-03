// Application configuration
export const appConfig = {
  // Application name
  appName: 'DevFest Treasure Hunt',
  
  // Default submission session timeout (10 minutes)
  submissionSessionTimeout: 10 * 60 * 1000,
  
  // Default geofence radius in meters
  defaultGeofenceRadius: 20,
  
  // Default scan limit for QR codes
  defaultScanLimit: 10,
  
  // Maximum file size for selfies (5MB)
  maxSelfieFileSize: 5 * 1024 * 1024,
  
  // Leaderboard settings
  leaderboard: {
    defaultLimit: 20,
    maxLimit: 100
  },
  
  // Rate limiting
  rateLimiting: {
    verifyEndpoint: {
      maxRequests: 10,
      windowMs: 60 * 1000 // 1 minute
    }
  },
  
  // Pagination defaults
  pagination: {
    defaultPage: 1,
    defaultLimit: 20,
    maxLimit: 100
  }
};