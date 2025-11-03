// File upload utilities
// Note: This is a simplified version. In production, use a proper file upload library
// and cloud storage service.

export interface UploadedFile {
  filename: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

export class FileUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileUploadError';
  }
}

/**
 * Validate uploaded file
 * @param file Uploaded file object
 * @param maxSize Maximum file size in bytes
 * @param allowedTypes Allowed MIME types
 */
export function validateFile(
  file: UploadedFile,
  maxSize: number,
  allowedTypes: string[]
): void {
  if (!file) {
    throw new FileUploadError('No file uploaded');
  }
  
  if (file.size > maxSize) {
    throw new FileUploadError(`File size exceeds ${maxSize} bytes limit`);
  }
  
  if (!allowedTypes.includes(file.mimetype)) {
    throw new FileUploadError(`File type ${file.mimetype} not allowed`);
  }
}

/**
 * Process uploaded file (resize, compress, etc.)
 * @param file Uploaded file object
 * @returns Processed file buffer
 */
export async function processFile(file: UploadedFile): Promise<Buffer> {
  // In a real implementation, you would:
  // 1. Resize the image if it's too large
  // 2. Compress the image to reduce file size
  // 3. Strip metadata for privacy
  // 4. Convert to a standard format
  
  // For now, we'll just return the original buffer
  return file.buffer;
}

/**
 * Generate a unique filename for uploaded file
 * @param originalName Original filename
 * @param prefix Optional prefix
 * @returns Unique filename
 */
export function generateUniqueFilename(originalName: string, prefix = ''): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  const extension = originalName.split('.').pop() || '';
  
  return `${prefix}${timestamp}-${random}.${extension}`;
}