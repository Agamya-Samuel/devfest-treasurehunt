# Security Guide

## Authentication and Authorization

### NextAuth.js

The application uses NextAuth.js for authentication with the following providers:

1. **Credentials Provider**: For email/password authentication
2. **Google Provider**: For Google OAuth authentication

### Role-Based Access Control

The application implements role-based access control with three roles:

1. **Student**: Can scan QR codes and submit answers
2. **Event Admin**: Can manage QR codes for assigned colleges
3. **Super Admin**: Can manage all colleges and users

Roles are stored in the user session and checked on protected routes.

### Session Management

- Sessions are stored as JWT tokens
- Tokens are signed with a secret key
- Session timeout is configurable

## Data Protection

### Sensitive Data Masking

Sensitive information is masked in admin views:

- Email addresses are partially masked
- Mobile numbers are partially masked
- College roll numbers are partially masked

### File Storage

- Selfies are stored securely with access controls
- PDFs are stored with restricted access
- Files are served through signed URLs

### Data Retention

- Selfies are retained only for the duration of the event
- Personal data is deleted according to retention policies
- Leaderboard data may be retained for promotional purposes

## Input Validation

### Client-Side Validation

- Form inputs are validated on the client side
- Real-time feedback is provided to users
- Prevents unnecessary server requests

### Server-Side Validation

- All inputs are validated on the server side
- Type checking is performed
- Malicious input is rejected

### File Validation

- File types are checked
- File sizes are limited
- Content is validated

## API Security

### Rate Limiting

- API endpoints are rate-limited to prevent abuse
- Different limits apply to different endpoints
- Excessive requests are logged

### CORS

- CORS is configured to allow only trusted origins
- Preflight requests are handled properly
- Credentials are not exposed unnecessarily

### Authentication

- All protected endpoints require authentication
- Tokens are validated on each request
- Expired tokens are rejected

## QR Code Security

### Token Generation

- QR tokens are generated with high entropy
- Tokens are unique and unpredictable
- Tokens are regenerated when QR codes are edited

### Token Validation

- Tokens are validated on each scan
- Expired tokens are rejected
- Invalid tokens are logged

### Geolocation Verification

- User location is verified against QR code coordinates
- Distance is calculated using the Haversine formula
- Radius is configurable per QR code

## Selfie Validation

### Duplicate Detection

- Selfie hashes are used to detect duplicates
- SHA-256 is used for hashing
- Duplicate submissions are flagged

### Image Processing

- Metadata is stripped from images
- Images are resized if necessary
- File types are validated

## Audit Logging

### Admin Actions

- All admin actions are logged
- Logs include user ID, action type, and details
- Logs are stored securely

### Security Events

- Suspicious activity is logged
- Duplicate selfies are flagged
- Rate limit violations are recorded

## Secure Configuration

### Environment Variables

- Secrets are stored in environment variables
- Variables are not committed to version control
- Variables are validated on startup

### HTTPS

- All communication is encrypted with HTTPS
- Certificates are properly configured
- HTTP is redirected to HTTPS

## Vulnerability Management

### Dependency Updates

- Dependencies are regularly updated
- Security vulnerabilities are monitored
- Outdated dependencies are flagged

### Code Reviews

- All code changes are reviewed
- Security considerations are evaluated
- Best practices are enforced

### Penetration Testing

- Regular security assessments are performed
- Vulnerabilities are addressed promptly
- Security is a continuous process

## Incident Response

### Monitoring

- Application activity is monitored
- Alerts are configured for suspicious activity
- Logs are centralized for analysis

### Response Plan

- Security incidents are documented
- Affected users are notified
- Vulnerabilities are patched

### Recovery

- Backups are maintained
- Recovery procedures are tested
- Data integrity is verified

## Compliance

### Data Privacy

- User data is collected only as necessary
- Privacy policy is clearly communicated
- User consent is obtained

### Retention Policy

- Data is retained only as long as necessary
- Deletion procedures are automated
- Compliance is regularly verified

### Access Controls

- Least privilege principle is applied
- Access is regularly reviewed
- Unauthorized access is prevented