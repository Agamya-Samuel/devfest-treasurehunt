# System Architecture

## High-Level Components

```mermaid
graph TB
    A[User Device] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[MongoDB]
    C --> E[NextAuth.js]
    C --> F[Cloud Storage]
    C --> G[QR Generation]
    C --> H[PDF Generation]
    
    subgraph Frontend
        B
    end
    
    subgraph Backend
        C
    end
    
    subgraph Services
        D
        E
        F
        G
        H
    end
```

## Data Flow

### Student Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    participant S as Storage
    
    U->>F: Scan QR Code
    F->>A: GET /api/qr/:qrToken
    A->>D: Find QR Code
    D-->>A: QR Code Data
    A-->>F: QR Metadata
    F->>U: Show Sign In Prompt
    U->>F: Sign In
    F->>A: POST /api/qr/:qrToken/verify
    A->>D: Validate QR & Create Session
    D-->>A: Submission Token
    A-->>F: Submission Token
    F->>U: Show Submission Form
    U->>F: Submit Answer & Selfie
    F->>A: POST /api/submissions
    A->>S: Store Selfie
    A->>D: Validate & Store Submission
    D-->>A: Success
    A-->>F: Receipt
    F->>U: Show Success
```

### Admin Flow

```mermaid
sequenceDiagram
    participant A as Admin
    participant F as Frontend
    participant B as API
    participant D as Database
    participant S as Storage
    
    A->>F: Access Admin Dashboard
    F->>B: GET /api/admin/dashboard
    B->>D: Fetch Metrics
    D-->>B: Dashboard Data
    B-->>F: Dashboard Data
    F->>A: Show Dashboard
    A->>F: Create QR Code
    F->>B: POST /api/admin/qrcodes
    B->>D: Store QR Code
    B->>G: Generate QR Token
    B->>S: Generate & Store PDF
    B->>D: Log Action
    D-->>B: QR Code Data
    B-->>F: QR Code & PDF URL
    F->>A: Show QR Code
```

## Database Schema

### Users Collection

```json
{
  "_id": "ObjectId",
  "name": "String",
  "email": "String",
  "mobile": "String",
  "role": "String",
  "colleges": ["ObjectId"],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Colleges Collection

```json
{
  "_id": "ObjectId",
  "name": "String",
  "timezone": "String",
  "defaultStart": "Date",
  "defaultEnd": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### QR Codes Collection

```json
{
  "_id": "ObjectId",
  "collegeId": "ObjectId",
  "descriptiveName": "String",
  "qrToken": "String",
  "qrTokenIssuedAt": "Date",
  "coordinates": {
    "lat": "Number",
    "lon": "Number"
  },
  "radiusMeters": "Number",
  "startAt": "Date",
  "endAt": "Date",
  "questionId": "ObjectId",
  "scanLimit": "Number",
  "scanCount": "Number",
  "isActive": "Boolean",
  "lastModifiedBy": "ObjectId",
  "lastModifiedAt": "Date",
  "printablePdfUrl": "String",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Questions Collection

```json
{
  "_id": "ObjectId",
  "text": "String",
  "type": "String",
  "answerSpec": {
    "type": "String",
    "value": "String"
  },
  "createdBy": "ObjectId",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Submissions Collection

```json
{
  "_id": "ObjectId",
  "qrId": "ObjectId",
  "userId": "ObjectId",
  "selfieUrl": "String",
  "selfieHash": "String",
  "name": "String",
  "email": "String",
  "mobile": "String",
  "collegeRoll": "String",
  "answer": "String",
  "isCorrect": "Boolean",
  "ipAddress": "String",
  "userAgent": "String",
  "location": {
    "lat": "Number",
    "lon": "Number"
  },
  "createdAt": "Date"
}
```

### Admin Logs Collection

```json
{
  "_id": "ObjectId",
  "adminId": "ObjectId",
  "actionType": "String",
  "details": "Object",
  "ipAddress": "String",
  "userAgent": "String",
  "timestamp": "Date"
}
```

### Audit Events Collection

```json
{
  "_id": "ObjectId",
  "type": "String",
  "details": "Object",
  "createdAt": "Date"
}
```

### Submission Sessions Collection

```json
{
  "_id": "ObjectId",
  "submissionToken": "String",
  "qrId": "ObjectId",
  "userId": "ObjectId",
  "expiresAt": "Date",
  "createdAt": "Date"
}
```

## Security Architecture

### Authentication Flow

1. User signs in via NextAuth.js
2. JWT token is issued with user role
3. Token is verified on protected API routes
4. Role-based access control enforced

### Data Protection

1. Sensitive data masked in admin views
2. Selfie hashes used for duplicate detection
3. Short-lived submission tokens
4. Rate limiting on API endpoints

### QR Code Security

1. High-entropy QR tokens
2. Automatic regeneration on edit
3. Time-based access control
4. Location verification
5. Scan limit enforcement