# 3. Database Design

Date: 2023-10-15

## Status

Accepted

## Context

We need to design a database schema for the DevFest Treasure Hunt application that can efficiently handle:

- User management with roles
- College/event organization
- QR code generation and tracking
- Question and answer management
- Submission tracking with selfies
- Admin logging and audit trails
- Leaderboard and analytics

The database needs to support geolocation queries, handle concurrent submissions, and scale for events with many participants.

## Decision

We will use MongoDB with the following design principles:

### Document-Based Design
- Use embedded documents where appropriate for performance
- Normalize data that changes frequently or is shared across documents
- Design collections around access patterns

### Collection Structure
1. **users**: Store user information, roles, and college associations
2. **colleges**: Store college information and default time windows
3. **qrcodes**: Store QR code data including geolocation and time constraints
4. **questions**: Store challenge questions and answer validation rules
5. **submissions**: Store user submissions including selfies and answers
6. **adminLogs**: Store admin actions for audit trails
7. **auditEvents**: Store security-related events and suspicious activities
8. **submissionSessions**: Store temporary submission session tokens

### Indexing Strategy
- Create indexes on frequently queried fields
- Use compound indexes for complex queries
- Implement geospatial indexes for location-based queries
- Use TTL indexes for temporary data (session tokens)

### Data Modeling Patterns
- **Denormalization**: Embed frequently accessed related data
- **Bucketing**: Group related data for efficient querying
- **Computed Patterns**: Store computed values for performance
- **Approximation**: Use approximate values where precision isn't critical

## Consequences

### Positive
- Flexible schema allows for easy iteration and feature additions
- Document model aligns well with application data structures
- MongoDB's horizontal scaling capabilities support large events
- Geospatial queries enable efficient location-based features
- Atomic operations support concurrent submission handling

### Negative
- Lack of joins requires careful data modeling
- Potential for data duplication across documents
- Complex aggregations may be needed for analytics
- Schema validation is less strict than relational databases

### Risks
- Data consistency challenges with denormalized data
- Performance issues with poorly designed queries
- Difficulty in implementing complex relational constraints
- Potential for document size limits with embedded data