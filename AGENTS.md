> **MANDATORY CONTEXT-FIRST RULE:** Before editing ANY file in `wamy-client` or `wamy-server`,
> agents MUST first read this `AGENTS.md` **in full** and inspect the relevant existing files,
> schemas, role permissions, API contracts, and UI conventions in both repositories. Never assume
> what the current implementation looks like — preserve all finalized decisions and recent changes
> documented here and in the code, and update this file after every task.

# WamyDorm — Project Context (single source of truth)

This is the **only** `AGENTS.md` in the workspace and documents BOTH repositories:
`wamy-client` (Next.js 16.4.6 App Router + TypeScript) and `wamy-server` (Node/Express +
native MongoDB driver). Keep it updated after every milestone. Do NOT create `wamy-server/AGENTS.md`.

**Client code rule:** before writing client code, read the version-matched guides in
`wamy-client/node_modules/next/dist/docs/`. `params`/`searchParams`/`cookies()` are async,
`middleware` is now `proxy`, interactive components need `"use client"`.

---

## 1. Architecture decisions (current, corrected)

### Single source of truth for accounts: Better Auth `user` (SINGULAR)
- Better Auth owns `user`, `account`, `session`, `verification` in MongoDB database **`WamyDorm`**.
- **There is no plural `users` collection.** `wamy-server/db.js` no longer exports
  `usersCollection()` and `ensureIndexes()` no longer creates an email index on `users`.
- Student detail collections link to `user._id` via `userId` (stored as ObjectId, exposed as
  hex string) — the same id Better Auth uses in `account.userId`.
- Passwords are hashed by Better Auth in `account.password` (`providerId: "credential"`).
  The old custom scrypt helper (`wamy-server/utils/password.js`) was removed.
- **JWT auth flow:** the UI signs in through Better Auth (`/api/auth/sign-in/email`), then gets a
  signed JWT from `/api/auth/token` (JWT plugin). `apiFetch` sends it as `Authorization: Bearer
  <token>` to wamy-server, which verifies it with `jose` against Better Auth's `/api/auth/jwks`.
  No HMAC secret or token issuer exists on wamy-server; `POST /api/auth/login` there returns 410.
- Managed account creation (manager -> supervisor, supervisor -> student) goes through
  **Better Auth's native sign-up** (`POST {clientAuthUrl}/api/auth/sign-up/email`), then app fields
  (`role`, `status`, `phone`, `createdBy`) are patched onto the same `user` doc. `score` is attached
  only for students. `roomNumber`/`flatNumber` are student-only but start as `null` at creation and
  are assigned later by office roles through `StudentEditModal`.

### Roles & permissions (3 roles)
| Role | May create | May view / edit | May delete |
|---|---|---|---|
| `manager` | only `supervisor` | all users; any student's CV; student `score`; PATCH any student detail; adjust scores; all score history | `supervisor` + `student` (never manager/self) |
| `supervisor` | only `student` (lightweight) | only students; any student's CV; PATCH any student detail; adjust scores; all score history | `student` only (never supervisor/manager/self) |
| `student` | nothing | own account + own 4-section bundle (PUT; passport/iqama fields **and التقدير/grade** blocked); own score history | nobody (403) |

`status` is `active | suspended` (default `active`); `createdBy` is the creator's **name**.
`score?`, `roomNumber?`, `flatNumber?` exist ONLY on student docs. `score` is never sent by clients.
`roomNumber`/`flatNumber` are unassigned (`null`) at creation and are written only through the
office edit API (manager/supervisor) — never during Add Student.
Public sign-up UI is OFF.

### Notifications (sonner)
- `sonner` is the **single notification system** for every user action and async outcome.
  `src/app/layout.tsx` mounts `<Toaster dir="rtl" position="top-center" richColors closeButton />`
  with Arabic typography (`var(--font-tajawal)`) and compact rounded-card styling via `toastOptions`.
- All mutations use concise Arabic toasts: `toast.success` for add/edit/delete/save/promote/create/
  sign-in/sign-out, `toast.error` for failed requests, and `toast.warning` for client-side validation.
- **Legacy inline/block feedback was removed**: no success banners, status cards, or `FormMessage`
  blocks remain. The `wamy_student_created` sessionStorage success hand-off and the "تمت إضافة
  الطالب..." panels on both student lists are gone; the post-create redirects are untouched.
  `FormMessage` was deleted from `shared/FormFields.tsx`; `ConfirmDeleteModal` / `ConfirmPromoteModal`
  no longer take an `error` prop (their hooks use `toast.error`). The only retained inline red text is
  the full-page `DashboardShell` auth error card with Retry / Login actions.

### Cascading user deletion
`DELETE /api/users/:id` enforces the RBAC matrix above (403 forbidden, 404 missing target). On
success it deletes the Better Auth `user` document, all `account` and `session` records with that
`userId`, and — when the target was a student — all documents in the 4 modular detail collections
plus `score_transactions` with that `userId`. Client delete buttons call this endpoint ONLY after an
RTL confirmation modal.

### Student CV page & office edits
- `عرض الملف` on student rows now **navigates** to `/dashboard/students/[userId]` (shared route for
  manager + supervisor), which renders only the full student file: canonical `user` fields plus all
  4 modular detail sections via `StudentDetailsViewer`. The old inline viewer/modal was removed.
- The `نظام النقاط` **tab and tab panel were removed** from the CV page for both manager and
  supervisor: no embedded score meter, `تعديل الدرجة` form, or `سجل النقاط` inside `ملف الطالب
  الكامل`. Points remain available through the dedicated `/dashboard/points/[studentId]` route and
  its sidebar link. The header subtitle no longer mentions نظام النقاط.
- `DashboardShell` role guard allows the shared `/dashboard/students/...` segment for office roles;
  students are redirected to `/dashboard`.
- **Strict field ownership:** students edit their own sections via `PUT /api/student-details/:section`;
  supervisors/managers may **only** edit office-managed fields via
  `PATCH /api/student-details/:userId/details` (strict server whitelist — passport + room/flat/phone
  in `personal`, **التقدير/grade in `academic`**; any student-owned field or other section is
  rejected with 403). See §5 below.
- Office roles can click `تعديل` on the CV page to open a focused RTL `StudentEditModal`: editable
  fields are Passport Number, Passport Expiry, Iqama Expiry, Room Number, Flat Number, Phone Number
  and **التقدير**; read-only context is limited to name/email. No student-owned sections or section
  selector are present. On success the CV and lists refresh and the modal closes; student-submitted
  details remain read-only in `StudentDetailsViewer`.

### التقدير (office-managed academic field)
- `المعدل التراكمي (التقدير)` was **renamed to «التقدير»** across metadata, forms, types and views.
- It is **strictly read-only (`للقراءة فقط`) for students** in `ProfileForm` and student-facing
  views, with the empty-state placeholder **«لم يُحدد بعد»** when the office has not set it.
  Students can save the academic section with التقدير unset — it is never part of their PUT payload.
- Supervisors/managers set it in `StudentEditModal` via a dropdown (`ممتاز`, `جيد جدا`, `جيد`,
  `أخرى (اكتب التقدير)`) plus a free-text RTL input for the «أخرى» option (e.g. `مستجد` for first-year
  or special cases). Preset and custom values reload correctly when the modal is reopened.

### Student room / flat ownership
- **Add Student does NOT collect room/flat any more.** Both start as `null` on the canonical `user`
  document. Supervisors/managers assign or update `roomNumber`, `flatNumber`, `phone` and passport
  fields exclusively through `تعديل بيانات المكتب` / `StudentEditModal` (office edit API).
- `wamy-client/src/Componenets/(dashboard)/supervisor/CreateStudentForm.tsx` keeps only name, email,
  password and phone; its guidance requires the English name **حسب الجواز** and defers the remaining
  passport-based details to **ملف الطالب**. It still redirects to the role-specific students list
  after creation.
- `student_personal_info` no longer stores `flatNo`/`roomNo`. The modular student detail bundle
  (`GET /api/student-details/...`) includes a read-only `user` object `{ name, email, roomNumber,
  flatNumber }` fetched live from `userCollection()`; the student profile form and manager/
  supervisor detail viewers render email/room/flat as **read-only** fields.

### نظام النقاط (score system)
- Single collection **`score_transactions`**: `studentUserId`, `studentEmail`, `actorUserId`,
  `actorEmail`, `actorName`, `actorRole`, `delta` (non-zero integer), `previousScore`, `newScore`,
  `reason`, `violationSeverity`, `severityLabel`, `createdAt`. Index on
  `{ studentUserId: 1, createdAt: -1 }`. Deleted with the student in `deleteUserCascade()`.
- **Conditional severity rule:** `violationSeverity` (`simple`=بسيطة, `moderate`=متوسطة,
  `severe`=جسيمة) is REQUIRED only when `delta < 0`; for increases it is stripped and stored as
  `null` even if sent. Server rejects a decrease without a valid severity.
- **Reason limit:** `reason` is required and capped at **70 characters** everywhere
  (`SCORE_REASON_MAX_LENGTH` shared client/server). Client textareas use `maxLength={70}` with a
  live `0 / 70` counter and validation feedback; `validateScoreChange()` rejects longer reasons.
- `POST /api/scores` (manager/supervisor) atomically `$inc`s the student's `score` on the `user`
  document and inserts one transaction. `GET /api/scores` returns transactions newest-first:
  office roles see all (filter `?studentUserId=`/`?studentEmail=`), students see only their own.
- **Manager-only modifier privacy:** `toClientTransaction(doc, includeActor)` returns
  `actorUserId`/`actorEmail`/`actorName`/`actorRole` **only** when the authenticated caller's role
  is `manager` (checked from `req.user.role`, the authoritative DB user). Supervisors and students
  receive transactions with all actor identity fields omitted; score, delta, severity, reason and
  timestamp are unchanged. Applied to both `GET /api/scores` and the `POST` response.
- Client routes: `/dashboard/manager/scores`, `/dashboard/supervisor/scores` (**compact student
  card list only** — no meter/history sections on the list page), shared
  `/dashboard/points/[studentId]` (one student's unified meter + history for office roles, plus a
  **«تقييم» two-tab evaluation modal** for managers/supervisors),
  `/dashboard/student/scores` (own unified card + history). Students cannot adjust scores in the UI.
- **URL-driven sorting** on the office list: `?sort=score-desc|score-asc|name|room|flat|nationality`
  read via `useSearchParams()` and updated with `useRouter().replace(pathname + query, { scroll:
  false })` so it survives reloads and back/forward; `score-desc` is the default (no query param).
  Both list pages wrap `ScoreManagementView` in `<Suspense>` (required for `useSearchParams`).
- Student CV page: details only (no points tab). The dedicated `/dashboard/points/[studentId]` page
  shows the unified score meter, evaluation modal and history.
- **Unified Score & Evaluation Scale Card** (`shared/ScoreMilestoneCard.tsx`): one light
  glassmorphism RTL card with current score, current status badge, a **single next-positive-station
  card** (never both counters at once), plus a **diverging horizontal scale** centered on
  «مبتدئ» = 100.
- **Dynamic single next-stoppage card:** `nextPositiveStation(score)` is derived from the live score
  on every render/refresh (increases and decreases), so it never stays stale:
  - `< 100` → recovery to «مبتدئ» (100), remaining `100 - score`, "100 — العودة إلى نقطة التوازن",
    styled with an amber recovery theme.
  - `100–149` → «قائد» (150), remaining `150 - score`.
  - `150–199` → «نجم السكن» (200+), remaining `200 - score`.
  - `>= 200` → concise top-tier achieved state (no negative counter).
  Placed directly above `سجل النقاط` on the student route and the dedicated office points detail
  route (`/dashboard/points/[studentId]`). Replaced the old vertical `ScoreRoadmap.tsx`.
- **Diverging scale behavior:** مبتدئ (100) is the neutral midpoint of a **single continuous rail**
  colored across its whole length: red → warm orange → amber on the left, neutral sand at the
  center, then **gradually** soft green → medium green → deep green on the right. Penalty stations
  are LEFT of center and are **never** marked completed/checked; achievement stations are RIGHT and
  show a check when reached.
- **Continuous palette:** `scoreZoneColor()` / `ZONE_STOPS` in `scoreSystem.ts` linearly mixes
  colors between anchor scores (20, 45, 65, 85, 100, 125, 150, 175, 200) so the rail, every
  station dot and the current pointer always use harmonized, smoothly graduating colors.
- **Smart pointer:** `scoreScalePosition()` interpolates between station anchors, so 125 (between
  مبتدئ and نشيط) and 85 (between كسول and مبتدئ) land accurately. The small zone-colored pointer
  plus a light pill shows the current band/score; when the score lands exactly on a station the
  station node is deliberately softened (`soften`) so the anchor is not rendered as a heavy double
  dot. Edge labels (`خارج السكن`, `نجم السكن`) stay unclipped via scale-viewport padding.
- Station order (ascending, anchors): خارج السكن <40 (20) / خطأ جسيم 40–50 (45) / تعويض +50 (55) /
  سيئ 60–70 (65) / كسول 70–100 (85) / **مبتدئ 100 (100 = center)** / نشيط 100–150 (125) /
  قائد 150–200 (175) / نجم السكن 200+ (200).
- Color coding: increases=soft green; decreases `بسيطة`=amber/yellow, `متوسطة`=warm orange,
  `جسيمة`=soft red; severity badge shown on decreases only. `سجل النقاط` keeps newest-to-oldest order.
  **Direction markers are solid triangles** — a green upward-pointing triangle (`▲`) for positive
  deltas and a red downward-pointing triangle (`▼`) for negative deltas — rendered as crisp inline
  SVG with no circular badge/container or diagonal arrow icons.
- `ScoreHistory` takes `showActor` (default `false`); the modifier name renders inline
  **only for managers** (`/dashboard/points/[studentId]`).
  Supervisors and students never render the attribution block/label.
- **Compact bank-style rows:** each transaction is a **single horizontal line** (`flex
  items-center justify-between`, `flex-nowrap`, `whitespace-nowrap`, `truncate` on the reason) with
  minimal `py-1.5` height and tight gaps: solid direction triangle + truncated reason + manager-only modifier
  + inline severity badge (`بسيطة`/`متوسطة`/`جسيمة`) + inline `DD/MM/YYYY` date, and on the right
  the delta (`+5`/`-10`) grouped with the `100 → 105` balance transition. Less-essential inline
  metadata (modifier, date) hides on narrower screens instead of wrapping into tall stacked blocks.
  All compact metadata (direction triangle, manager-only modifier, severity badge, date, delta/balance)
  uses `shrink-0`; the reason alone truncates, so negative (`خصم`) logs with a severity badge still
  fit on one line. Newest-to-oldest order and severity color coding are unchanged.

### Four modular student detail collections (unique `userId` index each)
`student_personal_info` (`personal`), `student_academic_info` (`academic`),
`student_skills_talents` (`skills`), `student_achievements` (`achievements`).
The former fifth section (`student_additional_info` / `additional`) was **removed** from schemas,
types, navigation, UI, validation and payloads; completion is now `/4`.
Common fields: `_id`, `userId`, `isCompleted`, `createdAt`, `updatedAt`.

**Revised section fields & permissions**
- `personal`: `fullNameAr`, `fullNameEn` (canonical from `user.name`, read-only), then **paired
  read-only groups** — `roomNumber` + `flatNumber` side-by-side and `email` + `phone` side-by-side
  (all from the canonical `user` record; phone is required at student registration), then a
  **side-by-side pair** of `passportExpiryDate` + `iqamaExpiryDate` followed by `passport`
  (**office roles only** — students cannot change them; `validateSection()` drops them for
  `actorRole === "student"` and `validatePartialSection()` rejects them for students), plus
  universityStudentId, birthDate, gender, nationality, universityEmail and emergency contacts.
  Expiry dates are always rendered through `formatDate()` (DD/MM/YYYY) — never raw ISO strings.
  **`passport` is only `trim()`ed on server and client — exact letter casing is preserved**
  (e.g. `A05879464` stays `A05879464`); no `.toLowerCase()` normalization remains.
- **Permanently removed from personal info:** `الديانة` (religion), `الحالة الاجتماعية` (marital
  status), `العنوان التفصيلي في بلد الطالب` (detailedAddress) and the duplicate `البريد الشخصي`
  (personalEmail). Removed from types, meta/UI, server validators and DB writes; writes use `$unset`
  for these fields so stale documents are cleaned up. Server silently ignores them on partial PATCH.
- `academic`: `universityName` **first** (before `faculty`) as a dropdown — `جامعة الأزهر`,
  `جامعة عين شمس`, `جامعة القاهرة`, `جامعة حلوان`, `أخرى` — with a free-text input revealed for
  `أخرى`; then `faculty`, `department`, `currentLevel`, `currentSemester`, **`grade` = «التقدير»**
  (ممتاز / جيد جدا / جيد / أخرى + custom box) — **office-owned and read-only for students**, never
  required for a student's academic save; `progressSystem` (`hours`=ساعة / `term`=الترم) with
  completed/remaining numbers labelled by unit, dates, advisor, project. `studyType`,
  `enrollmentStatus` and numeric `gpa` were **removed**.
- `skills`: required `languages` (with CEFR levels in brackets), `computerAndProgrammingSkills`
  (includes AI, required — explicitly state if unknown), `softSkills`, `artisticTalents`,
  `sportsTalents` (required, guidance when none), `hobbiesAndInterests` (required); optional courses,
  certificates, experience. All with helpful Arabic placeholders.
- `achievements`: academicAwards, competitions, studentActivities, volunteering,
  publicationsAndResearch — all with helpful Arabic placeholders.

---

## 2. File inventory

### Server (wamy-server)
- `config.js` — `DB_URI`, `DB_NAME` (default **`WamyDorm`** to match client), `PORT` (5000),
  `INITIAL_REVIEW_SCORE` (100), `AUTH_SECRET`, `clientOrigins` (array: localhost + 127.0.0.1:3000
  plus comma-separated `CLIENT_ORIGIN`), `clientAuthUrl` (`CLIENT_URL` /
  `NEXT_PUBLIC_BETTER_AUTH_URL`, default `http://localhost:3000`).
- `db.js` — `connectToMongoDB()`, `getDb()`, **`userCollection()` (`"user"`)**,
  **`accountCollection()` (`"account"`)**, **`sessionCollection()` (`"session"`)**,
  `STUDENT_DETAIL_COLLECTIONS`, `SECTION_KEYS`, `studentDetailsCollection()`,
  `ensureIndexes()` (student detail `userId` indexes only), `closeMongoDB()`.
- `services/users.js` — reads `user`/`account`; `createUser()` calls
  Better Auth sign-up then patches app fields; attaches `score` for students and initializes
  `roomNumber`/`flatNumber` to `null` (office edit assigns them later); `listUsers()`,
  `updateUserOfficeFields()` (room/flat/phone), `updateStudentScore()`,
  `promoteSupervisorToManager()`; **`deleteUserCascade()`** removes `user` +
  `account` + `session` + (for students) the 4 detail collections + `score_transactions` by `userId`.
- `routes/auth.js` — `GET /me` only; `POST /login` returns 410 (tokens come from Better Auth).
- `middleware.js` — `verifyUser` **awaits `verifyToken()`**, attaches `req.claims`/`req.userId`/
  `req.user` from the DB; 401 on missing/invalid/expired JWT. Also `isManager`, `isSupervisor`,
  `isStudent`, `isManagerOrSupervisor`.
- `db.js` — adds `scoreTransactionsCollection()` + `{studentUserId, createdAt}` index.
- `utils/scoreValidation.js` — **created**: `validateScoreChange()` (non-zero integer delta,
  required reason ≤70 chars, conditional severity, strip on increase), `buildTransactionFilter()`,
  `VIOLATION_SEVERITIES`/labels.
- `services/scores.js` — **created**: atomic `adjustStudentScore()` ($inc + insert transaction),
  `listScoreTransactions()` (newest-first), `deleteScoreTransactionsForStudent()`, plus role-aware
  `toClientTransaction()` that strips modifier identity for non-managers.
- `routes/scores.js` — passes `req.user.role === "manager"` into both list and adjust responses.
- `routes/scores.js` — **created**: `POST /api/scores` + `GET /api/scores` (role-scoped).
- `index.js` — mounts `/api/scores`.
- `services/users.js` — cascade deletion now also removes the student's score transactions.
- `routes/users.js` — `GET /` supports `?role=` filtering within the caller's scope;
  `POST /students` validates only name/email/password/phone — room/flat keys are ignored and default
  to `null` on the user record;
  `PATCH /:id/score` rejects non-student targets with 400; **`PATCH /:id/promote`** is manager-only
  (`verifyUser` + `isManager`), rejects self-promotion (403), missing users (404) and non-supervisor
  targets (400), then updates `role` to `manager`; **`DELETE /:id`** enforces deletion RBAC and cascades.
- `routes/studentDetails.js` — **`PUT /:section`** is student-only (passport/iqama **and grade**
  stripped server-side, so academic saves work with التقدير unset);
  **`PATCH /:userId/details`** is office-only (`verifyUser` + `isManagerOrSupervisor`) with a strict
  whitelist: `personal` accepts passport fields, `academic` accepts **`grade` (التقدير)**, and
  `roomNumber`/`flatNumber`/`phone` are written to the canonical `user` document via
  `updateUserOfficeFields()`; any other section/field → **403**. Returns the fresh bundle.
- `services/users.js` — `updateUserOfficeFields(id, fields)` updates room/flat/phone on the canonical
  student `user` document with `updatedAt`.
- `services/studentDetails.js` — bundle includes canonical `user` fields **including phone**; adds
  `patchStudentSection()` (partial `$set`, `null` clears, untouched fields preserved, upsert-safe)
  and `$unset` of obsolete fields on every personal write.
- `utils/validation.js` — `validateStudent()` requires `phone` at registration and no longer reads
  or requires `roomNumber`/`flatNumber`.
- `utils/studentDetailsValidation.js` — exports `OFFICE_USER_FIELDS = roomNumber/flatNumber/phone`,
  `OFFICE_DETAIL_FIELDS = PASSPORT_FIELDS + grade`, and
  `OFFICE_EDITABLE_FIELDS = OFFICE_DETAIL_FIELDS + OFFICE_USER_FIELDS`; `validateOfficeUserFields()`
  requires non-empty trimmed strings; `validatePartialSection()` rejects student-owned fields for
  office actors and **office detail fields (passport/grade) for students**. `normalizePassport()`
  trims only (no lowercasing).
- `utils/studentDetailsValidation.js` — four sections; `OFFICE_DETAIL_FIELDS` blocked for `student`,
  `fullNameEn`/`phone` canonical, `grade` optional office-only text, `progressSystem` enum, required
  skill tags;
  `OBSOLETE_DETAIL_FIELDS` (religion, maritalStatus, detailedAddress, personalEmail) silently
  ignored on partial PATCH; canonical user fields rejected on detail writes.
- `utils/validation.js`.
- **`utils/tokens.js`** — **created** (replaces removed `utils/token.js`): `verifyToken()` uses
  `jose` `createRemoteJWKSet(new URL(`${clientAuthUrl}/api/auth/jwks`))` + `jwtVerify()` with
  issuer/audience from the client baseURL. No local secret and no token issuer.
- **`package.json`** — added `jose` dependency.
- `config.js` — removed `authSecret`/`AUTH_SECRET` entirely; logs the JWKS endpoint and that
  AUTH_SECRET is not used on the server.
- `index.js` — cleaned up config import ordering (no behavior change).
- `seed-manager.mjs` — drops any legacy `users` collection, creates the manager through Better
  Auth's native sign-up if missing, sets `role: "manager"`/`status: "active"` on the `user` doc,
  verifies credentials with Better Auth, and reports success.
- `index.js` — **CORS runs before `express.json()` and all routes** (so OPTIONS preflights get full
  headers). Explicit `methods` (GET/POST/PUT/PATCH/DELETE/OPTIONS), `allowedHeaders`
  (Content-Type, Authorization, X-Access-Token), `credentials`, `optionsSuccessStatus: 204`,
  `maxAge: 600`; blocked origins are logged with the exact value to add to `CLIENT_ORIGIN`.
  Actual error responses (e.g. 401) also carry `Access-Control-Allow-Origin`.
- `package.json` — added dependency **`better-auth@1.7.27`** and `start`/`dev`/`seed` scripts.
- `.env` — corrected `PORT` from the invalid `http://localhost:5000` to `5000`.
- Removed: `utils/password.js` (obsolete scrypt hash), `utils/token.js` (obsolete HMAC issuer).

### Client (wamy-client)
- **Global views:** `src/app/loading.tsx` now renders the shared branded loader; `not-found.tsx` is
  the warm hostel-themed RTL 404 card with `404` indicator and Home / Dashboard / Sign-in links.
  `src/app/globals.css` holds continuously looping `wam-loop` (stroke draw → hold → clear,
  infinite), `wam-float` (mark), and `wam-dot-bounce` (staggered dots, infinite) keyframes with a
  `prefers-reduced-motion: reduce` fallback that shows the finished mark and still dots.
  The W mark and dots keep animating for as long as the loader is mounted. These are global app files and do not alter
  `(root)` or `(dashboard)` layouts.
- **Shared branded loader:** `src/Componenets/shared/WamyLoader.tsx` (with `BrandMark.tsx` colocated)
  provides `fullscreen` and `compact` variants (animated W mark + RTL label + pulsing dots). It is
  used by `app/loading.tsx`, the dashboard auth-verification guard (`DashboardShell` — replaced the
  bare `جارٍ التحقق من الجلسة...` text), and all other local loading states: `ProfileForm`,
  `StudentCvPage`, `ScoreManagementView`, `StudentScoreDetailView`, and the `<Suspense>` fallbacks
  of the profile / users / scores pages. Auth/redirect/JWKS logic is unchanged — the loader only
  replaces the plain-text UI while verification resolves. Button busy labels are unchanged.
- `src/lib/auth.ts` — Better Auth Mongo adapter + **`jwt()` plugin** exposing `/api/auth/token`
  and `/api/auth/jwks`; sets `baseURL`, `trustedOrigins`, JWT `issuer`/`audience`=baseURL,
  `expirationTime: "1h"`.
- `src/lib/auth-client.ts` — **`jwtClient()` plugin**, `fetchAuthJwt()` (`$fetch("/token")`),
  `jwtExpiry()` helper; exports `authClient`, `signIn`, `signUp`, `useSession`.
- `src/lib/api/api-client.ts` — `getBearerToken()` refreshes the JWT from Better Auth when the
  cached one is missing/near expiry; `apiFetch` always sends `Authorization: Bearer <token>`.
- `src/Componenets/(root)/shared/SignInForm.tsx` — signs in via `authClient.signIn.email()`,
  fetches the JWT and stores it before navigating to `/dashboard`; sign-in success/failures use
  `toast.success` / `toast.error` instead of an inline error card. The password field has an
  RTL trailing-side (physical left) show/hide toggle: `showPassword` defaults to `false`, the input
  switches `type="password"` ↔ `"text"`, a `type="button"` uses `Eye`/`EyeOff` lucide icons with
  Arabic `aria-label`/`title` («إظهار كلمة المرور» / «إخفاء كلمة المرور»). The icon is absolutely
  centered inside a `relative` wrapper and `pl-12` on the LTR input prevents text overlap — input
  height, border/focus styling and responsiveness are unchanged.
- `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts` — Better Auth client/handler with
  `jwtClient()`; `SignInForm` signs in through `/api/auth/sign-in/email` and stores the JWT — it no
  longer calls the removed Express `/api/auth/login` route (which returns 410). `apiFetch<T>()` uses
  `NEXT_PUBLIC_API_URL` with a dev-only localhost fallback and a clear network-error hint.
- `src/lib/types/users.ts` — student-only `roomNumber?`/`flatNumber?` typed as `string | null`
  (null until office edit assigns them).
- `src/lib/types/scores.ts` — **created**: `ScoreTransaction`, `ViolationSeverity`.
- `src/lib/scoreSystem.ts` — **created**: severity labels/options, color tone helpers,
  `SCORE_LADDER`, `currentStatus()`, `SCORE_SCALE_STATIONS`, `scoreZoneColor()`,
  `scoreScalePosition()`, `nextPositiveStation()`.
- `src/lib/types/studentDetails.ts` — four sections only; removed `additional`, `studyType`,
  `enrollmentStatus`, `gpa`, `religion`, `maritalStatus`, `detailedAddress`, `personalEmail`,
  personal `phone`; added `universityName`, `grade`, `progressSystem`; `grade` (التقدير) is now
  `string | null | undefined` and office-managed. `StudentAccountFields` now includes canonical
  `phone`, and `StudentFullDetailsBundle.user` has `totalSections: 4`.
- `src/lib/studentDetailsMeta.ts` — four sections with paired `readOnly`/`source` user fields
  (room+flat, email+phone), `officeOnly` passport fields, **`grade` labelled «التقدير»** with
  `readOnly`/`officeOnly`, `GRADE_OPTIONS` and `emptyLabel: "لم يُحدد بعد"`, plus `university` field
  + `UNIVERSITY_OPTIONS` (أخرى custom input), `PROGRESS_SYSTEM_OPTIONS`, required skills with
  CEFR/AI guidance and Arabic placeholders everywhere.
- `src/lib/useAuthStatus.ts` — lightweight public-site auth state. Always calls `GET /api/auth/me`
  (through `apiFetch`, which refreshes the JWT from the Better Auth session cookie) instead of
  short-circuiting on a missing cached token, so a logged-in user is never seen as signed out.
  Exports `AuthStatus = { checking, isAuthenticated, role, name }` and `useAuthStatus()`.
- `src/lib/deletePermissions.ts` — **created**: `canDeleteUser(actorRole, target)` mirrors server
  deletion RBAC so buttons appear only for authorized rows.
- `shared/ConfirmDeleteModal.tsx` — RTL confirmation dialog (name/email/role, "تأكيد الحذف" +
  "إلغاء", busy/disabled state, Escape-to-cancel). No inline error block — failures are toasted by
  the hook. No API call on button click — only after Confirm.
- `shared/useUserDeletion.ts` — shared modal state + confirmed `DELETE` call + `toast.error` on
  failure + removal callback (which fires `toast.success`).
- **Supervisor → Manager promotion (UI):** `lib/api-client.ts` helper `promoteUserToManager(id)`
  (`PATCH /api/users/:id/promote`); `shared/ConfirmPromoteModal.tsx` (RTL confirmation with user
  name/email/current role, busy + error states); `shared/useUserPromotion.ts` shared flow. Actions
  appear only for `manager` actors on `supervisor` rows in `manager/UsersView.tsx` (via
  `UsersTable` `onRequestPromote`) and `manager/SupervisorsView.tsx`. On success the list is
  refetched so the promoted user immediately shows the `مدير` badge, with a `toast.success`.
- `src/lib/labels.ts`, `src/lib/format.ts`.
- `src/lib/dashboardNav.ts` — single source of truth for the role -> route map (icons from
  `lucide-react`), including the four student detail sections as query-param deep links.
- `src/Componenets/(dashboard)/shared/DashboardSidebar.tsx` — **responsive sidebar**: RTL fixed
  desktop rail (collapsible via chevron), mobile drawer + overlay (hamburger in header), active
  route highlighting with `usePathname()`/`useSearchParams()` (longest-href match so `/new`
  doesn't also highlight its parent), role badge + user name + logout in the footer.
- `DashboardShell.tsx` — renders `DashboardSidebar` (inside `Suspense`), owns collapse/mobile state,
  keeps role guard, and **surfaces auth/network/CORS failures** in an RTL error card with
  Retry / Login actions instead of silently redirecting. Logout shows `toast.success` before the
  existing `/signin` redirect; no navigation/redirect flow was changed.
- `(root)/shared/Navbar.tsx` + `Footer.tsx` — logo src corrected to `/Logo.png`. Navbar brand group
  is two marks — `/Logo.png` | `/Partner_Logo.png` — with a slim vertical `|` divider between them;
  no deleted/stale logo path remains. The partner asset is **`Partner_Logo.png`** (not `.jpg`) — the
  stale `.jpg` path produced a broken-image icon. Wamy was then scaled up slightly to
  `h-9 sm:h-12 max-w-36 sm:max-w-48` (from `h-8 sm:h-10`) so it reads as the prominent brand mark;
  the much wider partner mark is unchanged at `h-8 sm:h-9 max-w-44 sm:max-w-56`. Both use
  `object-contain` (no distortion/clipping) and `w-auto` keeps the natural aspect ratios. The
  vertical divider, group spacing, RTL alignment, navbar padding, responsiveness, nav links and
  auth controls are unchanged. The Footer brand was then aligned with the navbar: `/Logo.png` |
  vertical divider | `/Partner_Logo.png` (the old `السكن الجامعي` text removed), with compact
  `object-contain` sizing (`h-7/h-9` Wamy, `h-6/h-7` partner). Both navbar logos were scaled down
  for mobile fit — Wamy `h-7 sm:h-10 max-w-28 sm:max-w-40`, partner `h-5 sm:h-8 max-w-32 sm:max-w-48`,
  divider `h-7 sm:h-8`, group gap `gap-2 sm:gap-3` — so the hamburger button, both marks and the
  divider fit inside narrow viewports without clipping or horizontal overflow. Note: there is no
  `Partner_Logo.jpg` in `public/`; the canonical partner file is **`Partner_Logo.png`**.
- **Home page heading underlines removed:** the decorative red underline bar (`underline
  decoration-[#DE2F2C]/65 decoration-4 underline-offset-8`) was removed from the emphasized span in
  all three landing headings — Hero «بيت أمن - لقادة المستقبل», About «والانتماء.» and Facilities
  «في مكان واحد.» — keeping the darker `text-[#132F20]` accent. The navbar `nav-link-underline`
  active-link indicator and all buttons/badges are untouched.
- **`أهداف السكن` section:** `(root)/Home/Objectives.tsx` was redesigned into a distinct editorial
  pillar layout so it does not repeat the Facilities feature boxes: clean warm-paper background
  `bg-[#FAF7F2]` (vs Facilities' sand gradient), a solid forest-green «أهدافنا» pill, and four
  `rounded-2xl` panels with a subtle **start-side (right in RTL) forest-green accent bar**
  (`border-r-4 border-r-[#1E4831]`), prominent Cairo index `01`–`04` in forest tint, generous
  `p-7 sm:p-9` breathing room and restrained hover feedback (lift + white surface + shadow).
  Arabic titles/descriptions are unchanged; heading «أهداف السكن الندوة الجامعي بمصر» keeps the
  standard Cairo `text-3xl sm:text-4xl lg:text-[42px]` styling with **no red underline**. Still
  `grid-cols-1 md:grid-cols-2` with `gap-6 sm:gap-8`, `dir="rtl"`, and mounted last in
  `app/(root)/page.tsx` directly above `<Footer />`. Navbar, preceding sections and Footer untouched.
- **Logo cache fix:** the navbar brand `Image`s now use **`unoptimized`**, serving the exact files
  from `public/` directly. The old Wamy logo could keep appearing after a logo file was deleted
  because Next.js's image optimizer cached the old bytes under `/_next/image?url=%2FLogo.png`
  (`.next/dev/cache/images`). Those stale cached images/chunks were cleared. `public/` currently
  contains `Logo.png` (Wamy), `Logo-Rounded.png` (alternate rounded Wamy mark) and
  `Partner_Logo.png` (raz partner). `AGENTS.md` records `/Logo.png` as the canonical Wamy file.
- `(root)/Home/WelcomeMessage.tsx` — missing jpegs replaced with existing `/hero-building.jpeg`.
  «عن السكن» copy updated: **رسالتنا** now reads «تتمثل رسالة سكن الندوة الجامعي بمصر في " تقديم
  خدمات متكاملة لطلاب الوافدين تضمن لهم الراحة والدعم النفسي والاجتماعي في بيئة تعزز القيم التربوية
  والتعايش الايجابي ".»; **رؤيتنا** now reads «تتمثل رؤية سكن الندوة بمصر في " أن يكون سكن الندوة
  الجامعي نموذجاً يُحتذى به في مساعدة الطلاب الوافدين على التميز العلمي والتفوق الدراسي علي المستوي
  الدولي".»; the role under «د. إسلام عيسى» is now «المنسق التعليمي للمنح في مصر». Text is rendered
  via JS string literals to preserve the embedded quotes/spacing verbatim. The section was then
  refactored to a compact single-image layout: the 3-image collage and the historical
  «ما بدأ كمبنى سكني واحد...» paragraph were removed; one framed `/islam.jpg` with `object-cover`,
  rounded corners, subtle border/shadow and a forest gradient caption «أبطال الندوة العالمية بمصر»
  remains. To alternate with the Hero above it, the section now uses `bg-[#FAF7F2]` (off-white vs
  the Hero's sand gradient) and on `lg` the image is on the **right (start in RTL)** while the text
  block is on the **left (end in RTL)** via `order-2 lg:order-1` / `order-1 lg:order-2`; mobile
  stays stacked text-then-image. Padding tightened to `py-10 lg:py-14` with `gap-8 lg:gap-10`, and
  heading size is `text-3xl sm:text-4xl lg:text-[38px]`. «رسالتنا» / «رؤيتنا» use small forest
  accent bars; the director block is a clean name + tinted role pill. Staggered `about-reveal`
  entrance keyframes (`about-rise`, delays 1–3) and a gentle image hover zoom are disabled under
  `prefers-reduced-motion`. RTL, palette, typography and the exact copy are intact; no red underline.
- **Homepage section styling convention:** no horizontal dividers/borders between landing sections —
  removed `border-b` from Hero, About/welcome and Facilities `<section>` roots, and the internal
  `border-t` above the director note in About. Vertical `py-*` spacing is preserved so sections flow
  cleanly; decorative card borders inside sections remain. Navbar `border-b`/mobile-menu `border-t`
  and Footer `border-t` (outer + copyright bar) are intentionally unchanged.
- **Public navlinks (cleaned):** desktop navbar, mobile menu and footer quick links now contain
  only real home-page anchors — `#about` (من نحن, in `WelcomeMessage`) and `#student-life`
  (حياة الطالب, in `Facilities`). Dead placeholder links `#gallery`, `#apply` and `#faq` were
  removed. The logo still links to `/`; the only auth links are `/signin` and `/dashboard`.
- **Footer simplified:** `(root)/shared/Footer.tsx` keeps only the brand block, `روابط سريعة` and
  `تواصل معنا`. Removed the login-notice badge under the brand description and the bottom action
  cluster (welcome text, `لوحة التحكم` CTA, `الأعلى` scroll-to-top button), plus the now-unused
  `ShieldCheck`/`ArrowUpLeft` icons, `useAuthStatus`, `AuthDashboardAction` and `scrollToTop`
  handler. **Responsive layout:** below `lg` the grid is an asymmetric
  `grid-cols-[0.85fr_1.45fr]`: the brand block spans both columns full-width on top, then
  `روابط سريعة` (narrow column, compact wrapping row) and `تواصل معنا` (wider column) sit
  **side-by-side in the same row** with `gap-x-4 gap-y-5`. `min-w-0` plus `break-words`/`break-all`,
  smaller text (`text-[11px]`) and smaller icon tiles keep the Cairo address, email and phone from
  overflowing. At `lg` the original 12-column layout (5 / 3 / 4) and larger spacing return.
  The bottom copyright bar is `flex flex-col items-center justify-center text-center` below `md`
  (both lines stacked and centered) and `md:flex-row md:items-center md:justify-between` on wider
  viewports (both lines on one row at opposite ends). RTL alignment, content and routes are unchanged.
- **Hero CTA buttons:** `(root)/Home/Hero.tsx` now has **«تسجيل الدخول»** (primary red) → `/signin`
  and **«لوحة التحكم»** (outline) → `/dashboard`; both use `useRouter().push` in this client
  component. The old «قدم الآن» / «استكشف السكن» placeholder CTAs were removed. `/dashboard` is
  guarded by `DashboardShell` (session verification + role-scoped paths), so the CTA does not
  bypass auth; role-specific pages remain under `/dashboard/<role>/...`. Button order, sizes,
  colors, flex wrapping and RTL alignment are unchanged.
- `student/ProfileForm.tsx` — four steps with `?section=<key>` deep links; the separate account
  summary block was removed — `fullNameEn`, email, room and flat render inline as `ReadOnlyField`;
  passport/expiry/iqama and **التقدير (`grade`)** are read-only for students and omitted from their
  PUT payload; التقدير shows «لم يُحدد بعد» when unset and no longer blocks academic saves; progress
  unit labels. Read-only fields now render **only label + value** — the small helper captions
  («من بيانات الحساب – للقراءة فقط» and «للقراءة فقط – يعدّله المشرف أو المدير») were removed.
  Section saves/load failures now report through `toast.success`/`toast.error` (validation uses
  `toast.warning`); the inline success/error banners were removed.
- `shared/FormFields.tsx` — added `GradeField` and `UniversityField` (both with «أخرى» custom
  inputs) and `ReadOnlyField` (accepts `emptyLabel` only; no caption under the value). RTL styling,
  dashed read-only box and role-based edit restrictions are unchanged.
- `shared/StudentEditModal.tsx` — **office-only fields only**: Passport Expiry + Iqama Expiry paired
  side-by-side, Room + Flat paired below, then Phone and Passport Number (full-width), and
  **التقدير** as a full-width `GradeField` (dropdown + «أخرى (اكتب التقدير)» custom text); read-only
  context is name/email only. No section selector or student-owned fields. PATCHes
  `{ section: "personal", fields: { passport, ..., roomNumber, flatNumber, phone } }` plus
  `{ section: "academic", fields: { grade } }`. Save/failure outcomes use `toast.success` /
  `toast.error`; the old inline error block is gone.
- `shared/StudentDetailsViewer.tsx` — read-only full student file (all four student sections),
  canonical fields inline, التقدير (with «لم يُحدد بعد» when unset) + progress units.
- `shared/StudentDirectory.tsx` — lists room/flat columns from the canonical user records.
- `supervisor/CreateStudentForm.tsx` — collects only **name, email, password and phone** (no
  room/flat). The subtitle now instructs entering the student's name **حسب الجواز (بالإنجليزية)**
  and completing the remaining details in **ملف الطالب حسب الجواز** after account creation. The
  name field is labelled **«اسم الطالب (بالإنجليزية)»** with placeholder
  «الاسم الكامل بالإنجليزية (كما في الجواز)»; RTL alignment and the required `*` are preserved.
  Submission, validation, API payload, other fields and the post-create redirect are unchanged
  (`/dashboard/supervisor/students` or `/dashboard/manager/students`). A `toast.success` now confirms
  the creation; the old `sessionStorage` hand-off and success banners on both student lists were
  removed.
- `manager/UsersView.tsx` + `shared/UsersTable.tsx` — **الدرجة column removed entirely** (and the
  old inline score editor); Delete action column shown via `actorRole`/`onRequestDelete` and gated
  by `canDeleteUser` (manager never sees Delete on manager rows).
- **Role sorting on كل المستخدمين:** `UsersView` reads `?role=all|manager|supervisor|student` via
  `useSearchParams()` and updates it with `useRouter().replace(pathname + query, { scroll: false })`,
  so it persists across reloads/back-forward. The selected role is sent to the backend as
  `GET /api/users?role=<role>`; the server applies it inside the caller's role scope (supervisors
  stay limited to students). The page wraps `UsersView` in `<Suspense>`.
- `manager/SupervisorsView.tsx` — Delete action on supervisor rows with confirmation modal.
- `shared/StudentDirectory.tsx` — `عرض الملف` is now a `Link` to `/dashboard/students/<id>`;
  Delete action retained for manager/supervisor with the same modal; used by
  `manager/StudentsView.tsx` and `supervisor/StudentsView.tsx`.
- `shared/StudentCvPage.tsx` — client CV page fetching `GET /api/student-details/:id`; header with
  name/email, `تعديل` button (office roles only), details viewer only — no tabs or embedded points UI.
- `shared/StudentEditModal.tsx` — office-only RTL modal (passport/iqama + room/flat/phone +
  التقدير dropdown/custom + identity context), PATCH submit with busy/error states, closes and
  refreshes CV on success.
- `src/app/(dashboard)/dashboard/students/[userId]/page.tsx` — **created**: dedicated CV route.
- Score components (`shared/`): `ScoreHistory.tsx` (bank-style color-coded rows),
  **`ScoreMilestoneCard.tsx`** (unified score + status + single next-stop card + diverging rail;
  replaced removed `ScoreRoadmap.tsx`), `ScoreManagementView.tsx` (office compact card list + URL
  sorting, no lower meter/history), `StudentScoreDetailView.tsx` (office points detail page with
  «تقييم» button + instant refresh; renamed from `StudentPointsDetailView.tsx`), and
  `ScoreEvaluationModal.tsx` (**created**: RTL light-theme modal with `زيادة` / `خصم` tabs,
  positive amount + reason for increases, conditional `بسيطة`/`متوسطة`/`جسيمة` severity for
  decreases, submit via `POST /api/scores`, toast feedback, Escape/close). The orphaned
  `StudentScorePanel.tsx` and `ScoreAdjustForm.tsx` were removed during the cleanup pass — the
  evaluation modal is now the single score-adjustment UI.
- On successful evaluation the detail view updates the student's score from the API response and
  silently refetches `/api/users` + `/api/scores?studentUserId=...`, so the diverging meter pointer
  and newest-to-oldest `سجل النقاط` refresh without a page reload.
- `src/app/(dashboard)/dashboard/points/[studentId]/page.tsx` — **created**: shared office points
  detail route; manager/supervisor scores pages wrap the list in `Suspense`.
- `DashboardShell.tsx` — role guard now also permits `/dashboard/points/...` for office roles.
- `src/lib/scoreSystem.ts` — `SCORE_SCALE_STATIONS` (offset + score anchor + side), continuous
  `ZONE_STOPS`/`scoreZoneColor()` (with `mixHex()`), `positiveStationColor()` /
  `negativeStationColor()` delegates, `scoreScalePosition()` interpolation, `nextPositiveStation()`
  for the single target card; `currentStatus()` distinguishes تعويض/خطأ جسيم bands.
  Replaced `MILESTONE_TRACK`.
- `student/StudentScoreView.tsx` — student page: unified card above `سجل النقاط`.
- Routes: `dashboard/manager/scores/page.tsx`, `dashboard/supervisor/scores/page.tsx`,
  `dashboard/student/scores/page.tsx`.
- `lib/dashboardNav.ts` — `نظام النقاط` added for all three roles.
- `StudentCvPage.tsx` — points tab/panel removed; details render directly for manager and supervisor.
- `student/StudentOverview.tsx` — score card links to `/dashboard/student/scores`.
- `shared/DashboardShell.tsx` — role guard updated to permit `/dashboard/students/...` for manager
  and supervisor only.
- **Conditional auth action:** `(root)/shared/AuthDashboardAction.tsx` — presentational only; it
  receives a single shared `AuthStatus` via the required `auth` prop (it no longer calls
  `useAuthStatus()` itself). While `checking` is true it renders a neutral placeholder so a
  logged-in user never flashes the sign-in action. Signed out → "تسجيل الدخول" → `/signin`;
  signed in → "لوحة التحكم" → `/dashboard`. Variants: `pill` (desktop navbar), `menu` (mobile
  menu, closes the menu on navigation), `cta` (available but currently unused after the footer
  simplification). **No landing navigation surface shows a greeting** — the navbar never did, and
  the footer no longer renders the auth action at all. RTL styling is preserved.
- `(root)/shared/Navbar.tsx` — calls `useAuthStatus()` **once** and passes that same `auth` object
  to both the desktop pill and the mobile-menu item, so the two can never show mismatched state.
  `Footer.tsx` is now presentational only (no auth hook). No duplicated auth logic and no separate
  desktop/mobile sign-in routes.
- `src/app/(dashboard)/dashboard/student/profile/page.tsx` — wraps `ProfileForm` in `Suspense`
  (required for `useSearchParams()`).
- Dashboard routes/views otherwise unchanged.

### Sidebar role -> route mapping
- **Shared:** `/dashboard` (overview) for all roles.
- **manager:** `/dashboard/manager/supervisors`, `/dashboard/manager/users`,
  `/dashboard/manager/students`.
- **supervisor:** `/dashboard/supervisor/students`, `/dashboard/supervisor/students/new`.
- **student:** `/dashboard/student/overview`, `/dashboard/student/profile`, plus four children of
  the profile route: `?section=personal|academic|skills|achievements`.
- "العودة للموقع" (`/`) is shown to every role; logout lives in the sidebar footer.

---

## 3. API

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/` | public | Health check |
| POST | `/api/auth/login` | public | **deprecated — 410**; sign in via Better Auth `/api/auth/sign-in/email` |
| GET | `/api/auth/me` | Bearer JWT | current safe user; JWT verified via Better Auth JWKS |
| POST | `/api/users/supervisors` | manager | native Better Auth sign-up + role patch |
| POST | `/api/users/students` | supervisor | native sign-up + student patch (`score` + `createdBy`); room/flat default to `null` and are set later via office edit |
| GET | `/api/users` | auth | manager → all, supervisor → students, student → self |
| PATCH | `/api/users/:id/score` | manager | edit student top-level `score`; 400 for non-student targets |
| PATCH | `/api/users/:id/promote` | **manager only** | promote a `supervisor` to `manager`; 403 for non-managers/self, 404 missing, 400 wrong role; returns safe user |
| DELETE | `/api/users/:id` | manager / supervisor (RBAC matrix) | cascading delete: user + account + session + student details |
| GET | `/api/student-details/me` | student | own 4-section bundle + completionSummary + canonical `user` fields |
| GET | `/api/student-details/:userId` | manager/supervisor (student: self only) | any student's bundle + read-only `user` fields |
| PUT | `/api/student-details/:section` | student | upsert own section |
| PATCH | `/api/student-details/:userId/details` | manager / supervisor | partial edit `{ section, fields }`; `personal`: passport fields, `academic`: `grade` (التقدير), plus canonical room/flat/phone; `null` clears, omitted keys preserved; other fields/sections → 403; returns bundle + section |
| POST | `/api/scores` | manager / supervisor | `{ studentUserId, delta, reason, violationSeverity? }`; atomic score update + transaction |
| GET | `/api/scores` | all roles | newest-first transactions; office: all (filter by student id/email), student: own only |

---

## 4. Environment variables

**Server Vercel project env (exact names):**
- `DB_URI` (required) — MongoDB connection string.
- `DB_NAME` — **must equal `WamyDorm`** on both projects.
- `INITIAL_REVIEW_SCORE` (optional, default 100).
- `CLIENT_ORIGIN` — **required**: `https://wamy-gray.vercel.app` (comma-separated if several).
  This is what CORS allows, and it also serves as the fallback JWKS/sign-up origin.
- `CLIENT_URL` (or `BETTER_AUTH_URL` / `NEXT_PUBLIC_BETTER_AUTH_URL`) — same deployed client URL;
  used to find `/api/auth/jwks` for JWT verification AND server-side Better Auth sign-up.
  Setting **only `CLIENT_ORIGIN=https://wamy-gray.vercel.app`** is sufficient for both CORS and JWKS.
- **No `AUTH_SECRET` on wamy-server** — tokens are verified with Better Auth's public JWKS keys.
- `PORT=5000` is for **local only**; Vercel serverless ignores it (`isVercel` skips `app.listen`).

**Client Vercel project env (exact names):**
- `NEXT_PUBLIC_API_URL` — **required in production**: deployed wamy-server URL, e.g.
  `https://wamy-server.vercel.app`. No localhost fallback in production; `NEXT_PUBLIC_*`
  is inlined at BUILD time, so a new value requires a **fresh Redeploy**.
- `NEXT_PUBLIC_BETTER_AUTH_URL` (optional) — deployed client URL if Better Auth needs an explicit
  base URL; otherwise same-origin `/api/auth` is used.
- `DB_URI` — MongoDB URI for the Better Auth route handler (`src/lib/auth.ts`).
- `DB_NAME` — `WamyDorm`.
- `BETTER_AUTH_SECRET` — secret used by Better Auth **on the client project only** (JWT signing keys
  are generated/stored in MongoDB by the JWT plugin).
- `BETTER_AUTH_URL` — deployed client URL; becomes JWT `iss`/`aud` and Better Auth `baseURL`
  (must match `CLIENT_URL` on wamy-server).
Never commit real values. Always **Redeploy** after any Vercel env change.

### Deployment diagnostics (added)
- Client `getApiBaseUrl()` validates `NEXT_PUBLIC_API_URL` as absolute http(s); in production a
  missing/invalid value throws a clear error naming the variable instead of silently using
  `http://localhost:5000`; network failures now report the resolved base URL.
- Server `config.js` exposes `logConfigDiagnostics()` (called at startup) printing environment,
  DB name, allowed CORS origins and client auth URL, plus explicit `console.error` warnings for
  missing `DB_URI`, empty production CORS origins, and localhost client auth URL in production.
  Logs the resolved JWKS endpoint and confirms AUTH_SECRET is unused on the server. No secrets logged.
- Server CORS accepts `CLIENT_ORIGIN`, `CLIENT_ORIGINS`, `CLIENT_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`,
  `BETTER_AUTH_URL`; dev-only localhost origins are omitted in production. Blocked origins are
  logged with the exact value to add. Preflight returns 204 with
  `Access-Control-Allow-Origin`, `Access-Control-Allow-Headers: Content-Type, Authorization, X-Access-Token`,
  and `Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS` — also on error responses.
  Verified locally with origin `https://wamy-gray.vercel.app` (204 allowed, unknown origin 403).
- Logo asset: `public/Logo.png` is the canonical Wamy filename (capital L); Navbar/Footer reference
  `/Logo.png` (the lowercase `/logo.png` 404'd on Linux/Vercel) and the navbar also uses
  `/Partner_Logo.png`. Both navbar brand images are `unoptimized` to avoid stale `_next/image`
  cache serving an old/deleted logo; stale `.next/dev/cache/images` was cleared. Missing
  welcome-section jpegs use the existing `/hero-building.jpeg`.
- `auth.ts` sets `baseURL`/`trustedOrigins` and JWT plugin `issuer`/`audience`; `auth-client.ts`
  uses only the public URL plus `jwtClient()`.
- JWT flow (verified locally): `/api/auth/jwks` → 200 with keys; Better Auth sign-in → 200 with
  cookie; `/api/auth/token` → 200 with JWT; Express `/api/auth/me` with that JWT → 200 (manager);
  bogus token → 401; missing token → 401.
- CORS fix verification: with `CLIENT_ORIGIN=https://wamy-gray.vercel.app`, OPTIONS
  `/api/auth/me` → 204 with matching ACAO and full allow-headers/methods; unknown origin → 403;
  a 401 response still carries `Access-Control-Allow-Origin`. `node --check`, `npx tsc --noEmit`,
  `npm run build` all pass.

---

## 5. Root causes found & fixes

1. **Duplicate `users` collection** — `db.js` had `usersCollection()` pointing to `"users"` and
   `ensureIndexes()` created a unique email index there, which materialized the empty collection
   on every server start. Fixed by switching all server reads/writes to Better Auth's singular
   `user` collection and removing that index; a legacy `users` collection is dropped by the seed
   script.
2. **"Invalid email or password"** — the UI called Express `/api/auth/login`, which looked up the
   manager in `users` (empty) and compared a custom `scrypt$...` hash with the password. The seeded
   manager actually lives in `user` with a Better Auth hash in `account.password`. Fixed by looking
   up `user` + `account` and verifying with Better Auth's own `verifyPassword()`; also made all
   managed account creation use Better Auth sign-up so hashes stay compatible going forward.
3. **"Failed to fetch"** — the browser never got a usable response from the API. Contributing causes:
   (a) the Express server was not running (no listener on port 5000); (b) `server/.env` contained
   the invalid `PORT=http://localhost:5000` (masked only by the numeric fallback); (c) CORS allowed
   only the exact string `http://localhost:3000`, so a client opened at `http://127.0.0.1:3000`
   (or any other host) was rejected by the browser even though the API replied 200. Fixed by
   correcting `PORT`, allowing both loopback origins plus configurable extra origins, sending the
   Private-Network preflight header, adding `npm start`, and a clearer UI network-error message.

### Dead-code audit & naming pass
- **Unused imports/locals removed (client):** redundant `React` default imports in `Navbar`, `Footer`,
  `Hero`, `Facilities`, `WelcomeMessage`; unused outer `user` destructure in `DashboardSidebar` (the
  value still reaches `SidebarContent` via props); dead `error` state + alert block in
  `StudentDirectory` (real errors come from `deletion.error`). `npx tsc --noEmit --noUnusedLocals
  --noUnusedParameters` is clean.
- **Orphan code removed (client):** `shared/StudentScorePanel.tsx` and `shared/ScoreAdjustForm.tsx`
  had no importers after the CV points tab was removed — `ScoreEvaluationModal` is now the single
  score-adjustment UI. Removed the unused `pointsToNextMilestone()` helper from `scoreSystem.ts`.
- **Dead helpers removed (server):** `validateLogin()` (login route is 410), `findUserByEmail()` and
  `findCredentialByUserId()` (old custom-login leftovers), plus the unused `export { ObjectId }`
  re-export in `utils/scoreValidation.js`. Schemas, RBAC and API contracts are unchanged.
- **Kept intentionally:** `OBSOLETE_DETAIL_FIELDS` still `$unset`s removed personal fields; obsolete
  field names elsewhere in this document are historical removal notes, not live fields.
- **Readability renames** (same folders; no App Router special filenames touched):
  | Before | After |
  |---|---|
  | `(root)/Home/welcomeMsg.tsx` / `WelcomeMsg` | `(root)/Home/WelcomeMessage.tsx` / `WelcomeMessage` |
  | `shared/WMark.tsx` / `WMark` | `shared/BrandMark.tsx` / `BrandMark` |
  | `shared/StudentPointsDetailView.tsx` | `shared/StudentScoreDetailView.tsx` |
  All importers updated: `(root)/page.tsx`, `WamyLoader`, `not-found.tsx`,
  `points/[studentId]/page.tsx`.

### Unified desktop/mobile session navigation (latest milestone)
- `useAuthStatus()` no longer treats a missing cached token as "signed out"; it always resolves
  the session through `/api/auth/me` (JWT refresh included) and exposes `checking` + `name`.
- `AppNavbar` calls the hook once and passes the same `AuthStatus` to the desktop pill and mobile
  menu; `Footer` passes its own instance to the footer CTA. `AuthDashboardAction` is now purely
  presentational and shows a neutral placeholder while checking — no Sign-In flash or sign-up
  detour for logged-in users, on either screen size.
- Authenticated nav shows only the `لوحة التحكم` link; unauthenticated nav shows `تسجيل الدخول`.
  The `مرحبًا، <name>` greeting was later removed from the landing navbar (desktop pill + mobile
  menu) and from the footer, which no longer renders any auth action; it remains only in the
  authenticated dashboard/sidebar. Dead nav
  anchors (`#gallery`, `#apply`, `#faq`) were removed. Roles, routes and RTL styling are unchanged.

### Layout/styling break — root cause & fix
- `git status` showed only `AGENTS.md` and `Navbar.tsx` modified; `app/layout.tsx` and
  `app/globals.css` were clean (identical to HEAD), so no source CSS/Tailwind change caused the break.
- The unstyled page came from **deleted dev build artifacts**: `.next/dev/static/chunks` (and
  `.next/dev/server/chunks`) had been removed while the `next dev` server was still running. Its HTML
  still referenced `/_next/static/chunks/[root-of-the-server]__*.css`, but that file now returned
  **404**, so the page rendered with no styling. Touching the stylesheet/HMR did not restore it —
  the dev server had to be restarted.
- Fix: stopped the `npm run dev` process tree, cleared `.next` fully, ran a clean `npm run build`
  (which regenerates `.next/types`), restarted `npm run dev`, and verified the page **and** its CSS
  chunk both return HTTP 200. Layout, RTL, spacing and responsiveness are restored without editing
  any stylesheet or layout source. Note: a bare `npx tsc --noEmit` right after deleting `.next`
  reports `LayoutProps` missing — that Next-generated global type returns once `next build` runs.
- Navbar brand change was kept intact: `/Logo.png` | `/Partner_Logo.png` with the `|` divider,
  `unoptimized` images, same alignment/responsiveness.

## 6. Verification performed
- About RTL alternation milestone: `npx tsc --noEmit` + `npm run build` pass; image right / text left
  on `lg`, compact off-white band, copy and animations unchanged.
- About refactor milestone: `npx tsc --noEmit` + `npm run build` pass; single framed image, compact
  spacing, staggered entrance + hover zoom with reduced-motion fallback, copy unchanged.
- Brand marks milestone: `npx tsc --noEmit` + `npm run build` pass; Footer shows Wamy | divider |
  partner logo, navbar logos scaled down for mobile fit.
- About copy milestone: `npx tsc --noEmit` + `npm run build` pass; vision/mission/role strings updated
  verbatim with layout, gallery and RTL untouched.
- Objectives redesign milestone: `npx tsc --noEmit` + `npm run build` pass; distinct editorial
  pillar layout with warm-paper background, `01`–`04` indices and start-side green accent bars.
- Objectives section milestone: `npx tsc --noEmit` + `npm run build` pass; four RTL cards added
  above the footer with existing palette/card styling, no heading underline.
- Wamy logo scale-up: `npx tsc --noEmit` + `npm run build` pass; `/Logo.png` now `h-9 sm:h-12`,
  partner logo/divider/layout unchanged.
- Navbar/home visual fix: `npx tsc --noEmit` + `npm run build` pass; partner logo path corrected to
  `/Partner_Logo.png` with balanced sizing, red underlines removed from the three landing headings.
- Password toggle milestone: `npx tsc --noEmit` + `npm run build` pass; RTL show/hide toggle added
  to the sign-in password field without changing validation, auth flow or input styling.
- Layout restore milestone: clean `npm run build` + `npx tsc --noEmit` pass; dev server page/CSS 200.
- Logo cache fix milestone: `npx tsc --noEmit` + `npm run build` pass; Navbar serves `/Logo.png` and
  `/Partner_Logo.png` directly (`unoptimized`), stale `.next` image cache cleared.
- Navbar partner-logo milestone: `npx tsc --noEmit` + `npm run build` pass; `/Logo.png | /Partner_Logo.png`
  brand group with divider, responsive object-contain sizing, nav/auth controls unchanged.
- Points triangle milestone: `npx tsc --noEmit` + `npm run build` pass; ScoreHistory uses solid green
  up / red down SVG triangles, row layout unchanged.
- Sonner milestone: `npx tsc --noEmit` + `npm run build` pass (also with `--noUnusedLocals
  --noUnusedParameters`); root Toaster wired, all action outcomes toasted, legacy inline feedback
  removed, redirects untouched.
- Add Student guidance milestone: `npx tsc --noEmit` + `npm run build` pass; passport-based subtitle
  and English-name label/placeholder only — payload and redirect unchanged.
- Read-only caption cleanup: `npx tsc --noEmit` + `npm run build` pass; captions removed, values unchanged.
- التقدير milestone: `node --check` on modified server files + `npx tsc --noEmit` +
  `npm run build` pass; office-only write path, student read-only rendering, custom «أخرى» reload.
- Footer copyright milestone: `npx tsc --noEmit` + `npm run build` pass; stacked/centered `< md`,
  single-row `justify-between` at `md+`.
- Footer two-column milestone: `npx tsc --noEmit` + `npm run build` pass; full-width brand,
  side-by-side quick links + contact below it, centered copyright, desktop grid unchanged.
- Footer responsive milestone: `npx tsc --noEmit` + `npm run build` pass; compact `< md` spacing,
  centered copyright bar, desktop grid unchanged.
- Footer cleanup milestone: `npx tsc --noEmit` + `npm run build` pass; no unused imports/locals.
- Hero CTA milestone: `npx tsc --noEmit` + `npm run build` pass; Sign In → `/signin` and Dashboard
  → `/dashboard` (guarded), no route/folder changes.
- `node --check` all server files; `npx tsc --noEmit`; `npm run build` — all pass.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` — clean (no unused imports/locals).
- `node seed-manager.mjs` — legacy `users` dropped; manager present in `user` with credential
  verified. DB collections after server start: `account, session, student_*, user, verification`
  (no `users`).
- Live HTTP: `GET /` healthy; `POST /api/auth/login` with `manager@wamy.org` / `Manager@1234`
  returned a token and `{ role: "manager", status: "active" }`; wrong password → 401;
  `GET /api/auth/me` and `GET /api/users` with the token succeeded.
- Native sign-up path: manager created a test supervisor via `POST /api/users/supervisors`; that
  account logged in successfully; test records were then removed.
- CORS check after fix: login from origins `http://localhost:3000` and `http://127.0.0.1:3000`
  both returned 200 with a matching `Access-Control-Allow-Origin`; an unknown LAN origin was 403.
  `npx tsc --noEmit` and `npm run build` still pass.
- Sidebar milestone: `npx tsc --noEmit` and `npm run build` pass; all 11 routes still generated
  (no new routes — the four student sections are deep links into `/dashboard/student/profile`).
- Previous milestone: server syntax check + clean restart pass; login returns a manager with NO score
  field; `PATCH /api/users/<manager-id>/score` → 400 "Score applies only to student accounts.";
  `GET /api/users` works; `npx tsc --noEmit` and `npm run build` pass.
- Delete milestone: `node --check` all server files; `npx tsc --noEmit`; `npm run build` pass.
  Live RBAC verification (all matched expectations): manager→self 403, manager→missing 404,
  manager→supervisor 200, manager→student 200, supervisor→self 403, supervisor→manager 403,
  supervisor→supervisor 403, supervisor→student 200, student→manager 403. Cascade verified:
  deleted student's `student_personal_info` and `account` counts both 0. Test accounts removed.
- Points list/detail milestone: `npx tsc --noEmit` + `npm run build` pass; route list includes
  `ƒ /dashboard/points/[studentId]`; «تقييم» modal added with instant score/history refresh.
- CV/PATCH milestone: `node --check` all server files; server restart healthy; `npx tsc --noEmit`;
  `npm run build` pass (route list now includes `ƒ /dashboard/students/[userId]`). Live PATCH test:
  manager partial edit → 200 with changed field `بعد التعديل`, cleared field `null`, bundle returned;
  protected `email` field → 400; unknown field → 400; original values restored afterwards.
- Score milestone: `node --check` all server files; server restart healthy; `npx tsc --noEmit`;
  `npm run build` pass (16 routes incl. manager/supervisor/student scores). Live API test: decrease
  without severity → 400; invalid severity → 400; increase with severity sent → 201 and stored
  severity `null`; decrease with `moderate` → 201 and stored correctly; score chain 100→110→107;
  manager list → newest-first (`-3` first); score restored to 100 and test rows removed.
- Deployment milestone: `node --check` all server files; `logConfigDiagnostics()` prints resolved
  origins/client URL without secrets; `npx tsc --noEmit` + `npm run build` pass with 16 routes.

## 7. Next steps
- **Vercel:** on `wamy-server` set `CLIENT_ORIGIN=https://wamy-gray.vercel.app` (and optionally
  `CLIENT_URL` to the same value), then **Redeploy the server**. On `wamy-client`, confirm
  `NEXT_PUBLIC_API_URL=https://wamy-server.vercel.app`, `BETTER_AUTH_URL=https://wamy-gray.vercel.app`,
  `DB_URI`, `DB_NAME`, `BETTER_AUTH_SECRET`, then **Redeploy the client** (NEXT_PUBLIC_* is baked
  at build time). Check logs for `[config]` / `[cors]` / `[auth]` diagnostics.
- Run locally with `npm run dev` in `wamy-client` and `npm start` in `wamy-server`.
- Keep `DB_NAME` identical in both `.env` files; never reintroduce a plural `users` helper.
- If opening the client from a LAN IP / other hostname, add that exact origin to `CLIENT_ORIGIN`
  on the server and set `NEXT_PUBLIC_API_URL` to the reachable API host.
- Keep `CLIENT_URL` on wamy-server and `BETTER_AUTH_URL` on wamy-client set to the SAME client URL
  so JWT `iss`/`aud` and the JWKS URL match. Never add an `AUTH_SECRET` to wamy-server.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
