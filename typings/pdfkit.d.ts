declare module 'pdfkit' {
  import { Writable } from 'stream';
  
  interface PDFDocumentOptions {
    size?: string | [number, number];
    margin?: number;
  }
  
  interface ImageOptions {
    fit?: [number, number];
    align?: 'left' | 'center' | 'right';
    valign?: 'top' | 'center' | 'bottom';
  }
  
  class PDFDocument extends Writable {
    constructor(options?: PDFDocumentOptions);
    
    fontSize(size: number): this;
    text(text: string, options?: { align?: string }): this;
    moveDown(lines?: number): this;
    image(buffer: Buffer, options?: ImageOptions): this;
    end(): void;
  }
  
  export default PDFDocument;
}