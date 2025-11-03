// Validation utilities
export class Validator {
  static isEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  static isMobile(mobile: string): boolean {
    const mobileRegex = /^\+?[1-9]\d{1,14}$/;
    return mobileRegex.test(mobile);
  }
  
  static isLatitude(lat: number): boolean {
    return lat >= -90 && lat <= 90;
  }
  
  static isLongitude(lon: number): boolean {
    return lon >= -180 && lon <= 180;
  }
  
  static isDateInFuture(date: Date): boolean {
    return date > new Date();
  }
  
  static isDateInPast(date: Date): boolean {
    return date < new Date();
  }
  
  static isValidScanLimit(limit: number): boolean {
    return Number.isInteger(limit) && limit > 0 && limit <= 1000;
  }
  
  static isValidRadius(radius: number): boolean {
    return Number.isFinite(radius) && radius > 0 && radius <= 1000;
  }
  
  static validateRequiredFields<T>(obj: T, requiredFields: (keyof T)[]): string[] {
    const missingFields: string[] = [];
    
    for (const field of requiredFields) {
      if (obj[field] === undefined || obj[field] === null) {
        missingFields.push(field as string);
      }
    }
    
    return missingFields;
  }
}