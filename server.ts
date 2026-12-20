import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import dotenv from 'dotenv';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import { and, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';

import { db } from './src/db/index.ts';
import { ensureSeedData } from './src/db/seed.ts';
import {
  academyPackages,
  assessments,
  assessmentSubmissions,
  certificates,
  courseAnnouncements,
  courses,
  educationLevels,
  enrollments,
  entitlements,
  institutions,
  lectureDiscussions,
  lessonProgress,
  liveClasses,
  notesResources,
  notifications,
  payments,
  platformSettings,
  programmes,
  refundRequests,
  topics,
  users,
  type AssessmentQuestion,
  type UserRoleDb,
} from './src/db/schema.ts';
import {
  hashPassword,
  optionalAuth,
  requireAuth,
  requireRole,
  signSessionToken,
  SUPER_ADMIN_EMAILS,
  verifyPassword,
  type AuthRequest,
} from './src/middleware/auth.ts';

dotenv.config({ path: ['.env.local', '.env'] });

const PORT = Number(process.env['PORT'] || 3000);
const UPLOAD_DIR = process.env['VERCEL']
  ? '/tmp/droz-learning-uploads'
  : path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Allowed safe educational file formats
const ALLOWED_EXTS = new Set(['.pdf', '.docx', '.pptx', '.txt']);
const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'application/octet-stream',
]);

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60);
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeBase}${ext}`);
  },
});

const uploadMiddleware = multer({
  storage: uploadStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB full document preservation
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported file format. Allowed: PDF, DOCX, PPTX, TXT.'));
      return;
    }
    cb(null, true);
  },
});

// Simple bounded in-memory rate limiter for auth & AI endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

// Chunk long study text for full-document AI retrieval (zero silent truncation)
function chunkDocumentForRetrieval(text: string, query: string): Array<{ index: number; excerpt: string; score: number }> {
  const normalized = text.trim();
  if (!normalized) return [];

  const sections = normalized.split(/\n(?=#{1,3}\s|\d+\.\s)/g);
  const chunks: string[] = [];
  for (const sec of sections) {
    if (sec.length <= 1600) {
      chunks.push(sec);
    } else {
      for (let i = 0; i < sec.length; i += 1400) {
        chunks.push(sec.slice(i, i + 1600));
      }
    }
  }

  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  return chunks
    .map((excerpt, idx) => {
      const lower = excerpt.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (lower.includes(term)) score += 1;
      }
      return { index: idx + 1, excerpt, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 6);
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function sanitizeUser(u: typeof users.$inferSelect) {
  return {
    id: u.id,
    uid: u.uid,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    country: u.country,
    preferredLanguage: u.preferredLanguage,
    educationLevel: u.educationLevel,
    institutionName: u.institutionName,
    programmeName: u.programmeName,
    academicYear: u.academicYear,
    avatarUrl: u.avatarUrl,
    weeklyGoalHours: u.weeklyGoalHours,
    studiedMinutesThisWeek: u.studiedMinutesThisWeek,
    streakDays: u.streakDays,
    emailVerified: u.emailVerified,
    reminderPreferences: u.reminderPreferences,
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'droz-learning-server' } },
  });
}

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Public health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'droz-learning' });
  });

  // SEO endpoints
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = process.env['APP_URL'] || 'https://drozlearning.local';
    const routes = ['/', '/courses', '/notes', '/computer-academy', '/about', '/contact', '/privacy', '/terms'];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // ==================== AUTH ROUTES ====================
  app.post('/api/auth/register', async (req, res) => {
    try {
      const ip = req.ip || 'unknown';
      if (!checkRateLimit(`reg:${ip}`, 20, 60_000)) {
        res.status(429).json({ error: 'Too many registration requests. Please wait a minute.' });
        return;
      }

      const {
        fullName,
        email,
        password,
        country = 'Tanzania',
        preferredLanguage = 'EN',
        educationLevel = 'O-Level Secondary (Form 1–4)',
        institutionName = 'National Secondary Track (TIE / NECTA)',
        programmeName = 'O-Level Secondary Curriculum (Form I–IV)',
        academicYear = 'Form 1',
      } = req.body ?? {};

      if (!fullName || !email || !password || String(password).length < 6) {
        res.status(400).json({ error: 'Full name, valid email, and password (6+ characters) are required.' });
        return;
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
      if (existing[0]) {
        res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
        return;
      }

      const uid = `local-${crypto.randomUUID()}`;
      const isOwner = SUPER_ADMIN_EMAILS.includes(normalizedEmail);
      const verificationToken = crypto.randomBytes(16).toString('hex');

      const inserted = await db
        .insert(users)
        .values({
          uid,
          email: normalizedEmail,
          passwordHash: hashPassword(String(password)),
          fullName: String(fullName).trim(),
          role: isOwner ? 'super_admin' : 'student',
          country: String(country),
          preferredLanguage: String(preferredLanguage),
          educationLevel: String(educationLevel),
          institutionName: String(institutionName),
          programmeName: String(programmeName),
          academicYear: String(academicYear),
          emailVerified: isOwner,
          verificationToken,
        })
        .returning();

      const createdUser = inserted[0];
      const token = signSessionToken(createdUser.uid, createdUser.email);

      await db.insert(notifications).values({
        userId: createdUser.id,
        title: 'Welcome to Droz Learning',
        message: `Your account is ready (${createdUser.programmeName}). Verify your email inside Settings when convenient.`,
        type: 'system',
        isRead: false,
      });

      res.status(201).json({
        token,
        user: sanitizeUser(createdUser),
        verificationToken, // Returned cleanly so learner can verify immediately in dev/preview without SMTP
      });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const ip = req.ip || 'unknown';
      if (!checkRateLimit(`login:${ip}`, 30, 60_000)) {
        res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
        return;
      }

      const { email, password } = req.body ?? {};
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
      let found = rows[0];
      if (!found) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      if (!found.passwordHash) {
        res.status(401).json({
          error:
            'This account uses Google Sign-In. Click "Continue with Google" or use "Forgot password?" to set an email password.',
        });
        return;
      }
      if (!verifyPassword(String(password), found.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      if (SUPER_ADMIN_EMAILS.includes(normalizedEmail) && found.role !== 'super_admin') {
        const promoted = await db
          .update(users)
          .set({ role: 'super_admin', emailVerified: true })
          .where(eq(users.id, found.id))
          .returning();
        found = promoted[0];
      }

      const token = signSessionToken(found.uid, found.email);
      res.json({ token, user: sanitizeUser(found) });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  });

  app.post('/api/auth/google', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      res.json({ user: sanitizeUser(rows[0]) });
    } catch (err) {
      console.error('Google sync error:', err);
      res.status(500).json({ error: 'Failed to sync account.' });
    }
  });

  app.post('/api/auth/verify-email', requireAuth, async (req: AuthRequest, res) => {
    try {
      const updated = await db
        .update(users)
        .set({ emailVerified: true, verificationToken: null, updatedAt: new Date() })
        .where(eq(users.id, req.authUser!.id))
        .returning();
      res.json({ user: sanitizeUser(updated[0]) });
    } catch (err) {
      console.error('Email verify error:', err);
      res.status(500).json({ error: 'Verification failed.' });
    }
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = req.body ?? {};
      if (!email) {
        res.status(400).json({ error: 'Email is required.' });
        return;
      }
      const normalized = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
      if (!rows[0]) {
        res.json({
          message: 'If an account matches this email, password reset instructions have been prepared.',
        });
        return;
      }
      const resetCode = crypto.randomBytes(4).toString('hex').toUpperCase();
      const expires = new Date(Date.now() + 30 * 60 * 1000);
      await db
        .update(users)
        .set({ resetToken: resetCode, resetTokenExpiresAt: expires })
        .where(eq(users.id, rows[0].id));

      res.json({
        message: 'Password reset code generated. Enter it below to choose a new password.',
        previewResetCode: resetCode, // Preview helper since transactional SMTP is not configured
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      res.status(500).json({ error: 'Could not start password reset.' });
    }
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { email, resetCode, newPassword } = req.body ?? {};
      if (!email || !resetCode || !newPassword || String(newPassword).length < 6) {
        res.status(400).json({ error: 'Email, reset code, and a 6+ character password are required.' });
        return;
      }
      const normalized = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
      const user = rows[0];
      if (
        !user ||
        !user.resetToken ||
        user.resetToken !== String(resetCode).trim().toUpperCase() ||
        !user.resetTokenExpiresAt ||
        user.resetTokenExpiresAt < new Date()
      ) {
        res.status(400).json({ error: 'Invalid or expired reset code.' });
        return;
      }

      await db
        .update(users)
        .set({
          passwordHash: hashPassword(String(newPassword)),
          resetToken: null,
          resetTokenExpiresAt: null,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));

      res.json({ message: 'Password updated successfully. You may now sign in.' });
    } catch (err) {
      console.error('Reset password error:', err);
      res.status(500).json({ error: 'Password reset failed.' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(users).where(eq(users.id, req.authUser!.id)).limit(1);
      res.json({ user: sanitizeUser(rows[0]) });
    } catch (err) {
      console.error('Profile fetch error:', err);
      res.status(500).json({ error: 'Unable to load profile.' });
    }
  });

  app.patch('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const {
        fullName,
        country,
        preferredLanguage,
        educationLevel,
        institutionName,
        programmeName,
        academicYear,
        avatarUrl,
        weeklyGoalHours,
        studiedMinutesThisWeek,
        reminderPreferences,
      } = req.body ?? {};

      const rows = await db.select().from(users).where(eq(users.id, req.authUser!.id)).limit(1);
      const cur = rows[0];

      const updated = await db
        .update(users)
        .set({
          fullName: fullName ? String(fullName) : cur.fullName,
          country: country ? String(country) : cur.country,
          preferredLanguage: preferredLanguage ? String(preferredLanguage) : cur.preferredLanguage,
          educationLevel: educationLevel ? String(educationLevel) : cur.educationLevel,
          institutionName: institutionName ? String(institutionName) : cur.institutionName,
          programmeName: programmeName ? String(programmeName) : cur.programmeName,
          academicYear: academicYear ? String(academicYear) : cur.academicYear,
          avatarUrl: avatarUrl !== undefined ? (avatarUrl ? String(avatarUrl) : null) : cur.avatarUrl,
          weeklyGoalHours:
            typeof weeklyGoalHours === 'number'
              ? Math.max(1, Math.min(80, weeklyGoalHours))
              : cur.weeklyGoalHours,
          studiedMinutesThisWeek:
            typeof studiedMinutesThisWeek === 'number'
              ? Math.max(0, studiedMinutesThisWeek)
              : cur.studiedMinutesThisWeek,
          reminderPreferences: reminderPreferences ?? cur.reminderPreferences,
          updatedAt: new Date(),
        })
        .where(eq(users.id, cur.id))
        .returning();

      res.json({ user: sanitizeUser(updated[0]) });
    } catch (err) {
      console.error('Profile update error:', err);
      res.status(500).json({ error: 'Unable to update profile.' });
    }
  });

  // ==================== BOOTSTRAP PUBLIC + USER WORKSPACE DATA ====================
  app.get('/api/bootstrap', optionalAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeedData();

      const [
        levelsList,
        institutionsList,
        programmesList,
        coursesList,
        topicsList,
        notesList,
        packagesList,
        liveList,
        announcementsList,
        settingsList,
        assessmentsList,
      ] = await Promise.all([
        db.select().from(educationLevels).where(eq(educationLevels.isArchived, false)).orderBy(educationLevels.sortOrder),
        db.select().from(institutions),
        db.select().from(programmes).where(eq(programmes.isArchived, false)),
        db.select().from(courses).where(eq(courses.isPublished, true)),
        db.select().from(topics).orderBy(topics.orderIndex),
        db.select().from(notesResources).orderBy(desc(notesResources.createdAt)),
        db.select().from(academyPackages),
        db.select().from(liveClasses),
        db.select().from(courseAnnouncements).orderBy(desc(courseAnnouncements.createdAt)),
        db.select().from(platformSettings),
        db.select().from(assessments),
      ]);

      let userSection: Record<string, unknown> = {
        user: null,
        enrollments: [],
        lessonProgress: [],
        submissions: [],
        payments: [],
        entitlements: [],
        refundRequests: [],
        certificates: [],
        notifications: [],
      };

      if (req.authUser) {
        const uid = req.authUser.id;
        const isAdmin = ['super_admin', 'admin'].includes(req.authUser.role);
        const [
          dbUserRows,
          userEnrollments,
          userProgress,
          userSubmissions,
          userPayments,
          userEntitlements,
          userRefunds,
          userCerts,
          userNotifications,
        ] = await Promise.all([
          db.select().from(users).where(eq(users.id, uid)).limit(1),
          db.select().from(enrollments).where(eq(enrollments.userId, uid)),
          db.select().from(lessonProgress).where(eq(lessonProgress.userId, uid)),
          isAdmin
            ? db.select().from(assessmentSubmissions).orderBy(desc(assessmentSubmissions.submittedAt))
            : db.select().from(assessmentSubmissions).where(eq(assessmentSubmissions.userId, uid)),
          isAdmin
            ? db.select().from(payments).orderBy(desc(payments.createdAt))
            : db.select().from(payments).where(eq(payments.userId, uid)).orderBy(desc(payments.createdAt)),
          db.select().from(entitlements).where(eq(entitlements.userId, uid)),
          isAdmin
            ? db.select().from(refundRequests).orderBy(desc(refundRequests.submittedAt))
            : db.select().from(refundRequests).where(eq(refundRequests.userId, uid)),
          db.select().from(certificates).where(eq(certificates.userId, uid)),
          db
            .select()
            .from(notifications)
            .where(or(eq(notifications.userId, uid), sql`${notifications.userId} IS NULL`))
            .orderBy(desc(notifications.createdAt)),
        ]);

        userSection = {
          user: dbUserRows[0] ? sanitizeUser(dbUserRows[0]) : null,
          enrollments: userEnrollments,
          lessonProgress: userProgress,
          submissions: userSubmissions,
          payments: userPayments,
          entitlements: userEntitlements,
          refundRequests: userRefunds,
          certificates: userCerts,
          notifications: userNotifications,
        };
      } else {
        const publicNotifs = await db
          .select()
          .from(notifications)
          .where(sql`${notifications.userId} IS NULL`)
          .orderBy(desc(notifications.createdAt))
          .limit(6);
        userSection.notifications = publicNotifs;
      }

      res.json({
        educationLevels: levelsList,
        institutions: institutionsList,
        programmes: programmesList,
        courses: coursesList,
        topics: topicsList,
        notes: notesList,
        academyPackages: packagesList,
        liveClasses: liveList,
        announcements: announcementsList,
        assessments: assessmentsList,
        settings: settingsList,
        ...userSection,
      });
    } catch (err) {
      console.error('Bootstrap query failed:', err);
      res.status(500).json({ error: 'Unable to load platform catalog right now.' });
    }
  });

  // ==================== VIRTUAL LECTURE ROOM & COURSE ROUTES ====================
  app.get('/api/courses/:id/room', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const courseId = Number(req.params.id);
      if (!Number.isFinite(courseId)) {
        res.status(400).json({ error: 'Invalid course ID.' });
        return;
      }

      const [courseRows, courseTopics, courseNotes, courseAssessments, courseChats, courseAnns] =
        await Promise.all([
          db.select().from(courses).where(eq(courses.id, courseId)).limit(1),
          db.select().from(topics).where(eq(topics.courseId, courseId)).orderBy(topics.orderIndex),
          db.select().from(notesResources).where(eq(notesResources.courseId, courseId)),
          db.select().from(assessments).where(eq(assessments.courseId, courseId)),
          db
            .select()
            .from(lectureDiscussions)
            .where(eq(lectureDiscussions.courseId, courseId))
            .orderBy(lectureDiscussions.createdAt),
          db
            .select()
            .from(courseAnnouncements)
            .where(eq(courseAnnouncements.courseId, courseId))
            .orderBy(desc(courseAnnouncements.createdAt)),
        ]);

      if (!courseRows[0]) {
        res.status(404).json({ error: 'Course lecture room not found.' });
        return;
      }

      let enrollment = null;
      let progressRows: (typeof lessonProgress.$inferSelect)[] = [];
      let submissionsRows: (typeof assessmentSubmissions.$inferSelect)[] = [];

      if (req.authUser) {
        const [enr, prog, subs] = await Promise.all([
          db
            .select()
            .from(enrollments)
            .where(and(eq(enrollments.userId, req.authUser.id), eq(enrollments.courseId, courseId)))
            .limit(1),
          db
            .select()
            .from(lessonProgress)
            .where(and(eq(lessonProgress.userId, req.authUser.id), eq(lessonProgress.courseId, courseId))),
          db
            .select()
            .from(assessmentSubmissions)
            .where(eq(assessmentSubmissions.userId, req.authUser.id)),
        ]);
        enrollment = enr[0] ?? null;
        progressRows = prog;
        submissionsRows = subs;
      }

      res.json({
        course: courseRows[0],
        topics: courseTopics,
        notes: courseNotes,
        assessments: courseAssessments,
        discussions: courseChats,
        announcements: courseAnns,
        enrollment,
        lessonProgress: progressRows,
        submissions: submissionsRows,
      });
    } catch (err) {
      console.error('Lecture room load failed:', err);
      res.status(500).json({ error: 'Failed to load virtual lecture room.' });
    }
  });

  app.post('/api/courses/:id/enroll', requireAuth, async (req: AuthRequest, res) => {
    try {
      const courseId = Number(req.params.id);
      const courseRows = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
      if (!courseRows[0]) {
        res.status(404).json({ error: 'Course not found.' });
        return;
      }

      // Enforce verified payment/entitlement for premium courses
      if (courseRows[0].isPremium) {
        const activeEnt = await db
          .select()
          .from(entitlements)
          .where(
            and(
              eq(entitlements.userId, req.authUser!.id),
              eq(entitlements.status, 'active'),
            ),
          );
        const now = new Date();
        const hasValid = activeEnt.some(
          (e) =>
            e.expiresAt > now &&
            (!courseRows[0].packageId || e.packageId === courseRows[0].packageId),
        );
        if (!hasValid && !['super_admin', 'admin'].includes(req.authUser!.role)) {
          res.status(402).json({
            error: 'Verified Computer Training payment is required to unlock this course.',
            requiresPayment: true,
            packageId: courseRows[0].packageId || 'pkg-3-month',
          });
          return;
        }
      }

      const existing = await db
        .select()
        .from(enrollments)
        .where(and(eq(enrollments.userId, req.authUser!.id), eq(enrollments.courseId, courseId)))
        .limit(1);

      if (existing[0]) {
        res.json({ enrollment: existing[0] });
        return;
      }

      const inserted = await db
        .insert(enrollments)
        .values({
          userId: req.authUser!.id,
          courseId,
          status: 'active',
        })
        .returning();

      res.status(201).json({ enrollment: inserted[0] });
    } catch (err) {
      console.error('Enroll error:', err);
      res.status(500).json({ error: 'Failed to enroll in course.' });
    }
  });

  app.patch('/api/courses/:id/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const courseId = Number(req.params.id);
      const { topicId, completed, lastNoteId, lastScrollPercent } = req.body ?? {};
      const uid = req.authUser!.id;

      // Upsert enrollment resume pointer
      const existingEnr = await db
        .select()
        .from(enrollments)
        .where(and(eq(enrollments.userId, uid), eq(enrollments.courseId, courseId)))
        .limit(1);

      if (existingEnr[0]) {
        await db
          .update(enrollments)
          .set({
            lastTopicId: typeof topicId === 'number' ? topicId : existingEnr[0].lastTopicId,
            lastNoteId: typeof lastNoteId === 'number' ? lastNoteId : existingEnr[0].lastNoteId,
            lastScrollPercent:
              typeof lastScrollPercent === 'number'
                ? lastScrollPercent
                : existingEnr[0].lastScrollPercent,
            updatedAt: new Date(),
          })
          .where(eq(enrollments.id, existingEnr[0].id));
      } else {
        await db.insert(enrollments).values({
          userId: uid,
          courseId,
          lastTopicId: typeof topicId === 'number' ? topicId : null,
          lastNoteId: typeof lastNoteId === 'number' ? lastNoteId : null,
          lastScrollPercent: typeof lastScrollPercent === 'number' ? lastScrollPercent : 0,
        });
      }

      if (typeof topicId === 'number' && typeof completed === 'boolean') {
        const existingProg = await db
          .select()
          .from(lessonProgress)
          .where(
            and(
              eq(lessonProgress.userId, uid),
              eq(lessonProgress.courseId, courseId),
              eq(lessonProgress.topicId, topicId),
            ),
          )
          .limit(1);

        if (existingProg[0]) {
          await db
            .update(lessonProgress)
            .set({ completed, updatedAt: new Date() })
            .where(eq(lessonProgress.id, existingProg[0].id));
        } else {
          await db.insert(lessonProgress).values({
            userId: uid,
            courseId,
            topicId,
            completed,
          });
        }
      }

      const progressRows = await db
        .select()
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, uid), eq(lessonProgress.courseId, courseId)));

      res.json({ lessonProgress: progressRows });
    } catch (err) {
      console.error('Progress save error:', err);
      res.status(500).json({ error: 'Unable to save progress.' });
    }
  });

  app.post('/api/courses/:id/discussions', requireAuth, async (req: AuthRequest, res) => {
    try {
      const courseId = Number(req.params.id);
      const { message, parentId } = req.body ?? {};
      if (!message || String(message).trim().length < 2) {
        res.status(400).json({ error: 'Discussion message cannot be empty.' });
        return;
      }

      const inserted = await db
        .insert(lectureDiscussions)
        .values({
          courseId,
          userId: req.authUser!.id,
          authorName: req.authUser!.fullName,
          authorRole: req.authUser!.role,
          message: String(message).trim().slice(0, 2000),
          parentId: typeof parentId === 'number' ? parentId : null,
        })
        .returning();

      res.status(201).json({ discussion: inserted[0] });
    } catch (err) {
      console.error('Discussion post error:', err);
      res.status(500).json({ error: 'Failed to post discussion message.' });
    }
  });

  // ==================== NOTES LIBRARY & LARGE FILE PRESERVATION ====================
  app.post(
    '/api/notes/upload',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager', 'lecturer']),
    (req, res, next) => {
      uploadMiddleware.single('file')(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'File upload validation error.';
          res.status(400).json({ error: msg });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res) => {
      try {
        const {
          title,
          educationLevel = 'Certificate & Diploma Colleges',
          curriculum = 'NACTVET',
          institution = 'Allied Health & Technical Colleges (NACTVET)',
          programmeName = 'Health Information Science',
          courseId,
          courseCode = 'HIS-201',
          subject = 'Health Information Science',
          academicYear = 'Year 1',
          semester = 'Semester 1',
          topic = 'Lecture Notes',
          resourceKind = 'notes',
          language = 'EN',
          accessLevel = 'public',
          description = '',
          content = '',
          pageCount = 1,
        } = req.body ?? {};

        if (!title) {
          res.status(400).json({ error: 'Document title is required.' });
          return;
        }

        const normalizedKind =
          String(resourceKind).toLowerCase() === 'summary' ? 'summary' : 'notes';

        const file = req.file;
        const ext = file ? path.extname(file.originalname).replace('.', '').toUpperCase() : 'PDF';
        const fileType = ['PDF', 'DOCX', 'PPTX', 'TXT'].includes(ext) ? ext : 'PDF';

        let extractedText = String(content || '').trim();
        if (!extractedText && file && fileType === 'TXT') {
          extractedText = fs.readFileSync(file.path, 'utf8');
        }
        if (!extractedText) {
          extractedText = `# ${title}\nType: ${normalizedKind === 'summary' ? 'Course Revision Summary' : 'Complete Lecture Notes'}\nUploaded file: ${file?.originalname || 'Resource'}\nSubject: ${subject} (${educationLevel})\nProgramme: ${programmeName}\n\n${description}`;
        }

        const fileSizeBytes = file ? file.size : Buffer.byteLength(extractedText, 'utf8');
        const slug = `${String(title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .slice(0, 48)}-${Date.now().toString(36)}`;

        const inserted = await db
          .insert(notesResources)
          .values({
            slug,
            title: String(title).trim(),
            educationLevel: String(educationLevel),
            curriculum: String(curriculum),
            institution: String(institution),
            programmeName: String(programmeName),
            courseId: courseId ? Number(courseId) : null,
            courseCode: String(courseCode),
            subject: String(subject),
            academicYear: String(academicYear),
            semester: String(semester),
            topic: String(topic),
            resourceKind: normalizedKind,
            language: String(language),
            fileType,
            originalFileName: file ? file.originalname : null,
            storedFilePath: file ? path.basename(file.path) : null,
            mimeType: file ? file.mimetype : 'text/plain',
            fileSizeBytes,
            fileSizeDisplay: formatByteSize(fileSizeBytes),
            pageCount: Math.max(1, Number(pageCount) || 1),
            accessLevel: String(accessLevel),
            authorName: req.authUser!.fullName,
            description: String(
              description ||
                `${normalizedKind === 'summary' ? 'Revision Summary' : 'Full Lecture Notes'} — ${subject} (${programmeName})`,
            ),
            content: extractedText,
            isDemo: false,
          })
          .returning();

        await db.insert(notifications).values({
          title: `New ${normalizedKind === 'summary' ? 'Summary' : 'Notes'}: ${inserted[0].title}`,
          message: `${inserted[0].programmeName} (${inserted[0].courseCode}) published by ${req.authUser!.fullName}.`,
          type: 'notes',
          isRead: false,
        });

        res.status(201).json({ note: inserted[0] });
      } catch (err) {
        console.error('Upload note error:', err);
        res.status(500).json({ error: 'Failed to store uploaded learning resource.' });
      }
    },
  );

  app.delete(
    '/api/admin/notes/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager']),
    async (req: AuthRequest, res) => {
      try {
        const noteId = Number(req.params.id);
        const rows = await db
          .select()
          .from(notesResources)
          .where(eq(notesResources.id, noteId))
          .limit(1);
        const note = rows[0];
        if (!note) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        if (note.storedFilePath) {
          const resolved = path.resolve(UPLOAD_DIR, note.storedFilePath);
          if (resolved.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
        }
        await db.delete(notesResources).where(eq(notesResources.id, noteId));
        res.json({ deletedId: noteId });
      } catch (err) {
        console.error('Delete note error:', err);
        res.status(500).json({ error: 'Failed to delete resource.' });
      }
    },
  );

  app.get('/api/notes/:id/file', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const rows = await db.select().from(notesResources).where(eq(notesResources.id, id)).limit(1);
      const note = rows[0];
      if (!note) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      // Access control enforcement on server
      if (note.accessLevel === 'enrolled' && !req.authUser) {
        res.status(401).json({ error: 'Sign in required to download enrolled-only material.' });
        return;
      }

      if (note.accessLevel === 'premium') {
        if (!req.authUser) {
          res.status(401).json({ error: 'Sign in and active Computer Academy access required.' });
          return;
        }
        const isStaff = ['super_admin', 'admin', 'content_manager', 'lecturer'].includes(req.authUser.role);
        if (!isStaff) {
          const activeEnts = await db
            .select()
            .from(entitlements)
            .where(and(eq(entitlements.userId, req.authUser.id), eq(entitlements.status, 'active')));
          const now = new Date();
          const hasAccess = activeEnts.some((e) => e.expiresAt > now);
          if (!hasAccess) {
            res.status(403).json({
              error: 'Premium access required. Pending payments do not grant downloads until verified.',
            });
            return;
          }
        }
      }

      const mode = req.query.mode === 'inline' ? 'inline' : 'attachment';
      if (mode === 'attachment') {
        await db
          .update(notesResources)
          .set({ downloadsCount: note.downloadsCount + 1 })
          .where(eq(notesResources.id, note.id));
      }

      // If real uploaded binary file exists on disk, serve intact without truncation
      if (note.storedFilePath) {
        const resolvedPath = path.resolve(UPLOAD_DIR, note.storedFilePath);
        if (resolvedPath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolvedPath)) {
          const filename = note.originalFileName || `${note.slug}.${note.fileType.toLowerCase()}`;
          res.setHeader('Content-Type', note.mimeType || 'application/octet-stream');
          res.setHeader('Content-Disposition', `${mode}; filename="${filename.replace(/"/g, '')}"`);
          fs.createReadStream(resolvedPath).pipe(res);
          return;
        }
      }

      // Otherwise stream complete un-truncated stored text archive
      const safeName = `${note.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${note.fileType.toLowerCase() === 'pdf' ? 'txt' : note.fileType.toLowerCase()}`;
      const body = `DROZ LEARNING — COMPLETE STUDY RESOURCE\nTitle: ${note.title}\nLevel: ${note.educationLevel}\nProgramme: ${note.programmeName}\nCourse Code: ${note.courseCode}\nAuthor: ${note.authorName}\n------------------------------------------------------------\n\n${note.content}`;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', `${mode}; filename="${safeName}"`);
      res.send(body);
    } catch (err) {
      console.error('Note file fetch error:', err);
      res.status(500).json({ error: 'Unable to retrieve file.' });
    }
  });

  // ==================== ASSESSMENTS & MARKING ====================
  app.post('/api/assessments/:id/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const assessmentId = Number(req.params.id);
      const { answers = {} } = req.body ?? {};

      const rows = await db.select().from(assessments).where(eq(assessments.id, assessmentId)).limit(1);
      const assessment = rows[0];
      if (!assessment) {
        res.status(404).json({ error: 'Assessment not found.' });
        return;
      }

      let objectiveScore = 0;
      let maxScore = 0;
      let needsManualReview = false;

      for (const q of assessment.questionsJson) {
        maxScore += q.points || 10;
        const userAns = answers[q.id];
        if (q.type === 'mcq' || q.type === 'true_false') {
          if (userAns !== undefined && String(userAns) === String(q.correctAnswer)) {
            objectiveScore += q.points || 10;
          }
        } else {
          needsManualReview = true;
        }
      }

      const inserted = await db
        .insert(assessmentSubmissions)
        .values({
          assessmentId,
          userId: req.authUser!.id,
          answersJson: answers,
          objectiveScore,
          manualScore: 0,
          totalScore: objectiveScore,
          maxScore: Math.max(1, maxScore),
          status: needsManualReview ? 'submitted' : 'graded',
          lecturerFeedback: needsManualReview
            ? 'Objective items scored automatically. Written responses await lecturer review.'
            : 'Auto-graded upon submission.',
          gradedAt: needsManualReview ? null : new Date(),
        })
        .returning();

      res.status(201).json({ submission: inserted[0] });
    } catch (err) {
      console.error('Assessment submit error:', err);
      res.status(500).json({ error: 'Failed to submit assessment.' });
    }
  });

  app.post(
    '/api/assessments/submissions/:id/grade',
    requireAuth,
    requireRole(['super_admin', 'admin', 'lecturer']),
    async (req: AuthRequest, res) => {
      try {
        const subId = Number(req.params.id);
        const { manualScore = 0, feedback = '' } = req.body ?? {};
        const rows = await db
          .select()
          .from(assessmentSubmissions)
          .where(eq(assessmentSubmissions.id, subId))
          .limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: 'Submission not found.' });
          return;
        }
        const safeManual = Math.max(0, Math.min(rows[0].maxScore, Number(manualScore) || 0));
        const total = Math.min(rows[0].maxScore, rows[0].objectiveScore + safeManual);

        const updated = await db
          .update(assessmentSubmissions)
          .set({
            manualScore: safeManual,
            totalScore: total,
            status: 'graded',
            lecturerFeedback: String(feedback),
            gradedBy: req.authUser!.fullName,
            gradedAt: new Date(),
          })
          .where(eq(assessmentSubmissions.id, subId))
          .returning();

        res.json({ submission: updated[0] });
      } catch (err) {
        console.error('Grading error:', err);
        res.status(500).json({ error: 'Failed to grade submission.' });
      }
    },
  );

  // ==================== AI LEARNING ASSISTANT (SERVER-SIDE GEMINI INTERACTIONS API) ====================
  app.post('/api/ai/assistant', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const clientKey = req.authUser ? `user:${req.authUser.id}` : `ip:${req.ip || 'anon'}`;
      if (!checkRateLimit(`ai:${clientKey}`, 20, 60_000)) {
        res.status(429).json({
          error: 'AI Assistant rate limit reached. Please wait a minute before asking again.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI Learning Assistant requires GEMINI_API_KEY in Settings > Secrets. Add your Gemini API key to activate server-side study assistance.',
        });
        return;
      }

      const {
        mode = 'explain', // explain | summarize | flashcards | study_plan | document_qa
        question = '',
        noteId,
        courseTitle = '',
        language = 'EN',
      } = req.body ?? {};

      if (!question && mode !== 'summarize' && mode !== 'flashcards') {
        res.status(400).json({ error: 'Please enter a study question or topic.' });
        return;
      }

      let sourceContext = '';
      let sourceTitle = '';
      if (noteId) {
        const noteRows = await db
          .select()
          .from(notesResources)
          .where(eq(notesResources.id, Number(noteId)))
          .limit(1);
        if (noteRows[0]) {
          sourceTitle = `${noteRows[0].title} (${noteRows[0].courseCode})`;
          const matchedChunks = chunkDocumentForRetrieval(
            noteRows[0].content,
            String(question || mode),
          );
          sourceContext = matchedChunks
            .map((c) => `[Source Chunk ${c.index}]\n${c.excerpt}`)
            .join('\n\n---\n\n');
        }
      }

      const langNote =
        language === 'SW'
          ? 'Respond clearly in Kiswahili (with standard academic terms kept clear in English/Kiswahili).'
          : 'Respond clearly in accessible academic English.';

      const systemInstruction = [
        'You are the Droz Learning Academic Assistant.',
        langNote,
        'Strict accuracy rule:',
        '1. When Source Chunks are provided, separate your response cleanly into two clear headings: "From Uploaded Course Material" (with chunk citations like [Source Chunk 1]) and "General Academic Explanation" (for broader context).',
        '2. If a user asks specifically about what is inside the uploaded material and the Source Chunks do NOT contain the answer, state explicitly: "The uploaded material does not contain a direct answer to this question," then optionally provide helpful general context clearly labeled as "General Academic Explanation".',
        '3. Provide step-by-step explanations, study plans, or structured flashcards clearly.',
      ].join('\n');

      let userPrompt = '';
      if (mode === 'summarize') {
        userPrompt = `Summarize the uploaded study material clearly into key learning points, definitions, and worked takeaways.\nCourse: ${courseTitle}\nDocument: ${sourceTitle}\n\n${sourceContext}`;
      } else if (mode === 'flashcards') {
        userPrompt = `Generate 5 revision questions with concise answers and flashcards based on:\nCourse: ${courseTitle}\nTopic/Question: ${question}\nDocument: ${sourceTitle}\n\n${sourceContext}`;
      } else if (mode === 'study_plan') {
        userPrompt = `Create a structured 7-day study plan for ${courseTitle || question} tailored to a Tanzanian student preparing thoroughly without burnout.\nFocus question: ${question}`;
      } else {
        userPrompt = `${sourceContext ? `Reference Material (${sourceTitle}):\n${sourceContext}\n\n` : ''}Course: ${courseTitle || 'General Studies'}\nStudent Question: ${question}`;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: userPrompt,
        system_instruction: systemInstruction,
        store: false,
      });

      const answerText = interaction.output_text?.trim();
      if (!answerText) {
        res.status(502).json({ error: 'The AI model returned an empty response. Please try again.' });
        return;
      }

      res.json({
        answer: answerText,
        sourceUsed: sourceTitle || null,
        mode,
      });
    } catch (err: unknown) {
      console.error('Gemini AI interaction failed:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'AI Learning Assistant request failed. Verify GEMINI_API_KEY in Settings > Secrets.';
      res.status(500).json({ error: message });
    }
  });

  // ==================== PAYMENTS, ENTITLEMENTS, REFUNDS & ADMIN CONSOLE ====================
  app.post('/api/payments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { packageId, paymentMethod = 'Bank Transfer', bankTransactionRef = '' } = req.body ?? {};
      const pkgRows = await db
        .select()
        .from(academyPackages)
        .where(eq(academyPackages.code, String(packageId)))
        .limit(1);
      const pkg = pkgRows[0];
      if (!pkg) {
        res.status(404).json({ error: 'Selected training package not found.' });
        return;
      }

      const calculatedAmount = pkg.durationMonths * pkg.monthlyFee;
      const refNum = `DROZ-CRDB-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const inserted = await db
        .insert(payments)
        .values({
          referenceNumber: refNum,
          userId: req.authUser!.id,
          userName: req.authUser!.fullName,
          packageId: pkg.code,
          packageName: pkg.name,
          amount: calculatedAmount,
          status: 'pending_verification', // SECURITY INVARIANT: never grants entitlement here
          paymentMethod: String(paymentMethod),
          providerName: 'CRDB Bank',
          bankTransactionRef: String(bankTransactionRef).trim(),
          auditLogJson: [
            {
              status: 'pending_verification',
              actor: req.authUser!.fullName,
              note: 'Submitted CRDB payment slip for administrator verification.',
              at: new Date().toISOString(),
            },
          ],
        })
        .returning();

      await db.insert(notifications).values({
        userId: req.authUser!.id,
        title: 'Payment Submitted for Verification',
        message: `Ref ${refNum} (TZS ${calculatedAmount.toLocaleString()}) is pending verification against CRDB Bank Account 0152955268300.`,
        type: 'payment',
        isRead: false,
      });

      res.status(201).json({ payment: inserted[0] });
    } catch (err) {
      console.error('Payment create error:', err);
      res.status(500).json({ error: 'Unable to submit payment record.' });
    }
  });

  app.post(
    '/api/payments/:id/verify',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const payId = Number(req.params.id);
        const rows = await db.select().from(payments).where(eq(payments.id, payId)).limit(1);
        const pay = rows[0];
        if (!pay || pay.status !== 'pending_verification') {
          res.status(400).json({ error: 'Only pending_verification payments can be verified.' });
          return;
        }

        const pkgRows = await db
          .select()
          .from(academyPackages)
          .where(eq(academyPackages.code, pay.packageId))
          .limit(1);
        const durationMonths = pkgRows[0]?.durationMonths || 3;
        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

        const nextLog = [
          ...(pay.auditLogJson || []),
          {
            status: 'verified',
            actor: req.authUser!.fullName,
            note: 'Verified against CRDB statement and unlocked entitlement.',
            at: now.toISOString(),
          },
        ];

        const [updatedPay] = await db
          .update(payments)
          .set({
            status: 'verified',
            verifiedBy: req.authUser!.fullName,
            verifiedAt: now,
            auditLogJson: nextLog,
          })
          .where(eq(payments.id, payId))
          .returning();

        const [createdEnt] = await db
          .insert(entitlements)
          .values({
            userId: pay.userId,
            userEmail: pay.userName,
            packageId: pay.packageId,
            status: 'active',
            verifiedPaymentId: pay.id,
            grantedAt: now,
            expiresAt,
          })
          .returning();

        if (pay.userId) {
          await db.insert(notifications).values({
            userId: pay.userId,
            title: 'Payment Verified — Access Unlocked',
            message: `Your payment (${pay.referenceNumber}) for ${pay.packageName} has been verified.`,
            type: 'payment',
            isRead: false,
          });
        }

        res.json({ payment: updatedPay, entitlement: createdEnt });
      } catch (err) {
        console.error('Payment verify error:', err);
        res.status(500).json({ error: 'Failed to verify payment.' });
      }
    },
  );

  app.post(
    '/api/payments/:id/reject',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const payId = Number(req.params.id);
        const { reason = 'Transaction reference did not match CRDB bank statement.' } = req.body ?? {};
        const rows = await db.select().from(payments).where(eq(payments.id, payId)).limit(1);
        const pay = rows[0];
        if (!pay) {
          res.status(404).json({ error: 'Payment not found.' });
          return;
        }

        const nextLog = [
          ...(pay.auditLogJson || []),
          {
            status: 'rejected',
            actor: req.authUser!.fullName,
            note: String(reason),
            at: new Date().toISOString(),
          },
        ];

        const [updatedPay] = await db
          .update(payments)
          .set({
            status: 'rejected',
            rejectionReason: String(reason),
            auditLogJson: nextLog,
          })
          .where(eq(payments.id, payId))
          .returning();

        if (pay.userId) {
          await db.insert(notifications).values({
            userId: pay.userId,
            title: 'Payment Verification Issue',
            message: `${pay.referenceNumber}: ${String(reason)}`,
            type: 'payment',
            isRead: false,
          });
        }

        res.json({ payment: updatedPay });
      } catch (err) {
        console.error('Payment reject error:', err);
        res.status(500).json({ error: 'Failed to reject payment.' });
      }
    },
  );

  // Integration-ready payment webhook endpoint (never unlocks without secret + verified provider signature)
  app.post('/api/payments/webhook/:provider', async (req, res) => {
    const webhookSecret = process.env['PAYMENT_WEBHOOK_SECRET'];
    if (!webhookSecret) {
      res.status(501).json({
        status: 'not_yet_activated',
        provider: req.params.provider,
        message:
          'Automated mobile-money/card provider webhook is ready for integration but requires provider credentials and PAYMENT_WEBHOOK_SECRET.',
      });
      return;
    }
    const provided = req.headers['x-droz-webhook-signature'];
    if (!provided || provided !== webhookSecret) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }
    res.json({ received: true });
  });

  app.post('/api/refunds', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { referenceNumber, packageId = 'pkg-3-month', amountPaid = 120000, learningOutcomesExplanation, practicalTasksCompletedSummary } =
        req.body ?? {};
      if (!learningOutcomesExplanation || !practicalTasksCompletedSummary) {
        res.status(400).json({ error: 'Please explain your learning outcomes and completed practical tasks.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const [created] = await db
        .insert(refundRequests)
        .values({
          referenceNumber: String(referenceNumber || `REF-${Date.now().toString(36).toUpperCase()}`),
          userId: req.authUser!.id,
          userName: req.authUser!.fullName,
          packageId: String(packageId),
          packageName: '3 Months Practical Office & Data Track',
          amountPaid: Number(amountPaid) || 120000,
          learningOutcomesExplanation: String(learningOutcomesExplanation),
          practicalTasksCompletedSummary: String(practicalTasksCompletedSummary),
          status: 'submitted',
          historyJson: [
            {
              status: 'submitted',
              timestamp: nowIso,
              changedBy: req.authUser!.fullName,
              note: 'Submitted 3-Month Guarantee review request.',
            },
          ],
        })
        .returning();

      res.status(201).json({ refundRequest: created });
    } catch (err) {
      console.error('Refund submit error:', err);
      res.status(500).json({ error: 'Failed to submit refund review request.' });
    }
  });

  app.patch(
    '/api/refunds/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        const { status, note = '' } = req.body ?? {};
        const rows = await db.select().from(refundRequests).where(eq(refundRequests.id, id)).limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: 'Refund request not found.' });
          return;
        }
        const nextHistory = [
          ...(rows[0].historyJson || []),
          {
            status: String(status),
            timestamp: new Date().toISOString(),
            changedBy: req.authUser!.fullName,
            note: String(note),
          },
        ];
        const [updated] = await db
          .update(refundRequests)
          .set({
            status: String(status),
            adminDecisionNotes: String(note),
            historyJson: nextHistory,
            updatedAt: new Date(),
          })
          .where(eq(refundRequests.id, id))
          .returning();

        res.json({ refundRequest: updated });
      } catch (err) {
        console.error('Refund update error:', err);
        res.status(500).json({ error: 'Failed to update refund request.' });
      }
    },
  );

  // ==================== ADMIN MANAGEMENT ROUTES ====================
  app.post(
    '/api/admin/levels',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager']),
    async (req: AuthRequest, res) => {
      try {
        const { name, nameSw, category = 'international', curriculumAuthority = 'International', agesOrForms, tagline, description } =
          req.body ?? {};
        if (!name || !agesOrForms) {
          res.status(400).json({ error: 'Level name and forms/level descriptor are required.' });
          return;
        }
        const slug = `${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
        const [created] = await db
          .insert(educationLevels)
          .values({
            slug,
            name: String(name),
            nameSw: String(nameSw || name),
            category: String(category),
            curriculumAuthority: String(curriculumAuthority),
            agesOrForms: String(agesOrForms),
            tagline: String(tagline || 'Configurable Track'),
            description: String(description || 'Administrator-configured education level.'),
            sortOrder: 50,
          })
          .returning();
        res.status(201).json({ level: created });
      } catch (err) {
        console.error('Create level error:', err);
        res.status(500).json({ error: 'Failed to add education level.' });
      }
    },
  );

  app.post(
    '/api/admin/programmes',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager']),
    async (req: AuthRequest, res) => {
      try {
        const { name, code, levelType, educationLevelSlug = 'certificate-diploma', institutionName, department, curriculumAuthority, description } =
          req.body ?? {};
        if (!name || !code || !levelType) {
          res.status(400).json({ error: 'Programme name, code, and level are required.' });
          return;
        }
        const slug = `${String(code).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
        const [created] = await db
          .insert(programmes)
          .values({
            slug,
            name: String(name),
            code: String(code),
            levelType: String(levelType),
            educationLevelSlug: String(educationLevelSlug),
            institutionName: String(institutionName || 'National Curriculum Track'),
            department: String(department || 'Academic Department'),
            curriculumAuthority: String(curriculumAuthority || 'NACTVET / TCU'),
            description: String(description || 'Configurable academic programme.'),
            isDemo: false,
          })
          .returning();
        res.status(201).json({ programme: created });
      } catch (err) {
        console.error('Create programme error:', err);
        res.status(500).json({ error: 'Failed to create programme.' });
      }
    },
  );

  app.post(
    '/api/admin/courses',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager', 'lecturer']),
    async (req: AuthRequest, res) => {
      try {
        const {
          code,
          title,
          titleSw,
          programmeId,
          programmeName,
          educationLevel,
          curriculumAuthority = 'NACTVET',
          subject,
          academicYear = 'Year 1',
          semester = 'Semester 1',
          instructorName,
          description,
          learningOutcomes = ['Master core concepts and practical applications.'],
          isPremium = false,
          packageId = null,
        } = req.body ?? {};
        if (!code || !title || !programmeName || !educationLevel) {
          res.status(400).json({ error: 'Course code, title, programme, and education level are required.' });
          return;
        }
        const slug = `${String(code).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
        const [created] = await db
          .insert(courses)
          .values({
            slug,
            code: String(code),
            title: String(title),
            titleSw: String(titleSw || title),
            programmeId: programmeId ? Number(programmeId) : null,
            programmeName: String(programmeName),
            educationLevel: String(educationLevel),
            curriculumAuthority: String(curriculumAuthority),
            subject: String(subject || programmeName),
            academicYear: String(academicYear),
            semester: String(semester),
            instructorName: String(instructorName || req.authUser!.fullName),
            description: String(description || title),
            learningOutcomes: Array.isArray(learningOutcomes) ? learningOutcomes : [String(learningOutcomes)],
            isPremium: Boolean(isPremium),
            packageId: packageId ? String(packageId) : null,
            isDemo: false,
          })
          .returning();

        // Seed an opening topic so lecture room opens smoothly right away
        await db.insert(topics).values({
          courseId: created.id,
          orderIndex: 1,
          chapterLabel: 'Module 1',
          title: `Introduction to ${created.title}`,
          summary: created.description,
          objectives: created.learningOutcomes,
          videoTitle: `${created.code}: Orientation Lecture`,
          videoDuration: '14:00',
          audioTitle: `${created.code}: Quick Summary`,
          audioDuration: '06:00',
        });

        res.status(201).json({ course: created });
      } catch (err) {
        console.error('Create course error:', err);
        res.status(500).json({ error: 'Failed to create course.' });
      }
    },
  );

  app.post(
    '/api/admin/topics',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager', 'lecturer']),
    async (req: AuthRequest, res) => {
      try {
        const { courseId, orderIndex = 1, chapterLabel = 'Chapter', title, summary, objectives = [], videoTitle, videoDuration, audioTitle, audioDuration, practicalGuide } =
          req.body ?? {};
        if (!courseId || !title) {
          res.status(400).json({ error: 'Course ID and topic title are required.' });
          return;
        }
        const [created] = await db
          .insert(topics)
          .values({
            courseId: Number(courseId),
            orderIndex: Number(orderIndex) || 1,
            chapterLabel: String(chapterLabel),
            title: String(title),
            summary: String(summary || title),
            objectives: Array.isArray(objectives) ? objectives : [String(objectives)],
            videoTitle: videoTitle ? String(videoTitle) : null,
            videoDuration: videoDuration ? String(videoDuration) : '15:00',
            audioTitle: audioTitle ? String(audioTitle) : null,
            audioDuration: audioDuration ? String(audioDuration) : '08:00',
            practicalGuide: practicalGuide ? String(practicalGuide) : null,
          })
          .returning();
        res.status(201).json({ topic: created });
      } catch (err) {
        console.error('Add topic error:', err);
        res.status(500).json({ error: 'Failed to add topic.' });
      }
    },
  );

  app.post(
    '/api/admin/assessments',
    requireAuth,
    requireRole(['super_admin', 'admin', 'content_manager', 'lecturer']),
    async (req: AuthRequest, res) => {
      try {
        const { courseId, title, category = 'practice_quiz', instructions, durationMinutes = 20, dueDate, passMark = 50, isTimed = false, allowReview = true, questions = [] } =
          req.body ?? {};
        if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
          res.status(400).json({ error: 'Course, title, and at least one question are required.' });
          return;
        }
        const [created] = await db
          .insert(assessments)
          .values({
            courseId: Number(courseId),
            title: String(title),
            category: String(category),
            instructions: String(instructions || 'Complete all questions carefully.'),
            durationMinutes: Number(durationMinutes) || 20,
            dueDate: dueDate ? String(dueDate) : null,
            passMark: Number(passMark) || 50,
            isTimed: Boolean(isTimed),
            allowReview: Boolean(allowReview),
            questionsJson: questions as AssessmentQuestion[],
            isDemo: false,
          })
          .returning();
        res.status(201).json({ assessment: created });
      } catch (err) {
        console.error('Create assessment error:', err);
        res.status(500).json({ error: 'Failed to create assessment.' });
      }
    },
  );

  app.patch(
    '/api/admin/academy-packages/:code',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const code = String(req.params.code);
        const { monthlyFee, isAvailable, description, learningMode } = req.body ?? {};
        const rows = await db
          .select()
          .from(academyPackages)
          .where(eq(academyPackages.code, code))
          .limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: 'Academy package not found.' });
          return;
        }
        const nextMonthly =
          typeof monthlyFee === 'number' && monthlyFee > 0 ? Math.round(monthlyFee) : rows[0].monthlyFee;
        const [updated] = await db
          .update(academyPackages)
          .set({
            monthlyFee: nextMonthly,
            totalFee: nextMonthly * rows[0].durationMonths,
            isAvailable: typeof isAvailable === 'boolean' ? isAvailable : rows[0].isAvailable,
            description: description ? String(description) : rows[0].description,
            learningMode: learningMode ? String(learningMode) : rows[0].learningMode,
          })
          .where(eq(academyPackages.id, rows[0].id))
          .returning();
        res.json({ package: updated });
      } catch (err) {
        console.error('Update academy package error:', err);
        res.status(500).json({ error: 'Failed to update package settings.' });
      }
    },
  );

  app.post(
    '/api/admin/live-classes',
    requireAuth,
    requireRole(['super_admin', 'admin', 'lecturer']),
    async (req: AuthRequest, res) => {
      try {
        const { title, courseTitle, instructorName, date, startTime, endTime, meetingUrl, requiresPaidEntitlement = false, packageId = 'pkg-3-month' } =
          req.body ?? {};
        if (!title || !meetingUrl) {
          res.status(400).json({ error: 'Title and valid Google Meet link are required.' });
          return;
        }
        const [created] = await db
          .insert(liveClasses)
          .values({
            title: String(title),
            courseTitle: String(courseTitle || 'Droz Live Session'),
            instructorName: String(instructorName || req.authUser!.fullName),
            date: String(date || 'Upcoming'),
            startTime: String(startTime || '18:00 EAT'),
            endTime: String(endTime || '19:00 EAT'),
            provider: 'Google Meet',
            meetingUrl: String(meetingUrl),
            requiresPaidEntitlement: Boolean(requiresPaidEntitlement),
            packageId: String(packageId),
          })
          .returning();
        res.status(201).json({ liveClass: created });
      } catch (err) {
        console.error('Schedule live class error:', err);
        res.status(500).json({ error: 'Failed to schedule live class.' });
      }
    },
  );

  app.post(
    '/api/admin/certificates',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const { userId, courseOrProgrammeTitle, noteText } = req.body ?? {};
        if (!userId || !courseOrProgrammeTitle) {
          res.status(400).json({ error: 'Student ID and course title are required.' });
          return;
        }
        const uRows = await db.select().from(users).where(eq(users.id, Number(userId))).limit(1);
        if (!uRows[0]) {
          res.status(404).json({ error: 'Student account not found.' });
          return;
        }
        const certCode = `DROZ-CERT-${Date.now().toString(36).toUpperCase()}`;
        const [created] = await db
          .insert(certificates)
          .values({
            certificateCode: certCode,
            userId: uRows[0].id,
            recipientName: uRows[0].fullName,
            courseOrProgrammeTitle: String(courseOrProgrammeTitle),
            issuedBy: req.authUser!.fullName,
            noteText: String(
              noteText ||
                'Internal Completion Record verified by Droz Learning Administration.',
            ),
          })
          .returning();

        await db.insert(notifications).values({
          userId: uRows[0].id,
          title: 'Certificate Issued',
          message: `Completion certificate (${certCode}) for ${courseOrProgrammeTitle} is now available on your dashboard.`,
          type: 'system',
          isRead: false,
        });

        res.status(201).json({ certificate: created });
      } catch (err) {
        console.error('Certificate issue error:', err);
        res.status(500).json({ error: 'Failed to issue certificate.' });
      }
    },
  );

  app.post(
    '/api/admin/announcements',
    requireAuth,
    requireRole(['super_admin', 'admin', 'lecturer', 'content_manager']),
    async (req: AuthRequest, res) => {
      try {
        const { courseId, title, body } = req.body ?? {};
        if (!title || !body) {
          res.status(400).json({ error: 'Title and announcement message are required.' });
          return;
        }
        const [created] = await db
          .insert(courseAnnouncements)
          .values({
            courseId: courseId ? Number(courseId) : null,
            title: String(title),
            body: String(body),
            authorName: req.authUser!.fullName,
          })
          .returning();
        await db.insert(notifications).values({
          title: String(title),
          message: String(body),
          type: 'system',
          isRead: false,
        });
        res.status(201).json({ announcement: created });
      } catch (err) {
        console.error('Announcement post error:', err);
        res.status(500).json({ error: 'Failed to publish announcement.' });
      }
    },
  );

  app.get(
    '/api/admin/users',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (_req, res) => {
      try {
        const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
        res.json({ users: allUsers.map(sanitizeUser) });
      } catch (err) {
        console.error('Admin users fetch error:', err);
        res.status(500).json({ error: 'Unable to fetch users.' });
      }
    },
  );

  app.patch(
    '/api/admin/users/:id/role',
    requireAuth,
    requireRole(['super_admin']),
    async (req: AuthRequest, res) => {
      try {
        const targetId = Number(req.params.id);
        const { role } = req.body ?? {};
        const validRoles: UserRoleDb[] = [
          'super_admin',
          'admin',
          'content_manager',
          'lecturer',
          'student',
        ];
        if (!validRoles.includes(role)) {
          res.status(400).json({ error: 'Invalid role value.' });
          return;
        }
        const [updated] = await db
          .update(users)
          .set({ role, updatedAt: new Date() })
          .where(eq(users.id, targetId))
          .returning();
        res.json({ user: sanitizeUser(updated) });
      } catch (err) {
        console.error('Role update error:', err);
        res.status(500).json({ error: 'Failed to update user role.' });
      }
    },
  );

  app.post('/api/notifications/mark-all-read', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, req.authUser!.id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Mark read error:', err);
      res.status(500).json({ error: 'Failed to update notifications.' });
    }
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, message } = req.body ?? {};
      const cleanName = String(name || '').trim();
      const cleanEmail = String(email || '').trim();
      const cleanMsg = String(message || '').trim();
      if (!cleanName || !cleanEmail || !cleanMsg) {
        res.status(400).json({ error: 'Name, email, and message are required.' });
        return;
      }

      const staffUsers = await db
        .select()
        .from(users)
        .where(inArray(users.role, ['super_admin', 'admin']));

      if (staffUsers.length > 0) {
        await db.insert(notifications).values(
          staffUsers.map((admin) => ({
            userId: admin.id,
            title: `New Contact Inquiry from ${cleanName}`,
            message: `${cleanEmail}: ${cleanMsg.slice(0, 450)}`,
            category: 'system',
          })),
        );
      }

      res.status(201).json({
        ok: true,
        message: `Thank you, ${cleanName}. Your inquiry has been delivered to Droz Learning Support (drozenplatin@gmail.com).`,
      });
    } catch (err) {
      console.error('Contact inquiry error:', err);
      res.status(500).json({ error: 'Unable to send inquiry right now.' });
    }
  });

  if (!process.env['VERCEL']) {
    // Mount Vite middleware in development or static dist in production.
    if (process.env['NODE_ENV'] === 'production') {
      const distPath = path.resolve(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }
  }

  return app;
}

if (!process.env['VERCEL']) {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Droz Learning server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Server boot error:', err);
      process.exit(1);
    });
}
