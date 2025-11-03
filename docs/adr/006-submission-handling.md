# 6. Submission Handling

Date: 2023-10-15

## Status

Accepted

## Context

We need to implement a robust submission system for the DevFest Treasure Hunt application that handles:

- Answer validation for treasure hunt questions
- Selfie uploads with duplicate detection
- Concurrent submission processing
- Atomic scan count incrementing
- Receipt generation
- Data privacy and security
- Error handling and recovery

The submission system must be reliable, secure, and provide immediate feedback to users.

## Decision

We will implement submission handling with the following approach:

### Submission Workflow
1. **Verification**: User scans QR code and verifies location
2. **Session Creation**: Generate temporary submission session token
3. **Form Display**: Show submission form with camera access
4. **Data Collection**: Collect answer, selfie, and user information
5. **Validation**: Validate answer and check for duplicate selfies
6. **Atomic Update**: Atomically increment scan count
7. **Storage**: Store submission data
8. **Feedback**: Provide receipt and success confirmation

### Answer Validation
- **Exact Match**: Direct string comparison for simple answers
- **Regex Match**: Regular expression validation for pattern-based answers
- **Custom Validation**: Custom validation functions for complex logic
- **Case Insensitive**: Normalize answers for fair comparison

### Selfie Handling
- **File Upload**: Accept image files through multipart form data
- **Hash Generation**: Generate SHA-256 hashes of selfie bytes
- **Duplicate Detection**: Check hash against existing submissions
- **Storage**: Upload selfies to cloud storage (S3/Cloudinary)
- **Privacy**: Mask sensitive data in admin views

### Concurrency Management
- **Atomic Operations**: Use MongoDB atomic operations for scan count updates
- **Race Condition Prevention**: Check scan limit during update operation
- **Session Validation**: Validate submission tokens before processing
- **Idempotency**: Handle duplicate submissions gracefully

### Data Storage
- **Submission Records**: Store all submission data in MongoDB
- **Metadata**: Include IP address, user agent, and location data
- **Receipt Generation**: Generate unique receipt IDs for successful submissions
- **Audit Trail**: Log all submission attempts for security

### Error Handling
- **Validation Errors**: Return specific validation error messages
- **Duplicate Detection**: Handle selfie duplicates with appropriate messages
- **Concurrency Errors**: Manage race conditions during scan limit enforcement
- **Recovery**: Implement retry mechanisms for transient failures

## Consequences

### Positive
- Atomic operations prevent race conditions during high-concurrency events
- Duplicate selfie detection maintains fairness in the competition
- Comprehensive validation ensures data quality
- Immediate feedback improves user experience
- Audit trails support security monitoring and troubleshooting

### Negative
- Complex multipart form handling for selfie uploads
- Additional cloud storage costs for selfie storage
- Potential performance impact from hash generation and comparison
- Complexity in handling concurrent submissions at scale

### Risks
- Race conditions during scan limit enforcement
- Privacy concerns with selfie storage and user data
- Performance degradation with large numbers of submissions
- Security vulnerabilities in file upload processing
- Data inconsistency in distributed environments