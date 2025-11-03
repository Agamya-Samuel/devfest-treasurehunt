# API Design Guide

## Design Principles

### RESTful Design

The treasure hunt API follows RESTful principles:

1. **Resource-Based**: APIs are organized around resources
2. **HTTP Methods**: Standard HTTP methods are used (GET, POST, PUT, DELETE)
3. **Stateless**: Each request contains all necessary information
4. **Cacheable**: Responses are cacheable when appropriate
5. **Uniform Interface**: Consistent API interface across all endpoints

### Consistency

1. **Naming Conventions**: Consistent naming for endpoints and parameters
2. **Response Format**: Standardized response structure
3. **Error Handling**: Consistent error response format
4. **Versioning**: API versioning strategy

### Security

1. **Authentication**: All protected endpoints require authentication
2. **Authorization**: Role-based access control
3. **Input Validation**: All inputs are validated
4. **Rate Limiting**: API rate limiting to prevent abuse

## API Structure

### Base URL

```
https://api.treasurehunt.example.com/v1
```

### Versioning

API versions are specified in the URL path:
- v1: Current stable version
- v2: Development version (when available)

### Endpoints

#### Public Endpoints

```
GET    /qr/{qrToken}              Get QR code metadata
POST   /qr/{qrToken}/verify       Verify location and create submission session
POST   /submissions               Submit answer and selfie
GET    /leaderboard               Get leaderboard data
```

#### Admin Endpoints

```
POST   /admin/colleges            Create college
PUT    /admin/colleges/{id}       Update college
POST   /admin/qrcodes             Create QR code
PUT    /admin/qrcodes/{id}        Update QR code
GET    /admin/qrcodes             List QR codes
GET    /admin/scanResponses       Get submissions
GET    /admin/logs                Get admin logs
POST   /admin/generatePdf/{qrId}  Generate PDF for QR code
```

## Authentication

### JWT Tokens

Authentication is handled via JWT tokens:

1. **Obtained**: Through sign-in process
2. **Used**: In Authorization header
3. **Verified**: On each protected request
4. **Refreshed**: Automatically when needed

### Header Format

```
Authorization: Bearer <token>
```

### Token Content

JWT tokens contain:
- User ID
- User role
- Expiration time
- Issued at time

## Request Format

### JSON Requests

Most API requests use JSON format:

```http
POST /api/v1/submissions
Content-Type: application/json
Authorization: Bearer <token>

{
  "submissionToken": "abc123...",
  "name": "John Doe",
  "email": "john@example.com",
  "answer": "Paris"
}
```

### Multipart Requests

File uploads use multipart form data:

```http
POST /api/v1/submissions
Content-Type: multipart/form-data
Authorization: Bearer <token>

--boundary
Content-Disposition: form-data; name="submissionToken"

abc123...
--boundary
Content-Disposition: form-data; name="selfie"; filename="selfie.jpg"
Content-Type: image/jpeg

<file data>
--boundary--
```

## Response Format

### Success Responses

All successful responses follow this structure:

```json
{
  "data": {
    // Response data
  },
  "meta": {
    // Metadata (optional)
  }
}
```

### Error Responses

All error responses follow this structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      // Additional error details (optional)
    }
  }
}
```

### HTTP Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **409**: Conflict
- **422**: Unprocessable Entity
- **429**: Too Many Requests
- **500**: Internal Server Error

## Resource Definitions

### QR Code

#### Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| id | string | Unique identifier |
| collegeId | string | Associated college ID |
| descriptiveName | string | Human-readable name |
| qrToken | string | Unique QR token |
| coordinates | object | Geolocation coordinates |
| radiusMeters | number | Geofence radius |
| startAt | string | Start time (ISO 8601) |
| endAt | string | End time (ISO 8601) |
| questionId | string | Associated question ID |
| scanLimit | number | Maximum scans allowed |
| scanCount | number | Current scan count |
| isActive | boolean | Active status |
| printablePdfUrl | string | PDF download URL |

#### Example

```json
{
  "id": "507f1f77bcf86cd799439011",
  "collegeId": "507f191e810c19729de860ea",
  "descriptiveName": "Library Entrance",
  "qrToken": "abc123def456...",
  "coordinates": {
    "lat": 12.9716,
    "lon": 77.5946
  },
  "radiusMeters": 20,
  "startAt": "2023-10-15T09:00:00Z",
  "endAt": "2023-10-15T17:00:00Z",
  "questionId": "507f191e810c19729de860eb",
  "scanLimit": 10,
  "scanCount": 3,
  "isActive": true,
  "printablePdfUrl": "https://example.com/pdfs/qr123.pdf"
}
```

### College

#### Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| id | string | Unique identifier |
| name | string | College name |
| timezone | string | Timezone identifier |
| defaultStart | string | Default start time (ISO 8601) |
| defaultEnd | string | Default end time (ISO 8601) |

#### Example

```json
{
  "id": "507f191e810c19729de860ea",
  "name": "MIT College",
  "timezone": "Asia/Kolkata",
  "defaultStart": "2023-10-15T09:00:00Z",
  "defaultEnd": "2023-10-15T17:00:00Z"
}
```

### Question

#### Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| id | string | Unique identifier |
| text | string | Question text |
| type | string | Question type |
| answerSpec | object | Answer specification |
| createdBy | string | Creator user ID |

#### Example

```json
{
  "id": "507f191e810c19729de860eb",
  "text": "What is the capital of France?",
  "type": "text",
  "answerSpec": {
    "type": "exact",
    "value": "Paris"
  },
  "createdBy": "507f191e810c19729de860ec"
}
```

### Submission

#### Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| id | string | Unique identifier |
| qrId | string | Associated QR code ID |
| userId | string | User ID |
| selfieUrl | string | Selfie image URL |
| selfieHash | string | Selfie hash for duplicate detection |
| name | string | User name |
| email | string | User email |
| mobile | string | User mobile (optional) |
| collegeRoll | string | College roll number (optional) |
| answer | string | User's answer |
| isCorrect | boolean | Answer correctness |
| ipAddress | string | IP address |
| userAgent | string | User agent string |
| location | object | Geolocation data |
| createdAt | string | Creation time (ISO 8601) |

#### Example

```json
{
  "id": "507f191e810c19729de860ed",
  "qrId": "507f1f77bcf86cd799439011",
  "userId": "507f191e810c19729de860ee",
  "selfieUrl": "https://example.com/selfies/abc123.jpg",
  "selfieHash": "a1b2c3d4e5f...",
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "+1234567890",
  "collegeRoll": "CS12345",
  "answer": "Paris",
  "isCorrect": true,
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "location": {
    "lat": 12.9716,
    "lon": 77.5946
  },
  "createdAt": "2023-10-15T10:30:00Z"
}
```

### User

#### Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| id | string | Unique identifier |
| name | string | User name |
| email | string | User email |
| mobile | string | User mobile (optional) |
| role | string | User role |
| colleges | array | Associated college IDs (for admins) |

#### Example

```json
{
  "id": "507f191e810c19729de860ee",
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "+1234567890",
  "role": "student",
  "colleges": ["507f191e810c19729de860ea"]
}
```

## Filtering and Pagination

### Filtering

Resources can be filtered using query parameters:

```
GET /api/v1/admin/qrcodes?collegeId=507f191e810c19729de860ea&isActive=true
```

### Pagination

List endpoints support pagination:

```
GET /api/v1/admin/scanResponses?page=2&limit=20
```

#### Pagination Response

```json
{
  "data": [
    // Array of resources
  ],
  "meta": {
    "page": 2,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Sorting

Resources can be sorted using the `sort` parameter:

```
GET /api/v1/admin/qrcodes?sort=-createdAt,name
```

## Rate Limiting

### Limits

- **Public endpoints**: 100 requests/minute per IP
- **Authenticated endpoints**: 1000 requests/minute per user
- **Admin endpoints**: 500 requests/minute per user

### Response Headers

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1634234567
```

### Rate Limit Response

When rate limit is exceeded:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests",
    "details": {
      "resetTime": "2023-10-15T10:30:00Z"
    }
  }
}
```

## Error Handling

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid input data |
| AUTHENTICATION_REQUIRED | 401 | Authentication required |
| ACCESS_DENIED | 403 | Insufficient permissions |
| RESOURCE_NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Internal server error |

### Validation Errors

For validation errors, detailed information is provided:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "message": "Invalid email format"
    }
  }
}
```

## CORS Policy

### Allowed Origins

- Main application domain
- Admin dashboard domain
- Mobile app domains

### Allowed Methods

- GET
- POST
- PUT
- DELETE
- OPTIONS

### Allowed Headers

- Content-Type
- Authorization
- X-Requested-With

## API Documentation

### OpenAPI Specification

The API is documented using OpenAPI 3.0 specification.

### Interactive Documentation

Swagger UI is available at `/api/docs`.

### SDKs

Language-specific SDKs are available for:
- JavaScript
- Python
- Java
- Go

## Versioning Strategy

### URL Versioning

Versions are specified in the URL path:
```
/api/v1/resource
/api/v2/resource
```

### Backward Compatibility

- New versions maintain backward compatibility when possible
- Deprecated endpoints are marked and documented
- Migration guides are provided for breaking changes

### Deprecation Policy

- Deprecated endpoints are supported for 6 months
- Advance notice is provided for deprecations
- Alternatives are documented

## Testing

### API Testing

- Unit tests for each endpoint
- Integration tests for workflows
- Contract tests for API compliance

### Mocking

- Mock services for external dependencies
- Test data fixtures
- Isolated test environments

### Performance Testing

- Load testing for expected traffic
- Stress testing for peak conditions
- Latency and throughput measurements

## Security Considerations

### Input Sanitization

- All inputs are sanitized
- XSS protection for responses
- SQL injection prevention

### Output Encoding

- JSON encoding for API responses
- HTML encoding for web interfaces
- URL encoding for redirects

### Security Headers

- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

## Monitoring and Logging

### Request Logging

- All API requests are logged
- Request/response times are measured
- Error rates are tracked

### Audit Logging

- Administrative actions are logged
- Data modifications are tracked
- Security events are recorded

### Performance Metrics

- Response time histograms
- Throughput measurements
- Error rate tracking

## Best Practices

### Naming Conventions

- Use nouns for resources
- Use plural for collections
- Use camelCase for field names
- Use ISO 8601 for dates

### HTTP Methods

- GET for retrieving resources
- POST for creating resources
- PUT for updating resources
- DELETE for removing resources

### Status Codes

- Use appropriate HTTP status codes
- Be consistent with status code usage
- Provide meaningful error messages

### Documentation

- Keep API documentation up to date
- Provide examples for all endpoints
- Document error responses