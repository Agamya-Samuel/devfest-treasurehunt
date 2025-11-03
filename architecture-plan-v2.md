# Full system architecture plan — Treasure Hunt (Next.js + NextAuth + MongoDB)

Below is a ready-to-implement roadmap for your app: **API schema, database (Mongo) collections, endpoint logic (pseudocode), security & operational notes, and two flow diagrams** (admin & public). I focused on the improvements you accepted (admin logging + QR regen + dashboard metrics + selfie hash check + autosave + per-college windows + leaderboard) and your stack choices.

---

# 1 — High-level components

* Frontend: **Next.js** (pages / app router), React UI, Tailwind CSS, client-side GPS & camera handling, localStorage autosave.
* Backend: **Next.js API routes** (serverless functions) with business logic.
* Auth: **next-auth** (Google / email OTP providers). Roles stored in user session (e.g., `role: 'super_admin' | 'event_admin' | 'student'`).
* DB: **MongoDB** (Atlas recommended).
* Storage: **S3 / Cloudinary** for selfies and generated PDFs.
* QR generation: server-side using `qrcode` package to produce PNG/SVG and embed links.
* PDF generation: `pdfkit` or `puppeteer` to render printable PDF with QR + metadata.
* Optional: Redis for rate limiting + caching (if needed).
* Deployment: Vercel / Render for Next.js, Mongo Atlas for DB, Cloud provider for storage.

---

# 2 — Data model (Mongo collections)

All collections include `createdAt`, `updatedAt` timestamps.

## 1. `users`

```json
{
  _id: ObjectId,
  name: String,
  email: String,
  mobile: String,             // optional
  role: String,               // 'student' | 'event_admin' | 'super_admin'
  colleges: [ObjectId],       // admin: associated college ids
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

* `email` unique
* `role`

## 2. `colleges`

```json
{
  _id: ObjectId,
  name: String,
  timezone: String,           // e.g. "Asia/Kolkata"
  defaultStart: Date,         // optional global start
  defaultEnd: Date,           // optional global end
  createdAt: Date,
  updatedAt: Date
}
```

## 3. `qrcodes`

Each printed QR corresponds to a logical spot.

```json
{
  _id: ObjectId,
  collegeId: ObjectId,
  descriptiveName: String,    // "Library QR"
  qrToken: String,            // current active token/hash used in URL
  qrTokenIssuedAt: Date,      // when token generated
  coordinates: { lat: Number, lon: Number }, // optional geofence center
  radiusMeters: Number,       // e.g., 20
  startAt: Date,              // override college default
  endAt: Date,
  questionId: ObjectId,       // attached question
  scanLimit: Number,          // maximum number of successful scans (per QR)
  scanCount: Number,          // current successful scans
  isActive: Boolean,          // active flag
  lastModifiedBy: ObjectId,   // admin userId
  lastModifiedAt: Date,
  printablePdfUrl: String,    // S3 URL of generated printable PDF
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

* `qrToken` unique
* compound index on `collegeId, descriptiveName`

## 4. `questions`

```json
{
  _id: ObjectId,
  text: String,               // question description or code snippet
  type: String,               // 'text', 'code', etc.
  answerSpec: {              // how to validate answer
    type: 'exact' | 'regex' | 'custom',
    value: String            // expected answer or regex or custom validator name
  },
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

## 5. `submissions`

One document per user per QR submission attempt.

```json
{
  _id: ObjectId,
  qrId: ObjectId,
  userId: ObjectId,
  selfieUrl: String,
  selfieHash: String,         // md5 or sha256 of file bytes
  name: String,
  email: String,
  mobile: String,
  collegeRoll: String,
  answer: String,
  isCorrect: Boolean,
  ipAddress: String,
  userAgent: String,
  location: { lat: Number, lon: Number }, // optional
  createdAt: Date
}
```

Indexes:

* `qrId`
* `userId`
* `selfieHash` (for duplicate detection)

## 6. `adminLogs`

Records admin actions (detailed).

```json
{
  _id: ObjectId,
  adminId: ObjectId,
  actionType: String,         // 'CREATE_QR' | 'EDIT_QR' | 'GENERATE_PDF' | ...
  details: Object,            // payload diff, e.g. { field: 'scanLimit', from: 5, to: 10 }
  ipAddress: String,
  userAgent: String,
  timestamp: Date
}
```

Index: `adminId`, `timestamp`

## 7. `auditEvents` (optional)

To track suspicious patterns: duplicate selfies flagged, same IP, etc.

```json
{
  _id: ObjectId,
  type: String,
  details: Object,
  createdAt: Date
}
```

---

# 3 — API endpoints (Next.js API routes) — summary + payloads

> Authentication: all API routes use NextAuth session. Admin routes require role checks.

## Public (student) endpoints

### `GET /api/qr/:qrToken`

* Purpose: Landing page data for scanned QR.
* Auth: optional (if not logged in, response asks to sign in).
* Response:

```json
{
  "qrId": "ObjectId",
  "descriptiveName": "...",
  "college": { id, name },
  "startAt": "...", "endAt":"...",
  "scanLimit": 10,
  "scanCount": 2,
  "coordinates": { lat, lon } // optional
}
```

* Behavior: No increment yet. Response used client-side to check validity and show sign-in prompt.

### `POST /api/qr/:qrToken/verify`

* Purpose: Verify (time window + scan limit + GPS proximity) and create ephemeral session for submission.
* Auth: **required** (student)
* Request body:

```json
{
  "latitude": Number,
  "longitude": Number,
  "clientTime": ISOString  // optional
}
```

* Server actions:

  1. Find `qrcode` by `qrToken` and check `startAt/endAt` (consider college timezone). If outside window → 403 with message.
  2. Check `scanCount < scanLimit` (atomic read).
  3. If `coordinates` present: compute distance between provided lat/lon and stored coords — if > radius → 403.
  4. Create a **one-time submission session** record (in-memory token or DB `submissionSessions`):

     * `submissionToken`, `expiresAt` (e.g., 10 minutes), `qrId`, `userId`.
  5. Return `{ submissionToken, expiresAt }`.
* Response examples:

  * 200 OK `{ submissionToken: 'abc', expiresAt: '...' }`
  * 403 `{ error: 'Too far from the actual QR location' }`
  * 410 `{ error: 'QR expired' }`
  * 429 `{ error: 'Scan limit reached' }`

### `POST /api/submissions`

* Purpose: Final submission (selfie, fields, answer).
* Auth: **required**
* Content: `multipart/form-data` (selfie file + JSON part)
  Fields:

```json
{
  submissionToken: String,
  name: String,
  email: String,
  mobile: String,
  collegeRoll: String,
  answer: String,
  latitude: Number,  // optional recheck
  longitude: Number
}
```

* Server actions:

  1. Validate `submissionToken` against DB entry and expiry and matching userId.
  2. Accept selfie file, compute `selfieHash = sha256(bytes)`.
  3. Check `selfieHash` in `submissions` for duplication:

     * If same hash used by a different user recently → return 409 `{ error: 'Selfie duplicate detected' }` (or flag for manual review).
  4. Validate answer against `questions.answerSpec`.
  5. **Atomic update**: increment `qrcodes.scanCount` only if `scanCount < scanLimit` — use Mongo atomic query:

```js
const res = await qrcodes.findOneAndUpdate(
  { _id: qrId, scanCount: { $lt: scanLimit } },
  { $inc: { scanCount: 1 } },
  { returnOriginal: false }
);
if (!res) { /* scan limit reached concurrently */ }
```

6. Store submission document with metadata (ip, ua).
7. If success: store PDF receipt code and return success with `receiptId`.

* Response:

  * 200 `{ success: true, receiptId: 'TQ-12345', isCorrect: true }`
  * 409 duplicate selfie or 410 token expired or 429 scan limit reached.

### `GET /api/leaderboard?collegeId=&limit=20`

* Purpose: Leaderboard data
* Auth: optional (public)
* Response: list of `{ userName, college, score, solvedCount, firsts: [qrIds they were first] }`

## Admin endpoints (require role checks)

### `POST /api/admin/colleges` — create college

Payload: `{ name, timezone, defaultStart, defaultEnd }`
Stores college and admin log.

### `PUT /api/admin/colleges/:id` — update college

### `POST /api/admin/qrcodes` — create QR

Payload:

```json
{
  "collegeId": "...",
  "descriptiveName": "Library QR",
  "questionId": "...",
  "scanLimit": 10,
  "coordinates": { lat, lon },
  "radiusMeters": 20,
  "startAt": "...",
  "endAt": "..."
}
```

Server actions:

* Generate secure `qrToken` (random 32+ char, base62).
* Save qrcode doc.
* Generate printable PDF (async job) and save `printablePdfUrl`.
* Log admin action in `adminLogs`.
* Return QR details and PDF URL.

### `PUT /api/admin/qrcodes/:id` — edit QR

* Allowed fields: `descriptiveName`, `scanLimit`, `startAt`, `endAt`, `questionId`.
  Server actions:
* **Regenerate qrToken** on change (auto QR regeneration requirement).
* Invalidate old token by replacing `qrToken`.
* Regenerate PDF.
* Log admin action with `details` diff (old → new).

### `GET /api/admin/qrcodes?collegeId=` — list QR codes (include progress metrics)

* Returns list with `scanCount`, `scanLimit`, `isActive`, token (optionally masked), PDF link, lastModifiedBy.

### `GET /api/admin/scanResponses?collegeId=&page=&limit=`

* Returns submissions (selfieUrl, name, email (masked), mobile (masked), roll, questionId, answer, isCorrect).
* Paginate.

### `GET /api/admin/logs?adminId=&from=&to=&type=`

* Returns adminLogs.

### `POST /api/admin/generatePdf/:qrId` (manual)

* Force regenerate printed PDF; log event.

---

# 4 — Endpoint logic: detailed pseudocode for critical endpoints

### A. `POST /api/qr/:qrToken/verify` (verify proximity & create submission token)

```js
// server-side pseudocode
const session = await getSession(req);
if (!session) throw 401;

const qr = await db.qrcodes.findOne({ qrToken: req.params.qrToken, isActive: true });
if (!qr) return 404;

const now = new Date();
if (now < qr.startAt || now > qr.endAt) return 403 { error: 'Outside active window' };

if (qr.scanCount >= qr.scanLimit) return 429 { error: 'Scan limit reached' };

if (qr.coordinates) {
  const dist = haversineDistance(req.body.latitude, req.body.longitude, qr.coordinates.lat, qr.coordinates.lon);
  if (dist > qr.radiusMeters) return 403 { error: 'Too far from QR' };
}

// create one-time submission token
const submissionToken = randomToken(48);
await db.submissionSessions.insertOne({
  submissionToken,
  qrId: qr._id,
  userId: session.user.id,
  expiresAt: new Date(Date.now() + 10*60*1000) // 10m
});

return { submissionToken, expiresAt: ... };
```

### B. `POST /api/submissions`

```js
// multipart handling
const session = getSession(req);
const { submissionToken, name, email, mobile, collegeRoll, answer } = req.body;
const selfieFile = req.files.selfie;

const sessionDoc = await db.submissionSessions.findOne({ submissionToken });
if (!sessionDoc || sessionDoc.userId !== session.user.id || sessionDoc.expiresAt < new Date()) {
  return 410;
}

const qr = await db.qrcodes.findOne({ _id: sessionDoc.qrId });
// re-check time window
if (new Date() < qr.startAt || new Date() > qr.endAt) return 403;

// save selfie to storage
const selfieBuffer = selfieFile.buffer;
const selfieHash = sha256(selfieBuffer);
const dup = await db.submissions.findOne({ selfieHash: selfieHash });
if (dup && dup.userId !== session.user.id) {
  // flag and return conflict or let admin review
  await db.auditEvents.insertOne({ type: 'DUP_SELFIE', details: { dupId: dup._id, userId: session.user.id }});
  return 409;
}
const selfieUrl = await uploadToS3(selfieBuffer, `selfies/${uuid()}.jpg`);

// validate answer
const question = await db.questions.findOne({ _id: qr.questionId });
const isCorrect = validateAnswer(answer, question.answerSpec);

// atomic increment scanCount
const updateRes = await db.qrcodes.findOneAndUpdate(
  { _id: qr._id, scanCount: { $lt: qr.scanLimit } },
  { $inc: { scanCount: 1 } },
  { returnDocument: 'after' }
);
if (!updateRes.value) return 429; // reached limit concurrently

// create submission record
await db.submissions.insertOne({
  qrId: qr._id,
  userId: session.user.id,
  selfieUrl, selfieHash,
  name, email, mobile, collegeRoll,
  answer, isCorrect,
  ipAddress: getIp(req),
  userAgent: req.headers['user-agent'],
  location: { lat: req.body.latitude, lon: req.body.longitude },
  createdAt: new Date()
});

// optionally give receipt
const receiptId = `TQ-${randomBase36(8)}`;

return { success: true, receiptId, isCorrect };
```

---

# 5 — Frontend UX & behavior details

### Client flow (student)

1. Student scans printed QR → opens `/qr/[qrToken]` page.
2. Page fetches QR metadata (`GET /api/qr/:qrToken`) and prompts sign-in using NextAuth if not signed in.
3. After sign-in, page requests geolocation (`navigator.geolocation.getCurrentPosition`). Show clear instruction: “Please allow location — we verify physical presence.”
4. POST location to `/api/qr/:qrToken/verify`. Show spinner & explicit messages for failure (too far, expired, scan limit).
5. If verify OK, save `submissionToken` in memory and also in `localStorage` (for autosave recovery).
6. Show upload form:

   * Camera capture: `accept="image/*" capture="user"` so mobile opens camera.
   * Auto-save all fields to `localStorage` every 5s and onChange.
7. On submit, send multipart to `/api/submissions` with token.
8. On success show receipt and optionally add to leaderboard.

### Autosave & network robustness

* Save in `localStorage` a JSON keyed by `submissionToken`.
* If network fails during upload, keep form data and let user retry — display descriptive error.
* On successful final submission, clear localStorage entry.

### Selfie capture UX

* Provide overlay instructions: show QR visible in selfie — show sample image.
* Limit file size client-side (compress if needed).

---

# 6 — Admin UX & considerations

### Admin dashboard

* Authentication via NextAuth with `role` check.
* Widgets (cards) showing:

  * Total active QR codes
  * Total scans vs total limits (progress)
  * Scans per college (sparkline)
  * Top 5 scanned QR locations
  * Recent submissions (last 24h)
* QR management:

  * Create form with preview QR and “Download PDF” button.
  * Edit form that regenerates QR token and PDF on save.
* Logs:

  * Admin logs page showing entries with filters (admin, actionType, date range). Export CSV.

### Role-based access

* `super_admin` can add admins, manage colleges.
* `event_admin` assigned to specific college(s) can manage QR and view only their college’s submissions.

---

# 7 — Security & operational details

### Tokens & secrets

* `qrToken` must be high entropy (bcrypt-safe, or base62(randomBytes(32))).
* `submissionToken` short-lived (10 minutes). Store in DB so you can invalidate.

### Atomicity & race conditions

* Use Mongo `findOneAndUpdate` with filter `scanCount < scanLimit` to avoid race-condition over-increment.
* Optionally set up a queue if extremely high concurrency.

### Selfie hash algorithm

* Use **SHA-256** over file bytes (or normalized bytes) to reduce collisions.
* Consider slight transformations (strip metadata) before hashing to prevent trivial bypass.

### Rate limiting & abuse protection

* Rate limit verify endpoint per IP and per user (e.g., 10 attempts / minute).
* If one IP or device attempts too many submissions across colleges, flag in `auditEvents`.

### Data privacy

* Mask email & mobile in admin grids (partial masking).
* Store sensitive info encrypted at rest if required by policy.
* Implement retention policy: purge selfies after event + store minimal info for winners.

### Storage & CDN

* Upload selfies to S3/Cloudinary, use signed URLs for admin viewing.
* PDFs stored in S3 with restricted access (admin-only).

### Timezone handling

* All start/end dates stored in UTC. Convert to/from college timezone on admin UI. Use explicit ISO timestamps in API to avoid ambiguity.

---

# 8 — Monitoring & logging

* Track metrics: successful submission rate, verify failure reasons (distance vs time vs limit), duplicate selfie events.
* Use an error-monitoring tool (Sentry) and logging (e.g., LogDNA).
* Provide admin alert when a QR reaches suspicious usage (e.g., 3 attempts from far distances in a short window).

---

# 9 — Flow diagrams (textual sequences)

### Admin Flow (create QR)

1. Admin → `POST /api/admin/qrcodes` (payload).
2. Server: generate `qrToken`, save doc in `qrcodes`.
3. Start async job: generate printable PDF with QR image, upload to S3.
4. Log action in `adminLogs`.
5. Return created QR + PDF URL (once ready).

### Student Flow (find & submit)

1. Student scans printed QR → opens `/qr/[qrToken]` page.
2. Page fetches QR details (`GET /api/qr/:qrToken`).
3. Student signs in with NextAuth.
4. Page requests location, POST to `/api/qr/:qrToken/verify` -> returns `submissionToken`.
5. Student captures selfie, fills details, answer (auto-saved to localStorage).
6. Student submits form -> `POST /api/submissions` (with `submissionToken`).
7. Server validates token, checks duplicate selfie, atomically increments `scanCount`, stores submission.
8. Server returns success + receipt; update leaderboard.

---

# 10 — DB schema quick reference (field list recap)

* `users` — manage roles & colleges.
* `colleges` — per-college config/time windows.
* `qrcodes` — core object: token, coords, scanLimit, scanCount, PDF url.
* `questions` — question + answerSpec.
* `submissions` — final user data, selfie URL + hash, correctness flag.
* `adminLogs` — action audit.
* `auditEvents` — suspicious events.

---

# 11 — Dev sprint / file map (suggested tasks)

1. Base infra & auth (NextAuth + Mongo + session middleware).
2. Models & collections (Mongoose or native driver).
3. Public QR landing + verify endpoints with geolocation check.
4. Submission endpoint + selfie storage + selfie hash checks.
5. Atomic scanCount increment logic; unit tests for concurrency.
6. Admin UI (CRUD for colleges & QR) + PDF generator job.
7. Admin logs & RBAC enforcement.
8. Leaderboard, analytics widgets, and export endpoints.
9. UX: localStorage autosave, camera guidance, messaging.
10. Monitoring, rate limiting, and privacy rules.

---

# 12 — Helpful implementation notes & code snippets

### QR token generation (example)

```js
import crypto from 'crypto';
function generateToken(len=48) {
  return crypto.randomBytes(len).toString('base64url'); // high entropy
}
```

### Distance check (Haversine)

```js
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
```

### Atomic increment in Mongo (JS)

```js
const res = await db.collection('qrcodes').findOneAndUpdate(
  { _id: qrId, scanCount: { $lt: scanLimit } },
  { $inc: { scanCount: 1 } },
  { returnDocument: 'after' }
);
if (!res.value) throw new Error('Scan limit reached');
```

### Selfie hashing (server)

```js
import crypto from 'crypto';
function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}
```

### NextAuth role example (session callback)

```js
callbacks: {
  async session({ session, token }) {
    session.user.id = token.sub;
    session.user.role = token.role; // set during sign-in (admin provisioning)
    return session;
  }
}
```

---

# 13 — Edge cases & how to handle them

* **Indoor GPS inaccuracy**: set `radiusMeters` a bit larger (20–50m) and combine with physical code printed nearby (double-check step) for indoor spots.
* **Concurrent submissions hitting last slot**: atomic update handles this; return friendly message when someone loses the race.
* **Selfie re-use with slight edits**: tiny edits change hash — consider using perceptual hashing (pHash) later if you want stronger duplicate detection, but pHash is heavier.
* **Users refuse location permission**: fallback to requiring a visible physical code in the spot (printed text) as alternate verification.
* **Lost/removed printed QR**: have an admin quick-report function and reissue QR (editing invalidates old token).

---

# 14 — Final checklist before go-live

* [ ] Test QR creation & PDF generation flow with printing.
* [ ] End-to-end test: a student completes submission including selfie.
* [ ] Verify atomic scan limit under concurrency (simulate).
* [ ] Check duplicate selfie detection logic.
* [ ] Setup monitoring, alert on repeated admin logins from new IPs.
* [ ] Prepare admin training doc (how to regenerate QR, interpret logs).
* [ ] Confirm data retention & privacy policy compliance.
