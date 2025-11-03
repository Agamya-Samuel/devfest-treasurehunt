# System overview (high level)

1. **Users**

   * Admins (Super Admin / Event Admin) — manage colleges, QR codes, questions, view logs
   * Students (public) — scan QR, upload selfie, fill details, answer question

2. **Key components**

   * Frontend: Next.js (React) app with two modes: Admin dashboard and Public pages
   * Backend: Node.js (Fastify / Hono / Express) API
   * DB: PostgreSQL
   * Storage: S3-compatible object store (AWS S3 / DigitalOcean Spaces) for selfies and PDF storage
   * Auth: Clerk / NextAuth / Firebase Auth (email OTP or Google sign-in for students; strong auth + RBAC for admins)
   * PDF: server-side generator (pdfkit or Puppeteer)
   * QR generator: `qrcode` npm module to create PNG/SVG for PDF
   * Deployment: Vercel or Render for frontend, Render or AWS/ECS for backend, RDS or managed Postgres
   * Logging/Monitoring: Logdrain / Sentry / Datadog

3. **Security & constraints**

   * All endpoints use HTTPS.
   * Admin endpoints require JWT + RBAC.
   * Selfie uploads use pre-signed S3 URLs.
   * Server computes selfie hash (MD5 or SHA256) and rejects duplicates across QR scans.
   * Geo validation later if you want to add location checks (you currently have scan limits + selfie + user form).

---

# Database schema (Postgres)

Indexes and constraints included. Use UUID `uuid_generate_v4()` for primary keys.

```sql
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- for gen_random_uuid()

-- Admins & Roles
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT NOT NULL CHECK (role IN ('super','event')), -- RBAC
  password_hash TEXT, -- if using local auth; otherwise nullable
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  disabled BOOLEAN DEFAULT false
);

-- Colleges
CREATE TABLE colleges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_at TIMESTAMP WITH TIME ZONE NOT NULL,
  end_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Questions
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID REFERENCES colleges(id) ON DELETE CASCADE,
  title TEXT,
  body TEXT, -- question text or code snippet
  created_by UUID REFERENCES admins(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- QR spots (each printed QR)
CREATE TABLE qr_spots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID REFERENCES colleges(id) ON DELETE CASCADE,
  descriptive_name TEXT NOT NULL,
  question_id UUID REFERENCES questions(id),
  token TEXT NOT NULL UNIQUE, -- secure random token used in URL (rotated on edit)
  scan_limit INTEGER NOT NULL DEFAULT 1,
  scan_count INTEGER NOT NULL DEFAULT 0,
  start_at TIMESTAMP WITH TIME ZONE NOT NULL,
  end_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_by UUID REFERENCES admins(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_qr_token ON qr_spots(token);

-- PDF records for printed QR
CREATE TABLE qr_pdfs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_spot_id UUID REFERENCES qr_spots(id),
  s3_key TEXT, -- path to generated pdf in S3/storage
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  generated_by UUID REFERENCES admins(id)
);

-- Students (optional, if you want to register them server side)
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  college_id UUID REFERENCES colleges(id),
  roll_no TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Scans / Submissions
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_spot_id UUID REFERENCES qr_spots(id),
  student_name TEXT,
  student_email TEXT,
  student_phone TEXT,
  student_roll_no TEXT,
  selfie_s3_key TEXT,
  selfie_hash TEXT, -- md5/sha256 of file bytes
  answer TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT,
  college_id UUID REFERENCES colleges(id)
);

CREATE INDEX idx_submissions_selfie_hash ON submissions(selfie_hash);

-- Admin action logs
CREATE TABLE admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES admins(id),
  action_type TEXT NOT NULL, -- e.g. 'create_qr', 'update_qr', 'delete_qr', 'create_college'
  details JSONB, -- payload diff or description
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Optional: suspicious events for cheat detection
CREATE TABLE suspicious_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT, -- e.g. 'duplicate_selfie', 'same_ip_multiple_colleges'
  payload JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

Notes:

* `token` in `qr_spots` is a secure random string (e.g., 32+ chars, base64 or hex). Printed QR contains `https://hunt.site/scan/{token}`.
* Having `scan_limit` and `scan_count` in the same table means you'll update `scan_count` atomically in the DB transaction (use `SELECT ... FOR UPDATE` or `UPDATE ... WHERE scan_count < scan_limit RETURNING` pattern).

---

# API design

Auth: JWT Bearer tokens for admin endpoints. Public endpoints use ephemeral session + optional email OTP to tie student to submission. For simplicity, student can submit without pre-registration but must provide email/phone/roll_no in form.

All timestamps are ISO 8601.

Base URL: `https://api.hunt.yourdomain`

## Authentication & Role model

* `POST /auth/admin/login` — admin login (returns JWT with `role` claim)
* `POST /auth/admin/invite` — super admin invites admin (creates account, sends email)
* (Students) `POST /auth/student/send-otp` & `POST /auth/student/verify-otp` — optional, if you want per-student session. Alternatively rely on form data each submission.

### Admin endpoints (require `Authorization: Bearer <JWT>`, role checks)

1. `GET /admin/dashboard/summary`

   * Purpose: metrics (scan counts, upcoming/expired QR)
   * Response: JSON with totals and top-5 spots.

2. `POST /admin/colleges`

   * Body: `{name, start_at, end_at}`
   * Creates college.
   * Logs action in `admin_actions`.

3. `PUT /admin/colleges/:collegeId`

   * Edit college; log diff.

4. `POST /admin/questions`

   * Body: `{college_id, title, body}`
   * Create question.

5. `PUT /admin/questions/:id`

   * Edit question; log diff.

6. `POST /admin/qr`

   * Body:

     ```json
     {
       "college_id": "uuid",
       "descriptive_name": "Library QR",
       "question_id": "uuid",
       "scan_limit": 1,
       "start_at": "2025-11-01T09:00:00Z",
       "end_at": "2025-11-01T17:00:00Z"
     }
     ```
   * Server generates secure `token` (e.g., 32 bytes hex), stores QR spot.
   * Generates PDF with QR + message, uploads to S3 -> saves `qr_pdfs` record. Returns S3 URL.
   * Logs `create_qr` action with details.

7. `PUT /admin/qr/:qrId`

   * Edit QR (scan_limit, descriptive_name, start/end time, attached question).
   * On save: **regenerate token** (new token replaces old) and set `updated_at`. Invalidate old token → old printed QR becomes invalid.
   * Generate new PDF and upload; store pdf record.
   * Log action with diff (old vs new).

8. `GET /admin/qr/:qrId/responses?limit=50&offset=0`

   * Returns submissions for that QR (selfie urls, name, email partial, phone partial, roll_no, answer).
   * Mask sensitive fields depending on admin role.

9. `GET /admin/submissions`

   * List all submissions across colleges; filters for college, date range, qr_id.

10. `GET /admin/logs`

    * View admin actions (pagination). Includes IP and timestamp.

11. `POST /admin/invite`

    * Create new admin, send invite email.

12. `POST /admin/qr/:qrId/regenerate-pdf`

    * Regenerates PDF and returns S3 path (for reprinting).

## Public endpoints

1. `GET /scan/:token`

   * No auth required. This is what the printed QR points to.
   * Behavior:

     * Lookup `qr_spots` by `token`.
     * If not found → 404 with message “Invalid QR”.
     * If `now < start_at` → 403 with message: "This QR is not active yet. Start at ..." (use human times).
     * If `now > end_at` → 403 "This QR has expired."
     * If `scan_count >= scan_limit` → 403 "This QR has reached scan limit."
     * If passes checks → return a temporary `session_id` (UUID) and the next step form payload (question metadata, required form fields, pre-signed URL to upload selfie).
   * Return:

     ```json
     {
       "session_id": "uuid",
       "qr_id": "uuid",
       "question": { "id": "...", "title": "...", "body": "..." },
       "upload_url": "https://s3-presigned-url",
       "upload_fields": {...} // if using form POST
     }
     ```
   * Note: `session_id` stored in a short-lived store (Redis) or DB table `qr_sessions` with TTL to prevent reuse.

2. `POST /upload/selfie` *(or use direct presigned S3 upload from frontend)*

   * If using presigned uploads, after client uploads, they call:
   * `POST /submit-selfie` with `{session_id, selfie_s3_key, selfie_hash}`.
   * Server verifies `session_id` valid (not expired), computes/validates selfie_hash if provided, checks for duplicate hash in `submissions`:

     * If duplicate found → respond with error `409 duplicate_selfie` and log suspicious event.
   * Store selfie metadata in a temp place (or proceed to the form step).

3. `POST /submit` — final submission

   * Body:

     ```json
     {
       "session_id": "uuid",
       "student_name": "Alice",
       "student_email": "a@b.com",
       "student_phone": "+91...",
       "student_roll_no": "2025CS101",
       "answer": "the correct output",
       "selfie_s3_key": "s3/path.jpg",
       "selfie_hash": "sha256-xxx"
     }
     ```
   * Server logic (atomic transaction):

     1. Validate `session_id` exists & linked to `qr_spot_id` and not expired.
     2. Re-check `now` within start/end and `scan_count < scan_limit` (prevent race).
     3. Check `selfie_hash` not present in `submissions` (duplicate prevention).
     4. Insert row into `submissions` with IP/user-agent, etc.
     5. Atomically `UPDATE qr_spots SET scan_count = scan_count + 1 WHERE id=:id AND scan_count < scan_limit RETURNING scan_count;` If no rows returned → abort with `409 QR already claimed`.
     6. Return success with a unique receipt code `TQ-<shortHash>` and optionally points.
   * Responses:

     * 200 `{ success: true, receipt: "TQ-xxxx" }`
     * 409 `{ error: "QR already scanned or limit reached" }`
     * 400 validation errors

4. `GET /question/:id` — (optional) for admin previewing the question page

5. `GET /leaderboard?college_id=...&limit=20` — public leaderboard (only verified submissions reflected)

6. `POST /flag-submission` — admin or user flags a submission for review (include reason)

7. `GET /verify/qr/:token` — (optional) public authenticity check for printed QR -> returns whether token is currently valid (useful for staff to quickly check).

---

# Endpoint logic / pseudocode (critical flows)

### 1) Create QR (admin)

Pseudocode:

```
auth = verifyAdminJWT(req.headers.authorization)
if auth.role not in ('super','event') -> 403

input = req.body {college_id, descriptive_name, question_id, scan_limit, start_at, end_at}

token = secureRandomHex(32)
insert into qr_spots (college_id, descriptive_name, question_id, token, scan_limit, start_at, end_at, created_by)
generateQRCodeImage("https://hunt.site/scan/" + token)
pdf = generatePDF(qrImage, collegeName, descriptiveName, warningText)
s3_key = uploadToS3(pdf)
insert qr_pdfs record with s3_key
log admin_actions {admin_id, action_type:'create_qr', details:{...}, ip}

return {qr_id, pdf_url: s3_url}
```

### 2) Edit QR (admin) — regenerate token

```
auth = verifyAdminJWT(...)
old_record = select * from qr_spots where id = :qrId
new_token = secureRandomHex(32)

update qr_spots set token=new_token, scan_limit=newLimit, descriptive_name=newName, updated_at=now() where id=:qrId

generate new PDF + upload
log admin_actions with details: diff(old_record, new_record)
return new pdf_url, new token
```

### 3) Student scans QR (public GET /scan/:token)

```
qr = select * from qr_spots where token=:token
if not qr -> return 404 Invalid QR

now = current_time()
if now < qr.start_at -> return 403 "not active"
if now > qr.end_at -> return 403 "expired"

if qr.scan_count >= qr.scan_limit -> return 403 "scan limit reached"

session_id = gen_random_uuid()
insert into qr_sessions (id:session_id, qr_spot_id:qr.id, expires_at: now + 10min)
presigned_upload = createPresignedS3Key("selfies/" + session_id + ".jpg")
return {
  session_id,
  question: load question by qr.question_id,
  upload_url: presigned_upload.url,
  upload_fields: presigned_upload.fields
}
```

### 4) Student uploads selfie + submits (POST /submit)

```
validate request has session_id
session = select * from qr_sessions where id=session_id and expires_at>now
if not session -> 400 session invalid

qr = select * from qr_spots where id=session.qr_spot_id
if now outside start/end -> 403
-- race condition safe increment:
BEGIN TRANSACTION
  -- duplicate selfie hash check
  if exists (select 1 from submissions where selfie_hash = provided_hash) {
    insert into suspicious_events ...
    rollback
    return 409 duplicate_selfie
  }

  updated = update qr_spots set scan_count=scan_count+1
            where id=qr.id and scan_count < qr.scan_limit
            returning scan_count
  if updated row count == 0 {
     rollback
     return 409 "QR already claimed"
  }

  insert into submissions(qr_spot_id, student_name, email, phone, roll_no,
                         selfie_s3_key, selfie_hash, answer, ip_address, user_agent, college_id)
  COMMIT
  return 200 { success:true, receipt: 'TQ-<shortid>'}
END TRANSACTION
```

### 5) Duplicate selfie detection

* When a selfie is submitted (or before), compute `selfie_hash = sha256(file_bytes)` server-side (or pass from client but still recompute on server).
* Query `submissions` for existing `selfie_hash`. If exists → block and log suspicious event.

---

# Flow diagrams (ASCII)

### Admin create & PDF flow

```
Admin UI -> POST /admin/qr -> Backend
Backend -> DB insert qr_spots
Backend -> create QR image
Backend -> generate PDF (qr + message)
Backend -> upload PDF to S3
Backend -> insert qr_pdfs
Backend -> log admin_actions
Backend -> return pdf_url -> Admin UI
```

### Student scan & submit flow

```
(Printed QR) => Student camera -> open https://hunt.site/scan/:token
Browser -> GET /scan/:token -> Backend
Backend -> validate token & dates & limits -> create session_id + presigned S3 upload
Backend -> return {session_id, upload_url, question}
Browser -> Upload selfie directly to S3 using presigned data
Browser -> POST /submit with session_id, student details, selfie_s3_key, selfie_hash
Backend -> begin txn
Backend -> check duplicate selfie_hash
Backend -> update qr_spots.scan_count (atomic check)
Backend -> insert submission
Backend -> commit txn
Backend -> return success + receipt
```

---

# UI / UX considerations

**Admin dashboard**

* Quick cards: total scans today, QR nearing limits, expired QRs
* Table with filters: college, start/end, scan_count < scan_limit
* On edit QR: show "old token invalidated — download new PDF" warning
* Download PDF / regenerate button

**Public flow**

* When user scans: ask for camera permission and show short friendly UX: “Please upload a selfie WITH the printed QR visible. This is mandatory.”
* Use progress bar for upload. Auto-save form to `localStorage`.
* Show clear validation messages with timestamps: `Start: Nov 1, 9:00 AM | End: Nov 1, 5:00 PM (local time)`.
* Provide small help text: “Don’t share photos — duplicates will be detected and disqualified.”

---

# Data privacy & compliance

* Only minimal personal data collected: name, email, phone, roll_no. Mask or hide in admin list view.
* Keep retention policy: delete selfies and personal data after X months (configurable) or after winners announced.
* Use secure S3 buckets with private ACLs. Serve images via signed URLs.
* Consider consent checkbox on public submission form for storing photograph and data.

---

# Scaling, performance, and reliability

* Expect 100 concurrent participants; PostgreSQL + single server easily handles this but design for concurrency:

  * Use DB transactions and `UPDATE ... WHERE scan_count < scan_limit RETURNING` to avoid over-scans.
  * Use Redis for `qr_sessions` with TTL for ephemeral session storage.
* Use background workers (BullMQ / Sidekiq) for heavy tasks: PDF generation, sending emails, analytics.
* Use CDN in front of the frontend.
* Rate-limit public endpoints per IP to prevent abuse.

---

# Monitoring & alerts

* Track metrics: #submissions/hour, #duplicate-selfie events, #failed-qr-scans
* Alert when a QR’s scan_count approaches limit (e.g., >80%).
* Log admin actions to immutable store (or retain audit logs in DB and ship to external logs).

---

# Operational scripts & cron jobs

* `cron:cleanup-sessions` — purge expired `qr_sessions`.
* `cron:retention` — remove old selfies and submission records per retention policy.
* `cron:generate-reports` — generate daily CSV of submissions for admins.
* `on-deploy` — run DB migrations and ensure `pgcrypto` extension exists.

---

# Example SQL queries (useful)

**Atomic increment with guard**

```sql
UPDATE qr_spots
SET scan_count = scan_count + 1
WHERE id = $1 AND scan_count < scan_limit
RETURNING scan_count;
```

**Check duplicate selfie**

```sql
SELECT 1 FROM submissions WHERE selfie_hash = $1 LIMIT 1;
```

**Admin action insert**

```sql
INSERT INTO admin_actions (admin_id, action_type, details, ip_address)
VALUES ($1, $2, $3::jsonb, $4);
```

---

# Receipt code generation

* Use short unique receipt `TQ-<base36(timestamp + rand)>` or generate from `substr(md5(uuid),0,8)` and store against submission for dispute resolution.

---

# Dev roadmap & milestones (recommended)

1. **MVP (2 weeks)**

   * Core DB + migrations
   * Admin auth (JWT), admin dashboard basics
   * Create QR flow + PDF generation + S3 upload
   * Public `GET /scan/:token` flow + presigned upload + `/submit`
   * Atomic scan_count logic + duplicate selfie hash detection
   * Basic admin logs

2. **Phase 2 (1 week)**

   * RBAC (super/event admin)
   * QR edit with token regeneration + PDF regeneration
   * Leaderboard + analytics
   * Auto-save form (`localStorage`), better UX

3. **Phase 3 (1-2 weeks)**

   * Duplicate detection improvements & suspicious events
   * Multi-college schedule support & per-college leaderboards
   * Export CSV & admin filters
   * Retention/cleanup & monitoring

---

# Final notes & tradeoffs

* You chose a robust offline+online hybrid: printed QR + server-side verification + selfie anti-reuse. This is an effective anti-sharing combo without requiring location/GPS which can be flaky indoors.
* Regenerating tokens on edit will invalidate printed material — remember to reprint updated PDFs; notify admins in UI.
* Selfie duplicate detection via hash is simple and effective; if you later need higher security, add liveness detection / face-match to roll_no (more complex & privacy-sensitive).
* Keep all admin actions logged (with IP) — this was one of your required improvements and is implemented in design.
