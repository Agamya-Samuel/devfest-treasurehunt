// Data masking utilities for privacy protection
export class DataMasker {
  /**
   * Mask an email address
   * @param email Email to mask
   * @returns Masked email
   */
  static maskEmail(email: string): string {
    if (!email || typeof email !== 'string') {
      return '';
    }
    
    const [localPart, domain] = email.split('@');
    
    if (!localPart || !domain) {
      return email;
    }
    
    // Mask the local part, keeping first and last character if long enough
    let maskedLocalPart = localPart;
    if (localPart.length > 2) {
      maskedLocalPart = localPart[0] + 
                       '*'.repeat(Math.max(0, localPart.length - 2)) + 
                       localPart[localPart.length - 1];
    } else if (localPart.length === 2) {
      maskedLocalPart = localPart[0] + '*';
    } else {
      maskedLocalPart = '*';
    }
    
    return `${maskedLocalPart}@${domain}`;
  }
  
  /**
   * Mask a mobile number
   * @param mobile Mobile number to mask
   * @returns Masked mobile number
   */
  static maskMobile(mobile: string): string {
    if (!mobile || typeof mobile !== 'string') {
      return '';
    }
    
    // Keep country code and last 2 digits, mask the rest
    const digits = mobile.replace(/\D/g, '');
    
    if (digits.length <= 2) {
      return '*'.repeat(digits.length);
    }
    
    const countryCodeLength = digits.length > 10 ? digits.length - 10 : 0;
    const countryCode = digits.substring(0, countryCodeLength);
    const localNumber = digits.substring(countryCodeLength);
    
    if (localNumber.length <= 2) {
      return countryCode + '*'.repeat(localNumber.length);
    }
    
    const maskedLocalNumber = localNumber.substring(0, localNumber.length - 2)
                             .replace(/\d/g, '*') +
                             localNumber.substring(localNumber.length - 2);
    
    return countryCode + maskedLocalNumber;
  }
  
  /**
   * Mask a college roll number
   * @param roll College roll number to mask
   * @returns Masked roll number
   */
  static maskRollNumber(roll: string): string {
    if (!roll || typeof roll !== 'string') {
      return '';
    }
    
    // Keep first 2 and last 2 characters, mask the rest
    if (roll.length <= 4) {
      return '*'.repeat(roll.length);
    }
    
    return roll.substring(0, 2) + 
           '*'.repeat(roll.length - 4) + 
           roll.substring(roll.length - 2);
  }
  
  /**
   * Mask a string, keeping only first and last characters
   * @param str String to mask
   * @param keepStart Number of characters to keep at start
   * @param keepEnd Number of characters to keep at end
   * @returns Masked string
   */
  static maskString(str: string, keepStart = 1, keepEnd = 1): string {
    if (!str || typeof str !== 'string') {
      return '';
    }
    
    if (str.length <= (keepStart + keepEnd)) {
      return '*'.repeat(str.length);
    }
    
    const start = str.substring(0, keepStart);
    const middle = '*'.repeat(str.length - keepStart - keepEnd);
    const end = str.substring(str.length - keepEnd);
    
    return start + middle + end;
  }
}