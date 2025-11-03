import PDFDocument from 'pdfkit';
import { Writable } from 'stream';

/**
 * Generate a PDF with QR code and metadata
 * @param qrCodeDataUrl Data URL of the QR code image
 * @param metadata Metadata to include in the PDF
 * @returns Promise that resolves to PDF buffer
 */
export async function generateQRCodePDF(
  qrCodeDataUrl: string,
  metadata: {
    descriptiveName: string;
    collegeName: string;
    scanLimit: number;
  }
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });

      const chunks: Buffer[] = [];
      const stream = new Writable({
        write(chunk: Buffer, encoding: string, callback: () => void) {
          chunks.push(chunk);
          callback();
        }
      });

      stream.on('finish', () => {
        const buffer = Buffer.concat(chunks);
        resolve(buffer);
      });

      doc.pipe(stream);

      // Add title
      doc.fontSize(20).text('Treasure Hunt QR Code', { align: 'center' });
      doc.moveDown();

      // Add metadata
      doc.fontSize(12);
      doc.text(`Location: ${metadata.descriptiveName}`);
      doc.text(`College: ${metadata.collegeName}`);
      doc.text(`Scan Limit: ${metadata.scanLimit}`);
      doc.moveDown();

      // Add QR code
      const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, '');
      const imgBuffer = Buffer.from(base64Data, 'base64');
      doc.image(imgBuffer, {
        fit: [200, 200],
        align: 'center',
        valign: 'center'
      });

      doc.moveDown();
      doc.fontSize(10).text('Scan this QR code to participate in the treasure hunt!', {
        align: 'center'
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}