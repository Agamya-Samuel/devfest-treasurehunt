# 5. QR Code Handling

Date: 2023-10-15

## Status

Accepted

## Context

We need to implement QR code functionality for the DevFest Treasure Hunt application that supports:

- Generation of unique, secure QR codes for each treasure hunt location
- Verification of scanned QR codes
- Time-based access control
- Geolocation verification
- Scan limit enforcement
- PDF generation for printing
- Regeneration capabilities for security

The QR code system must be secure, reliable, and user-friendly for both participants and administrators.

## Decision

We will implement QR code handling with the following approach:

### QR Code Generation
- **Library**: Use the `qrcode` npm package for generating QR codes
- **Token Generation**: Generate cryptographically secure random tokens for QR codes
- **Token Length**: Use 32-byte tokens (256 bits) for high entropy
- **Token Storage**: Store tokens in the database with associated metadata

### QR Code Structure
- **URL Format**: QR codes will contain URLs pointing to `/qr/[token]` pages
- **Metadata**: Include descriptive names, college associations, and time windows
- **Security**: Tokens are not predictable and are stored securely

### Verification Process
- **Time Window**: Check current time against QR code start/end times
- **Geolocation**: Verify user location against QR code coordinates
- **Scan Limits**: Enforce maximum scan limits per QR code
- **Session Tokens**: Generate temporary submission tokens after verification

### Security Measures
- **Token Regeneration**: Regenerate tokens when QR codes are edited
- **Expiration**: Implement token expiration for security
- **Rate Limiting**: Limit QR code verification attempts
- **Audit Logging**: Log all QR code access attempts

### PDF Generation
- **Library**: Use `pdfkit` for generating printable PDFs
- **Content**: Include QR code image, location details, and instructions
- **Async Processing**: Generate PDFs asynchronously to avoid blocking
- **Storage**: Store generated PDFs for admin download

## Consequences

### Positive
- Secure token generation prevents guessing attacks
- Flexible time windows support various event schedules
- Geolocation verification ensures physical presence
- Scan limits prevent abuse and ensure fair play
- PDF generation enables easy printing and distribution
- Token regeneration maintains security during edits

### Negative
- Additional dependencies (qrcode, pdfkit) increase bundle size
- Geolocation verification may fail indoors or in areas with poor GPS
- PDF generation adds complexity to the system
- Token management requires careful implementation

### Risks
- Weak token generation could lead to security vulnerabilities
- Geolocation verification may produce false negatives
- PDF generation failures could impact admin workflow
- Database consistency issues with token regeneration
- Performance issues with high-concurrency QR code scanning