# Droz Learning — Architecture & Setup Guide

**Brand:** Droz Learning — Study Without Limits  
**Developer:** Droz_Developer (`drozenplatin@gmail.com`)

---

## 1. Technology Stack & Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons.
- **Backend API & Server:** Node.js + Express (`server.ts`, running Vite middleware in dev and serving `dist/` in production on port `3000`).
- **Database:** PostgreSQL (Cloud SQL) via Drizzle ORM (`src/db/schema.ts`, `src/db/index.ts`).
- **Authentication & RBAC:**
  - Google Sign-In via Firebase Authentication + Firebase Admin SDK token verification on backend routes.
  - Email/Password authentication (`scrypt` salted password hashing + HMAC-SHA256 Bearer tokens held in memory).
  - Server-side role enforcement (`super_admin`, `admin`, `content_manager`, `lecturer`, `student`). Owner email `drozenplatin@gmail.com` automatically receives `super_admin`.
- **AI Learning Assistant:** Server-side `@google/genai` Interactions API (`ai.interactions.create` with `gemini-4-hydrogen`), reading chunked full documents from PostgreSQL and returning source-cited answers. Never exposed to client bundles.
- **Large File Storage:** `multer` multipart upload (`50 MB` limit) storing full original `PDF`, `DOCX`, `PPTX`, and `TXT` files inside `uploads/` without truncation, served with server-side entitlement checks via `/api/notes/:id/file`.

---

## 2. Database Schema & Migrations

All 20 relational tables live in `src/db/schema.ts`:
- `users`, `education_levels`, `institutions`, `programmes`, `courses`, `topics`
- `notes_resources`, `enrollments`, `lesson_progress`, `assessments`, `assessment_submissions`
- `lecture_discussions`, `course_announcements`, `academy_packages`, `live_classes`
- `payments`, `entitlements`, `refund_requests`, `certificates`, `notifications`, `platform_settings`

To update schema changes in Cloud SQL:
1. Edit `src/db/schema.ts`.
2. Run Drizzle push (`npx drizzle-kit push --config=src/db/drizzle.config.ts --force`).

---

## 3. Environment Variables (`.env.example`)

- `GEMINI_API_KEY`: Server-side key for `/api/ai/assistant` (`@google/genai`). Configure through the deployment provider's environment-variable settings.
- `APP_URL`: Public application URL for SEO `sitemap.xml` and metadata.
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`: Cloud SQL PostgreSQL connection credentials injected automatically at runtime.
- `PAYMENT_WEBHOOK_SECRET` *(optional)*: Required only when activating automated mobile-money/card webhooks (`/api/payments/webhook/:provider`). Until configured, webhook routes respond safely with `501 Not Yet Activated` and Computer Training uses CRDB Bank manual verification (`0152955268300` — `Ivan John Mwalongo`).

---

## 4. Running Locally & Deploying

```bash
npm install
npm run test     # Runs pricing, CRDB workflow, refund policy, and course progress unit tests
npm run lint     # TypeScript strict validation (tsc --noEmit)
npm run build    # Production Vite frontend build
npm run start    # Starts production server on port 3000
```

---

## 5. External Credentials Still Required for Optional Automated Integrations

1. **Automated Mobile Money / Card Payment Gateway (M-Pesa / Tigo Pesa / Airtel Money / Card):** Provide merchant API keys and `PAYMENT_WEBHOOK_SECRET` to activate `/api/payments/webhook/:provider`.
2. **Production Transactional Email (SMTP / SendGrid / Resend):** Configure mail provider credentials to dispatch password reset codes and email verification links directly to student inboxes instead of preview mode.
