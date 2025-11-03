# Admin Guide for DevFest Treasure Hunt

## Roles and Permissions

### Super Admin
- Can create and manage all colleges
- Can assign event admins to colleges
- Can view all submissions across colleges
- Can generate system-wide reports

### Event Admin
- Can manage QR codes for assigned colleges only
- Can view submissions for assigned colleges only
- Can generate college-specific reports
- Can regenerate QR codes and PDFs

### Student
- Can scan QR codes and submit answers
- Can view personal submission history
- Can view public leaderboard

## Admin Dashboard

The admin dashboard provides an overview of the treasure hunt activity and quick access to management features.

### Dashboard Widgets

1. **Total QR Codes**: Shows the total number of QR codes created
2. **Active Scans**: Shows the number of successful submissions
3. **Colleges**: Shows the number of participating colleges
4. **Recent Activity**: Shows recent admin actions and submissions

### Quick Actions

- **Create New QR Code**: Opens the QR code creation form
- **Generate Reports**: Opens the reporting interface
- **View Logs**: Opens the admin log viewer

## Managing Colleges

### Creating a College

1. Navigate to the Colleges section in the admin panel
2. Click "Create New College"
3. Fill in the college details:
   - Name
   - Timezone (for proper time calculations)
   - Default start time (optional)
   - Default end time (optional)
4. Click "Save"

### Editing a College

1. Navigate to the Colleges section
2. Find the college you want to edit
3. Click the "Edit" button
4. Make your changes
5. Click "Save"

## Managing QR Codes

### Creating a QR Code

1. Navigate to the QR Codes section
2. Click "Create New QR Code"
3. Fill in the details:
   - Select a college
   - Descriptive name (e.g., "Library Entrance")
   - Associated question
   - Scan limit (maximum number of submissions)
   - Geolocation coordinates (optional)
   - Radius in meters (if coordinates provided)
   - Start and end times
4. Click "Generate QR Code"
5. Download the printable PDF

### Editing a QR Code

When editing a QR code:
- The QR token is automatically regenerated for security
- The printable PDF is automatically regenerated
- The change is logged in the admin logs

### QR Code Status

- **Active**: Can be scanned and submitted to
- **Inactive**: Cannot be scanned
- **Expired**: Past the end time
- **Scan Limit Reached**: Maximum submissions reached

## Managing Questions

### Creating Questions

1. Navigate to the Questions section
2. Click "Create New Question"
3. Fill in the details:
   - Question text
   - Question type (text, code, etc.)
   - Answer specification:
     - Exact match
     - Regular expression
     - Custom validation
4. Click "Save"

## Viewing Submissions

The submissions section shows all participant submissions with:
- Participant information (name, email)
- QR code location
- Answer provided
- Selfie (if available)
- Submission time
- Correctness indicator

Sensitive information like emails and mobile numbers are masked for privacy.

## Admin Logs

All admin actions are logged for security and auditing purposes:
- Creation and modification of colleges
- Creation and modification of QR codes
- Manual PDF regeneration
- Other administrative actions

Logs can be filtered by:
- Admin user
- Action type
- Date range

## Security Features

### Token Management
- QR tokens are high-entropy and automatically regenerated when QR codes are edited
- Submission tokens are short-lived (10 minutes) and single-use

### Duplicate Detection
- Selfie hashes are used to detect duplicate submissions
- Suspicious activity is logged in the audit events

### Rate Limiting
- API endpoints are rate-limited to prevent abuse
- Excessive failed attempts are flagged

### Data Privacy
- Sensitive information is masked in admin views
- Selfies and personal data are retained only as long as necessary