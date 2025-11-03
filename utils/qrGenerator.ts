import QRCode from 'qrcode';
import { generateToken } from './crypto';

/**
 * Generate a secure QR token
 * @returns Secure QR token
 */
export function generateQRToken(): string {
  return generateToken(32); // 256 bits of entropy
}

/**
 * Generate QR code as data URL
 * @param text Text to encode in QR code
 * @returns Data URL of the QR code image
 */
export async function generateQRCodeDataUrl(text: string): Promise<string> {
  try {
    return await QRCode.toDataURL(text);
  } catch (err) {
    console.error('Error generating QR code:', err);
    throw err;
  }
}

/**
 * Generate QR code as SVG string
 * @param text Text to encode in QR code
 * @returns SVG string of the QR code
 */
export async function generateQRCodeSvg(text: string): Promise<string> {
  try {
    return await QRCode.toString(text, { type: 'svg' });
  } catch (err) {
    console.error('Error generating QR code:', err);
    throw err;
  }
}