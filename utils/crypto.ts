import crypto from 'crypto';

/**
 * Generate a secure token with high entropy
 * @param len Length of the token in bytes (default: 32)
 * @returns Base64URL encoded secure token
 */
export function generateToken(len: number = 32): string {
  return crypto.randomBytes(len).toString('base64url');
}

/**
 * Calculate SHA-256 hash of a buffer
 * @param buffer Input buffer
 * @returns Hex encoded SHA-256 hash
 */
export function sha256(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}