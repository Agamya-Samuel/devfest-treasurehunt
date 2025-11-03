# DevFest Treasure Hunt

An exciting treasure hunt application built with Next.js, NextAuth, and MongoDB.

## Features

- QR code scanning with geolocation verification
- Role-based access control (students, event admins, super admins)
- Submission system with selfie validation
- Leaderboard and analytics
- Admin dashboard for managing QR codes and colleges
- PDF generation for printable QR codes

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, Tailwind CSS
- **Authentication**: NextAuth.js with Google OAuth and credentials provider
- **Backend**: Next.js API routes
- **Database**: MongoDB with Mongoose ODM
- **Storage**: (To be implemented) Cloud storage for selfies and PDFs
- **QR Generation**: qrcode library
- **PDF Generation**: pdfkit library

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (copy `.env.example` to `.env.local` and fill in values)
4. Run the development server: `npm run dev`

## Project Structure

```
├── app/                 # Next.js app directory
│   ├── api/             # API routes
│   ├── auth/            # Authentication pages
│   ├── qr/              # QR code pages
│   ├── admin/           # Admin dashboard
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── models/              # MongoDB models
├── lib/                 # Utility libraries
├── utils/               # Helper functions
├── typings/             # TypeScript declarations
└── public/              # Static assets
```

## Database Models

- **User**: Stores user information and roles
- **College**: College information with timezone settings
- **QRCode**: QR code data with location and time constraints
- **Question**: Challenge questions with answer validation
- **Submission**: User submissions with selfies and answers
- **AdminLog**: Admin action logging
- **AuditEvent**: Security and suspicious activity logging
- **SubmissionSession**: Temporary session tokens for submissions

## API Endpoints

### Public Endpoints

- `GET /api/qr/:qrToken` - Get QR code metadata
- `POST /api/qr/:qrToken/verify` - Verify location and create submission session
- `POST /api/submissions` - Submit answer and selfie

### Admin Endpoints

- `POST /api/admin/colleges` - Create college
- `PUT /api/admin/colleges/:id` - Update college
- `POST /api/admin/qrcodes` - Create QR code
- `PUT /api/admin/qrcodes/:id` - Update QR code
- `GET /api/admin/qrcodes` - List QR codes
- `GET /api/admin/scanResponses` - Get submissions
- `GET /api/admin/logs` - Get admin logs
- `POST /api/admin/generatePdf/:qrId` - Generate PDF for QR code

## Development

This project uses:

- TypeScript for type safety
- ESLint for code quality
- Tailwind CSS for styling
- MongoDB for data storage

## Deployment

The application can be deployed to Vercel, which provides seamless integration with Next.js.

## License

MIT
