# API Documentation

## Authentication

All API endpoints require authentication via NextAuth.js. Session tokens are provided after successful sign-in.

## Public Endpoints

### Get QR Code Metadata

```
GET /api/qr/:qrToken
```

**Description**: Retrieve metadata for a QR code without incrementing scan count.

**Parameters**:
- `qrToken` (path): The unique token of the QR code

**Response**:
```json
{
  "qrId": "ObjectId",
  "descriptiveName": "Library Entrance",
  "college": {
    "id": "ObjectId",
    "name": "MIT College"
  },
  "startAt": "2023-10-15T09:00:00Z",
  "endAt": "2023-10-15T17:00:00Z",
  "scanLimit": 10,
  "scanCount": 3,
  "coordinates": {
    "lat": 12.9716,
    "lon": 77.5946
  }
}
```

**Response Codes**:
- 200: Success
- 404: QR code not found

### Verify QR Code and Location

```
POST /api/qr/:qrToken/verify
```

**Description**: Verify that the user is at the correct location and within the time window. Creates a submission session token.

**Parameters**:
- `qrToken` (path): The unique token of the QR code

**Body**:
```json
{
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

**Response**:
```json
{
  "submissionToken": "abc123def456...",
  "expiresAt": "2023-10-15T10:30:00Z"
}
```

**Response Codes**:
- 200: Verification successful
- 401: Unauthorized
- 403: Outside location or time window
- 404: QR code not found
- 429: Scan limit reached

### Submit Answer and Selfie

```
POST /api/submissions
```

**Description**: Submit the answer and selfie for a QR code challenge.

**Body** (multipart/form-data):
```json
{
  "submissionToken": "abc123def456...",
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "+1234567890",
  "collegeRoll": "CS12345",
  "answer": "Paris",
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

**Response**:
```json
{
  "success": true,
  "receiptId": "TQ-A1B2C3D4",
  "isCorrect": true
}
```

**Response Codes**:
- 200: Submission successful
- 401: Unauthorized
- 409: Duplicate selfie detected
- 410: Submission token expired
- 429: Scan limit reached

### Get Leaderboard

```
GET /api/leaderboard?collegeId=&limit=20
```

**Description**: Retrieve the current leaderboard.

**Parameters**:
- `collegeId` (query, optional): Filter by college
- `limit` (query, optional): Number of entries to return (default: 20)

**Response**:
```json
[
  {
    "userName": "John Doe",
    "college": "MIT College",
    "score": 150,
    "solvedCount": 5,
    "firsts": ["ObjectId1", "ObjectId2"]
  }
]
```

**Response Codes**:
- 200: Success

## Admin Endpoints

All admin endpoints require authentication with appropriate admin roles.

### Create College

```
POST /api/admin/colleges
```

**Description**: Create a new college.

**Body**:
```json
{
  "name": "MIT College",
  "timezone": "Asia/Kolkata",
  "defaultStart": "2023-10-15T09:00:00Z",
  "defaultEnd": "2023-10-15T17:00:00Z"
}
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)

### Update College

```
PUT /api/admin/colleges/:id
```

**Description**: Update an existing college.

**Parameters**:
- `id` (path): The ID of the college to update

**Body**:
```json
{
  "name": "MIT College",
  "timezone": "Asia/Kolkata",
  "defaultStart": "2023-10-15T09:00:00Z",
  "defaultEnd": "2023-10-15T17:00:00Z"
}
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)
- 404: College not found

### Create QR Code

```
POST /api/admin/qrcodes
```

**Description**: Create a new QR code.

**Body**:
```json
{
  "collegeId": "ObjectId",
  "descriptiveName": "Library Entrance",
  "questionId": "ObjectId",
  "scanLimit": 10,
  "coordinates": {
    "lat": 12.9716,
    "lon": 77.5946
  },
  "radiusMeters": 20,
  "startAt": "2023-10-15T09:00:00Z",
  "endAt": "2023-10-15T17:00:00Z"
}
```

**Response**:
```json
{
  "qrCode": {
    // QR code details
  },
  "printablePdfUrl": "https://example.com/pdfs/qr123.pdf"
}
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)

### Update QR Code

```
PUT /api/admin/qrcodes/:id
```

**Description**: Update an existing QR code. QR token is automatically regenerated.

**Parameters**:
- `id` (path): The ID of the QR code to update

**Body**:
```json
{
  "descriptiveName": "Library Entrance",
  "scanLimit": 10,
  "startAt": "2023-10-15T09:00:00Z",
  "endAt": "2023-10-15T17:00:00Z",
  "questionId": "ObjectId"
}
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)
- 404: QR code not found

### List QR Codes

```
GET /api/admin/qrcodes?collegeId=
```

**Description**: List QR codes with progress metrics.

**Parameters**:
- `collegeId` (query, optional): Filter by college

**Response**:
```json
[
  {
    "qrId": "ObjectId",
    "descriptiveName": "Library Entrance",
    "scanCount": 3,
    "scanLimit": 10,
    "isActive": true,
    "qrToken": "masked_or_hidden",
    "printablePdfUrl": "https://example.com/pdfs/qr123.pdf",
    "lastModifiedBy": "ObjectId",
    "lastModifiedAt": "2023-10-15T10:00:00Z"
  }
]
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)

### Get Submissions

```
GET /api/admin/scanResponses?collegeId=&page=&limit=
```

**Description**: Retrieve submissions for review.

**Parameters**:
- `collegeId` (query, optional): Filter by college
- `page` (query, optional): Page number (default: 1)
- `limit` (query, optional): Items per page (default: 20)

**Response**:
```json
[
  {
    "selfieUrl": "https://example.com/selfies/abc123.jpg",
    "name": "John Doe",
    "email": "jo***@example.com",
    "mobile": "+1***7890",
    "collegeRoll": "CS12345",
    "questionId": "ObjectId",
    "answer": "Paris",
    "isCorrect": true
  }
]
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)

### Get Admin Logs

```
GET /api/admin/logs?adminId=&from=&to=&type=
```

**Description**: Retrieve admin action logs.

**Parameters**:
- `adminId` (query, optional): Filter by admin user
- `from` (query, optional): Start date (ISO format)
- `to` (query, optional): End date (ISO format)
- `type` (query, optional): Action type filter

**Response**:
```json
[
  {
    "adminId": "ObjectId",
    "actionType": "CREATE_QR",
    "details": {
      "field": "scanLimit",
      "from": 5,
      "to": 10
    },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "timestamp": "2023-10-15T10:00:00Z"
  }
]
```

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)

### Generate PDF

```
POST /api/admin/generatePdf/:qrId
```

**Description**: Manually regenerate the printable PDF for a QR code.

**Parameters**:
- `qrId` (path): The ID of the QR code

**Response Codes**:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (insufficient permissions)
- 404: QR code not found