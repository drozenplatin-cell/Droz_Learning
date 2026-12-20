var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import fs from "node:fs";
import path from "node:path";
import crypto2 from "node:crypto";
import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import { and, desc, eq as eq2, inArray, or, sql } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  academyPackages: () => academyPackages,
  assessmentSubmissions: () => assessmentSubmissions,
  assessments: () => assessments,
  certificates: () => certificates,
  courseAnnouncements: () => courseAnnouncements,
  courses: () => courses,
  coursesRelations: () => coursesRelations,
  educationLevels: () => educationLevels,
  enrollments: () => enrollments,
  entitlements: () => entitlements,
  institutions: () => institutions,
  lectureDiscussions: () => lectureDiscussions,
  lessonProgress: () => lessonProgress,
  liveClasses: () => liveClasses,
  notesResources: () => notesResources,
  notifications: () => notifications,
  payments: () => payments,
  platformSettings: () => platformSettings,
  programmes: () => programmes,
  refundRequests: () => refundRequests,
  topics: () => topics,
  users: () => users,
  usersRelations: () => usersRelations
});
import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  fullName: text("full_name").notNull(),
  role: text("role").$type().notNull().default("student"),
  country: text("country").notNull().default("Tanzania"),
  preferredLanguage: text("preferred_language").notNull().default("EN"),
  educationLevel: text("education_level").notNull().default("O-Level (Form I\u2013IV)"),
  institutionName: text("institution_name").notNull().default("Droz Learning National Track"),
  programmeName: text("programme_name").notNull().default("Secondary General Studies"),
  academicYear: text("academic_year").notNull().default("Form 1"),
  avatarUrl: text("avatar_url"),
  weeklyGoalHours: integer("weekly_goal_hours").notNull().default(5),
  studiedMinutesThisWeek: integer("studied_minutes_this_week").notNull().default(180),
  streakDays: integer("streak_days").notNull().default(4),
  emailVerified: boolean("email_verified").notNull().default(false),
  verificationToken: text("verification_token"),
  resetToken: text("reset_token"),
  resetTokenExpiresAt: timestamp("reset_token_expires_at"),
  reminderPreferences: jsonb("reminder_preferences").$type().notNull().default({
    notes: true,
    deadlines: true,
    liveClasses: true,
    dailyStudy: true,
    preferredTime: "19:00"
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var educationLevels = pgTable("education_levels", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  nameSw: text("name_sw").notNull(),
  category: text("category").notNull(),
  // early_childhood | primary | secondary | certificate_diploma | university_postgrad | international | computer_training
  curriculumAuthority: text("curriculum_authority").notNull().default("NECTA"),
  agesOrForms: text("ages_or_forms").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: boolean("is_archived").notNull().default(false)
});
var institutions = pgTable("institutions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  country: text("country").notNull().default("Tanzania"),
  curriculumSystem: text("curriculum_system").notNull().default("NACTVET"),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var programmes = pgTable("programmes", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  levelType: text("level_type").notNull(),
  // Early Childhood | Primary | O-Level | A-Level | Certificate | Diploma | Bachelor | Master | PhD | International | Computer Training
  educationLevelSlug: text("education_level_slug").notNull(),
  institutionName: text("institution_name").notNull().default("National Curriculum Track"),
  department: text("department").notNull(),
  curriculumAuthority: text("curriculum_authority").notNull().default("NACTVET"),
  academicYearsCount: integer("academic_years_count").notNull().default(3),
  semestersPerYear: integer("semesters_per_year").notNull().default(2),
  description: text("description").notNull(),
  isDemo: boolean("is_demo").notNull().default(true),
  isArchived: boolean("is_archived").notNull().default(false)
});
var courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  code: text("code").notNull(),
  title: text("title").notNull(),
  titleSw: text("title_sw").notNull(),
  programmeId: integer("programme_id").references(() => programmes.id),
  programmeName: text("programme_name").notNull(),
  educationLevel: text("education_level").notNull(),
  curriculumAuthority: text("curriculum_authority").notNull().default("NECTA"),
  subject: text("subject").notNull(),
  academicYear: text("academic_year").notNull().default("Year 1"),
  semester: text("semester").notNull().default("Semester 1"),
  instructorName: text("instructor_name").notNull(),
  description: text("description").notNull(),
  learningOutcomes: jsonb("learning_outcomes").$type().notNull(),
  thumbnailKey: text("thumbnail_key").notNull().default("stem"),
  isPremium: boolean("is_premium").notNull().default(false),
  packageId: text("package_id"),
  isPublished: boolean("is_published").notNull().default(true),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  orderIndex: integer("order_index").notNull().default(1),
  chapterLabel: text("chapter_label").notNull().default("Chapter 1"),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  objectives: jsonb("objectives").$type().notNull(),
  videoTitle: text("video_title"),
  videoDuration: text("video_duration").default("15:00"),
  videoUrl: text("video_url"),
  audioTitle: text("audio_title"),
  audioDuration: text("audio_duration").default("08:30"),
  audioUrl: text("audio_url"),
  practicalGuide: text("practical_guide")
});
var notesResources = pgTable("notes_resources", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  educationLevel: text("education_level").notNull(),
  curriculum: text("curriculum").notNull().default("NECTA / TIE"),
  institution: text("institution").notNull().default("National Standard"),
  programmeName: text("programme_name").notNull().default("General Studies"),
  courseId: integer("course_id").references(() => courses.id),
  courseCode: text("course_code").notNull().default("GEN-101"),
  subject: text("subject").notNull(),
  academicYear: text("academic_year").notNull().default("2026"),
  semester: text("semester").notNull().default("All Semesters"),
  topic: text("topic").notNull().default("Core Study Notes"),
  resourceKind: text("resource_kind").notNull().default("notes"),
  // notes | summary
  language: text("language").notNull().default("EN"),
  fileType: text("file_type").notNull().default("PDF"),
  // PDF | DOCX | PPTX | TXT
  originalFileName: text("original_file_name"),
  storedFilePath: text("stored_file_path"),
  mimeType: text("mime_type").default("text/plain"),
  fileSizeBytes: integer("file_size_bytes").notNull().default(0),
  fileSizeDisplay: text("file_size_display").notNull().default("1.2 MB"),
  pageCount: integer("page_count").notNull().default(1),
  accessLevel: text("access_level").notNull().default("public"),
  // public | enrolled | premium
  authorName: text("author_name").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  downloadsCount: integer("downloads_count").notNull().default(0),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  status: text("status").notNull().default("active"),
  // active | completed
  lastTopicId: integer("last_topic_id"),
  lastNoteId: integer("last_note_id"),
  lastScrollPercent: integer("last_scroll_percent").notNull().default(0),
  enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  topicId: integer("topic_id").references(() => topics.id, { onDelete: "cascade" }).notNull(),
  completed: boolean("completed").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  // practice_quiz | assignment | official_exam | past_paper
  instructions: text("instructions").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(20),
  dueDate: text("due_date"),
  passMark: integer("pass_mark").notNull().default(50),
  isTimed: boolean("is_timed").notNull().default(false),
  allowReview: boolean("allow_review").notNull().default(true),
  questionsJson: jsonb("questions_json").$type().notNull(),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var assessmentSubmissions = pgTable("assessment_submissions", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").references(() => assessments.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  answersJson: jsonb("answers_json").$type().notNull(),
  objectiveScore: integer("objective_score").notNull().default(0),
  manualScore: integer("manual_score").notNull().default(0),
  totalScore: integer("total_score").notNull().default(0),
  maxScore: integer("max_score").notNull().default(100),
  status: text("status").notNull().default("submitted"),
  // submitted | graded
  lecturerFeedback: text("lecturer_feedback"),
  gradedBy: text("graded_by"),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  gradedAt: timestamp("graded_at")
});
var lectureDiscussions = pgTable("lecture_discussions", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull().default("student"),
  message: text("message").notNull(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var courseAnnouncements = pgTable("course_announcements", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  authorName: text("author_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var academyPackages = pgTable("academy_packages", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  // pkg-1-month | pkg-3-month | pkg-6-month
  name: text("name").notNull(),
  durationMonths: integer("duration_months").notNull(),
  monthlyFee: integer("monthly_fee").notNull().default(4e4),
  totalFee: integer("total_fee").notNull().default(4e4),
  popular: boolean("popular").notNull().default(false),
  features: jsonb("features").$type().notNull(),
  description: text("description").notNull(),
  learningMode: text("learning_mode").notNull(),
  isAvailable: boolean("is_available").notNull().default(true)
});
var liveClasses = pgTable("live_classes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  courseTitle: text("course_title").notNull(),
  instructorName: text("instructor_name").notNull(),
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  provider: text("provider").notNull().default("Google Meet"),
  meetingUrl: text("meeting_url").notNull(),
  status: text("status").notNull().default("scheduled"),
  requiresPaidEntitlement: boolean("requires_paid_entitlement").notNull().default(true),
  packageId: text("package_id").default("pkg-3-month")
});
var payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  referenceNumber: text("reference_number").notNull().unique(),
  userId: integer("user_id").references(() => users.id),
  userName: text("user_name").notNull(),
  packageId: text("package_id").notNull(),
  packageName: text("package_name").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull().default("pending_verification"),
  // pending | pending_verification | verified | rejected | failed | cancelled
  paymentMethod: text("payment_method").notNull().default("Bank Transfer"),
  providerName: text("provider_name").notNull().default("CRDB Bank"),
  bankTransactionRef: text("bank_transaction_ref"),
  auditLogJson: jsonb("audit_log_json").$type().notNull().default([]),
  verifiedBy: text("verified_by"),
  rejectionReason: text("rejection_reason"),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var entitlements = pgTable("entitlements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  userEmail: text("user_email").notNull(),
  packageId: text("package_id").notNull(),
  status: text("status").notNull().default("active"),
  // active | expired | revoked
  verifiedPaymentId: integer("verified_payment_id").references(() => payments.id),
  grantedAt: timestamp("granted_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull()
});
var refundRequests = pgTable("refund_requests", {
  id: serial("id").primaryKey(),
  referenceNumber: text("reference_number").notNull(),
  userId: integer("user_id").references(() => users.id),
  userName: text("user_name").notNull(),
  packageId: text("package_id").notNull(),
  packageName: text("package_name").notNull(),
  amountPaid: integer("amount_paid").notNull(),
  learningOutcomesExplanation: text("learning_outcomes_explanation").notNull(),
  practicalTasksCompletedSummary: text("practical_tasks_completed_summary").notNull(),
  status: text("status").notNull().default("submitted"),
  adminDecisionNotes: text("admin_decision_notes"),
  historyJson: jsonb("history_json").$type().notNull().default([]),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  certificateCode: text("certificate_code").notNull().unique(),
  userId: integer("user_id").references(() => users.id).notNull(),
  recipientName: text("recipient_name").notNull(),
  courseOrProgrammeTitle: text("course_or_programme_title").notNull(),
  issuedBy: text("issued_by").notNull(),
  status: text("status").notNull().default("issued"),
  noteText: text("note_text").notNull().default("Verified Droz Learning Completion Record (Non-State Internal Certificate)"),
  issuedAt: timestamp("issued_at").defaultNow().notNull()
});
var notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("system"),
  // notes | payment | live_class | system | reminder | assignment
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var platformSettings = pgTable("platform_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  valueJson: jsonb("value_json").$type().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var usersRelations = relations(users, ({ many }) => ({
  enrollments: many(enrollments),
  submissions: many(assessmentSubmissions),
  certificates: many(certificates)
}));
var coursesRelations = relations(courses, ({ one, many }) => ({
  programme: one(programmes, {
    fields: [courses.programmeId],
    references: [programmes.id]
  }),
  topics: many(topics),
  notes: many(notesResources),
  assessments: many(assessments)
}));

// src/db/index.ts
var createPool = () => {
  if (!global._postgresPool) {
    const connectionString = process.env["DATABASE_URL"];
    global._postgresPool = connectionString ? new Pool({
      connectionString,
      ssl: process.env["DATABASE_SSL"] === "false" ? void 0 : { rejectUnauthorized: false },
      max: 10,
      connectionTimeoutMillis: 15e3
    }) : new Pool({
      host: process.env["SQL_HOST"],
      user: process.env["SQL_USER"],
      password: process.env["SQL_PASSWORD"],
      database: process.env["SQL_DB_NAME"],
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/seed.ts
import { count } from "drizzle-orm";
var seedPromise = null;
async function ensureSeedData() {
  if (!seedPromise) {
    seedPromise = runSeedIfEmpty().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
async function runSeedIfEmpty() {
  const existing = await db.select({ value: count() }).from(educationLevels);
  if ((existing[0]?.value ?? 0) > 0) return;
  await db.insert(educationLevels).values([
    {
      slug: "baby-class",
      name: "Baby Class",
      nameSw: "Darasa la Awali (Baby Class)",
      category: "early_childhood",
      curriculumAuthority: "TIE / Early Years",
      agesOrForms: "Ages 2\u20133",
      tagline: "Play, Phonics & Colours",
      description: "Sensory discovery, singing, colour recognition, and foundational pre-reading habits for young learners.",
      sortOrder: 1
    },
    {
      slug: "middle-class",
      name: "Middle Class",
      nameSw: "Chekechea ya Kati",
      category: "early_childhood",
      curriculumAuthority: "TIE / Early Years",
      agesOrForms: "Ages 4\u20135",
      tagline: "Numbers, Letters & Stories",
      description: "Interactive counting, Kiswahili and English phonics, drawing, and storytelling.",
      sortOrder: 2
    },
    {
      slug: "pre-unit",
      name: "Pre-Unit / Kindergarten",
      nameSw: "Darasa la Maandalizi",
      category: "early_childhood",
      curriculumAuthority: "TIE / Pre-Primary",
      agesOrForms: "Ages 5\u20136",
      tagline: "School Readiness",
      description: "Reading readiness, handwriting strokes, basic arithmetic, and joyful classroom habits.",
      sortOrder: 3
    },
    {
      slug: "primary-std",
      name: "Primary School (Std 1\u20137)",
      nameSw: "Elimu ya Msingi (Darasa 1\u20137)",
      category: "primary",
      curriculumAuthority: "NECTA / TIE",
      agesOrForms: "Standard I\u2013VII",
      tagline: "Core Literacy & Numeracy",
      description: "Standard 1 through Standard 7 subjects: Mathematics, English, Kiswahili, Science, Civic & Moral Education, and Social Studies.",
      sortOrder: 4
    },
    {
      slug: "o-level",
      name: "O-Level Secondary (Form 1\u20134)",
      nameSw: "Sekondari O-Level (Kidato 1\u20134)",
      category: "secondary",
      curriculumAuthority: "NECTA (CSEE)",
      agesOrForms: "Form I\u2013IV",
      tagline: "Complete Syllabi & Past Papers",
      description: "Mathematics, Physics, Chemistry, Biology, Geography, History, English, Kiswahili, Book-Keeping, and ICS.",
      sortOrder: 5
    },
    {
      slug: "a-level",
      name: "A-Level Secondary (Form 5\u20136)",
      nameSw: "Sekondari A-Level (Kidato 5\u20136)",
      category: "secondary",
      curriculumAuthority: "NECTA (ACSEE)",
      agesOrForms: "Form V\u2013VI",
      tagline: "Combinations & Exam Prep",
      description: "Deep subject notes and worked past papers for PCM, PCB, EGM, HGL, and ECA combinations.",
      sortOrder: 6
    },
    {
      slug: "certificate-diploma",
      name: "Certificate & Diploma Colleges",
      nameSw: "Astashahada na Stashahada",
      category: "certificate_diploma",
      curriculumAuthority: "NACTVET (NTA 4\u20136)",
      agesOrForms: "NTA Levels 4\u20136",
      tagline: "Health, Computing & Business",
      description: "Structured NTA Level 4\u20136 modules in Health Information Science, Clinical Medicine, Nursing, Pharmacy, Lab Sciences, IT, and Accounting.",
      sortOrder: 7
    },
    {
      slug: "university-postgrad",
      name: "University & Postgraduate",
      nameSw: "Vyuo Vikuu na Uzamili",
      category: "university_postgrad",
      curriculumAuthority: "TCU",
      agesOrForms: "Bachelor, Master & PhD",
      tagline: "Higher Education & Research",
      description: "Semester-organized lecture notes, practical guides, thesis toolkits, and seminar modules across degree and postgraduate levels.",
      sortOrder: 8
    },
    {
      slug: "computer-training",
      name: "Droz Computer Academy",
      nameSw: "Chuo cha Kompyuta Droz",
      category: "computer_training",
      curriculumAuthority: "Droz Practical Curriculum",
      agesOrForms: "1, 3 & 6 Months",
      tagline: "Hands-On Digital Mastery",
      description: "Practical computer literacy, MS Word, Excel, PowerPoint, Graphic Design, HTML/CSS/JS, Databases, and Hardware Maintenance.",
      sortOrder: 9
    },
    {
      slug: "international",
      name: "International Programmes",
      nameSw: "Mitaala ya Kimataifa",
      category: "international",
      curriculumAuthority: "Cambridge / IB / Global",
      agesOrForms: "IGCSE, IB & Global Certs",
      tagline: "Globally Configurable Tracks",
      description: "Configurable space for Cambridge IGCSE, IB Diploma, and international institutional modules managed by administrators.",
      sortOrder: 10
    }
  ]);
  await db.insert(institutions).values([
    {
      name: "National Secondary Track (TIE / NECTA)",
      code: "TIE-NECTA",
      country: "Tanzania",
      curriculumSystem: "NECTA",
      description: "National primary and secondary syllabus framework covering Standard 1\u20137, Form 1\u20134, and Form 5\u20136."
    },
    {
      name: "Allied Health & Technical Colleges (NACTVET)",
      code: "NACTVET-TZ",
      country: "Tanzania",
      curriculumSystem: "NACTVET",
      description: "Health Information Science, Clinical Medicine, Nursing, Pharmacy, Laboratory, and Computing NTA Level 4\u20136 modules."
    },
    {
      name: "Tanzania Higher Education Track (TCU)",
      code: "TCU-UNI",
      country: "Tanzania",
      curriculumSystem: "TCU",
      description: "Bachelor, Master, and Postgraduate degree curriculum track."
    },
    {
      name: "Droz Computer Academy",
      code: "DROZ-ACAD",
      country: "Tanzania",
      curriculumSystem: "Droz Practical Track",
      description: "Practical computer training school managed by Ivan John Mwalongo."
    },
    {
      name: "International Curriculum Hub",
      code: "INTL-HUB",
      country: "International",
      curriculumSystem: "International",
      description: "Flexible institution slot for Cambridge, IB, and international school partners."
    }
  ]);
  const insertedProgrammes = await db.insert(programmes).values([
    {
      slug: "health-information-science",
      name: "Health Information Science",
      code: "HIS-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Health Sciences",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Clinical coding (ICD-11), medical records management, DHIS2 health data reporting, hospital statistics, and health information privacy.",
      isDemo: false
    },
    {
      slug: "clinical-medicine",
      name: "Clinical Medicine",
      code: "CMT-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Clinical Sciences",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "History taking, clinical examination, anatomy, pathology, internal medicine, pediatrics, and primary health care.",
      isDemo: false
    },
    {
      slug: "nursing-and-midwifery",
      name: "Nursing and Midwifery",
      code: "NMW-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Nursing Sciences",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Foundations of nursing practice, obstetric care, maternal & child health, and surgical ward management.",
      isDemo: false
    },
    {
      slug: "pharmaceutical-sciences",
      name: "Pharmaceutical Sciences",
      code: "PHA-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Pharmacy",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Pharmaceutics, clinical pharmacology, essential medicines supply chain, and safe dispensing practices.",
      isDemo: false
    },
    {
      slug: "medical-laboratory-sciences",
      name: "Medical Laboratory Sciences",
      code: "MLS-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Diagnostic Sciences",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Hematology, medical microbiology, clinical chemistry, parasitology, and biosafety quality assurance.",
      isDemo: false
    },
    {
      slug: "information-technology-dip",
      name: "Information Technology",
      code: "IT-NTA6",
      levelType: "Diploma",
      educationLevelSlug: "certificate-diploma",
      institutionName: "Allied Health & Technical Colleges (NACTVET)",
      department: "Computing",
      curriculumAuthority: "NACTVET",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Computer networking, SQL databases, web engineering, systems maintenance, and cybersecurity.",
      isDemo: false
    },
    {
      slug: "bsc-computer-science",
      name: "BSc Computer Science",
      code: "CSC-BSC",
      levelType: "Bachelor",
      educationLevelSlug: "university-postgrad",
      institutionName: "Tanzania Higher Education Track (TCU)",
      department: "Computing & Engineering",
      curriculumAuthority: "TCU",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Algorithms, data structures, relational database architecture, software engineering, and distributed systems.",
      isDemo: false
    },
    {
      slug: "bba-accounting",
      name: "Business Administration & Accounting",
      code: "BBA-ACC",
      levelType: "Bachelor",
      educationLevelSlug: "university-postgrad",
      institutionName: "Tanzania Higher Education Track (TCU)",
      department: "Business & Finance",
      curriculumAuthority: "TCU",
      academicYearsCount: 3,
      semestersPerYear: 2,
      description: "Financial accounting, management theory, Tanzanian taxation principles, auditing, and corporate strategy.",
      isDemo: false
    },
    {
      slug: "o-level-secondary",
      name: "O-Level Secondary Curriculum (Form I\u2013IV)",
      code: "NECTA-CSEE",
      levelType: "O-Level",
      educationLevelSlug: "o-level",
      institutionName: "National Secondary Track (TIE / NECTA)",
      department: "Secondary Education",
      curriculumAuthority: "NECTA",
      academicYearsCount: 4,
      semestersPerYear: 2,
      description: "Complete Form I\u2013IV revision notes, worked mathematics examples, science experiments, and past paper preparation.",
      isDemo: false
    },
    {
      slug: "droz-computer-academy-prog",
      name: "Droz Computer Training Academy",
      code: "DCA-PRAC",
      levelType: "Computer Training",
      educationLevelSlug: "computer-training",
      institutionName: "Droz Computer Academy",
      department: "Practical Computing",
      curriculumAuthority: "Droz Practical Curriculum",
      academicYearsCount: 1,
      semestersPerYear: 3,
      description: "1-Month, 3-Month (with Guarantee), and 6-Month hands-on digital productivity, Microsoft Office, Web Dev, and Hardware maintenance.",
      isDemo: false
    }
  ]).returning();
  const progBySlug = new Map(insertedProgrammes.map((p) => [p.slug, p]));
  const insertedCourses = await db.insert(courses).values([
    {
      slug: "his-201-health-records-coding",
      code: "HIS 201",
      title: "Health Records Management & ICD-11 Coding",
      titleSw: "Usimamizi wa Kumbukumbu za Afya na ICD-11",
      programmeId: progBySlug.get("health-information-science")?.id ?? null,
      programmeName: "Health Information Science",
      educationLevel: "Diploma (NTA Level 5)",
      curriculumAuthority: "NACTVET",
      subject: "Health Information Systems",
      academicYear: "Year 2",
      semester: "Semester 1",
      instructorName: "Droz Allied Health Faculty",
      description: "Core NACTVET-aligned module covering medical record life cycles, outpatient & inpatient filing, ICD-11 morbidity coding, DHIS2 reporting, and patient confidentiality.",
      learningOutcomes: [
        "Organize paper and electronic patient medical records safely under Tanzanian confidentiality standards.",
        "Assign accurate ICD-11 diagnostic codes from clinical discharge summaries.",
        "Validate monthly facility health indicators in DHIS2 reports."
      ],
      thumbnailKey: "health",
      isPremium: false,
      isPublished: true,
      isDemo: false
    },
    {
      slug: "cmt-104-clinical-assessment",
      code: "CMT 104",
      title: "Clinical History Taking & Physical Examination",
      titleSw: "Uchunguzi wa Awali wa Mgonjwa",
      programmeId: progBySlug.get("clinical-medicine")?.id ?? null,
      programmeName: "Clinical Medicine",
      educationLevel: "Diploma (NTA Level 4)",
      curriculumAuthority: "NACTVET",
      subject: "Clinical Skills",
      academicYear: "Year 1",
      semester: "Semester 2",
      instructorName: "Droz Clinical Medicine Faculty",
      description: "Systematic history taking, vital signs interpretation, respiratory & cardiovascular examination checklists, and ethical bedside communication.",
      learningOutcomes: [
        "Conduct structured medical history interviews in English and Kiswahili.",
        "Record and interpret vital signs accurately in outpatient settings.",
        "Document clinical findings clearly for differential diagnosis."
      ],
      thumbnailKey: "health",
      isPremium: false,
      isPublished: true,
      isDemo: false
    },
    {
      slug: "mth-f1-algebra-linear",
      code: "MTH F1",
      title: "O-Level Mathematics: Algebra & Linear Equations",
      titleSw: "Hisabati Kidato cha Kwanza: Aljebra",
      programmeId: progBySlug.get("o-level-secondary")?.id ?? null,
      programmeName: "O-Level Secondary Curriculum (Form I\u2013IV)",
      educationLevel: "O-Level (Form I\u2013IV)",
      curriculumAuthority: "NECTA",
      subject: "Mathematics",
      academicYear: "Form 1",
      semester: "Term 1 & 2",
      instructorName: "Mwl. Sarah Kessy",
      description: "Step-by-step NECTA Form 1 Mathematics coverage from algebraic terms and simplification to linear equations, word problems, and coordinate graphs.",
      learningOutcomes: [
        "Simplify multi-term algebraic expressions accurately.",
        "Solve one-variable and simultaneous linear equations step by step.",
        "Translate real-life Tanzanian commerce word problems into mathematical equations."
      ],
      thumbnailKey: "stem",
      isPremium: false,
      isPublished: true,
      isDemo: false
    },
    {
      slug: "csc-201-databases-web",
      code: "CSC 201",
      title: "Relational Databases & Modern Web Architecture",
      titleSw: "Hifadhidata na Ujenzi wa Tovuti",
      programmeId: progBySlug.get("bsc-computer-science")?.id ?? null,
      programmeName: "BSc Computer Science",
      educationLevel: "University (Bachelor)",
      curriculumAuthority: "TCU",
      subject: "Computer Science",
      academicYear: "Year 2",
      semester: "Semester 1",
      instructorName: "Eng. Ivan John Mwalongo",
      description: "Entity-relationship modeling, normalization (1NF to BCNF), PostgreSQL querying, REST API design, and TypeScript full-stack patterns.",
      learningOutcomes: [
        "Design normalized relational schemas in PostgreSQL.",
        "Write parameterized SQL queries with safe foreign-key joins.",
        "Deploy full-stack web APIs with role-based authorization."
      ],
      thumbnailKey: "computer",
      isPremium: false,
      isPublished: true,
      isDemo: false
    },
    {
      slug: "dca-101-practical-computing",
      code: "DCA 101",
      title: "Droz Computer Academy: Office, Excel & Digital Skills",
      titleSw: "Mafunzo ya Vitendo ya Kompyuta (Office & Excel)",
      programmeId: progBySlug.get("droz-computer-academy-prog")?.id ?? null,
      programmeName: "Droz Computer Training Academy",
      educationLevel: "Droz Computer Academy",
      curriculumAuthority: "Droz Practical Curriculum",
      subject: "Computer Training",
      academicYear: "2026 Cohort",
      semester: "3-Month Track",
      instructorName: "Ivan John Mwalongo",
      description: "Hands-on workplace mastery covering Windows file systems, professional Microsoft Word letters, Excel SUM/IF/VLOOKUP budgets, PowerPoint slides, and cyber safety.",
      learningOutcomes: [
        "Create formatted official letters, reports, and CVs in Microsoft Word.",
        "Build automated budgets and student grade sheets using Excel formulas.",
        "Practice safe browsing, email etiquette, and phishing defence."
      ],
      thumbnailKey: "computer",
      isPremium: true,
      packageId: "pkg-3-month",
      isPublished: true,
      isDemo: false
    }
  ]).returning();
  const courseBySlug = new Map(insertedCourses.map((c) => [c.slug, c]));
  const hisCourse = courseBySlug.get("his-201-health-records-coding");
  const mthCourse = courseBySlug.get("mth-f1-algebra-linear");
  const dcaCourse = courseBySlug.get("dca-101-practical-computing");
  const cscCourse = courseBySlug.get("csc-201-databases-web");
  const cmtCourse = courseBySlug.get("cmt-104-clinical-assessment");
  await db.insert(topics).values([
    {
      courseId: hisCourse.id,
      orderIndex: 1,
      chapterLabel: "Unit 1",
      title: "Medical Records Life Cycle & Confidentiality",
      summary: "Traces patient records from registration, indexing, active clinical filing, archiving, to legal retention schedules in Tanzanian hospitals.",
      objectives: [
        "Explain the 5 stages of the medical record life cycle.",
        "Apply terminal-digit filing and patient master index conventions.",
        "Protect patient privacy under clinical ethics guidelines."
      ],
      videoTitle: "Lecture 1: Inside a Hospital Health Records Registry",
      videoDuration: "18:40",
      audioTitle: "Audio Revision: Patient Privacy & Legal Retention",
      audioDuration: "09:15",
      practicalGuide: "Draft a Master Patient Index (MPI) template capturing MRN, full name, sex, date of birth, and next of kin."
    },
    {
      courseId: hisCourse.id,
      orderIndex: 2,
      chapterLabel: "Unit 2",
      title: "ICD-11 Morbidity & Mortality Coding Rules",
      summary: "Applies main-condition selection principles and ICD-11 stem/extension codes from real outpatient and ward discharge sheets.",
      objectives: [
        "Identify principal diagnosis vs comorbidities on discharge summaries.",
        "Navigate ICD-11 foundation chapters for infectious and maternal conditions."
      ],
      videoTitle: "Lecture 2: Selecting the Main Condition in ICD-11",
      videoDuration: "22:15",
      audioTitle: "Audio Summary: Common Coding Pitfalls",
      audioDuration: "11:00",
      practicalGuide: "Code 5 sample discharge summaries specifying primary condition and secondary complications."
    },
    {
      courseId: hisCourse.id,
      orderIndex: 3,
      chapterLabel: "Unit 3",
      title: "DHIS2 Monthly Summary & Bed Occupancy Indicators",
      summary: "Computes Average Length of Stay (ALOS), Bed Occupancy Rate (BOR), and validates MTUHA monthly tally sheets before digital entry.",
      objectives: [
        "Calculate BOR and ALOS accurately from ward census logs.",
        "Perform data quality checks for completeness and timeliness."
      ],
      videoTitle: "Lecture 3: Calculating Hospital Performance Indicators",
      videoDuration: "16:50",
      audioTitle: "Audio Drill: Formula Walkthrough for ALOS & BOR",
      audioDuration: "07:45",
      practicalGuide: "Use a spreadsheet to calculate monthly BOR for a 40-bed ward recording 960 inpatient days in June."
    },
    {
      courseId: mthCourse.id,
      orderIndex: 1,
      chapterLabel: "Chapter 1",
      title: "Variables, Coefficients & Like Terms",
      summary: "Introduces algebraic notation, grouping like terms, and evaluating expressions when numeric values are substituted.",
      objectives: [
        "Distinguish coefficients, variables, and constants.",
        "Collect like terms with positive and negative signs."
      ],
      videoTitle: "Lesson 1: Understanding Algebraic Terms",
      videoDuration: "11:20",
      audioTitle: "Quick Recap: Signs & Collecting Terms",
      audioDuration: "05:40",
      practicalGuide: "Simplify 10 mixed expressions in your exercise notebook."
    },
    {
      courseId: mthCourse.id,
      orderIndex: 2,
      chapterLabel: "Chapter 2",
      title: "Solving Linear Equations in One Unknown",
      summary: "Balances both sides of ax + b = c using inverse operations and verifies solutions by substitution.",
      objectives: [
        "Solve one-step and multi-step linear equations.",
        "Clear brackets and fractional coefficients safely."
      ],
      videoTitle: "Lesson 2: Balancing Linear Equations Step-by-Step",
      videoDuration: "12:45",
      audioTitle: "Audio Drill: Mental Inverse Operations",
      audioDuration: "06:15",
      practicalGuide: "Solve 8 NECTA-style linear equation problems and verify every answer."
    },
    {
      courseId: mthCourse.id,
      orderIndex: 3,
      chapterLabel: "Chapter 3",
      title: "Real-World Word Problems & Coordinate Lines",
      summary: "Converts everyday problems involving age, perimeter, and Tanzanian Shilling budgets into linear equations.",
      objectives: [
        "Define unknown variables cleanly from word sentences.",
        "Plot y = mx + c on a Cartesian grid."
      ],
      videoTitle: "Lesson 3: Translating Word Problems into Algebra",
      videoDuration: "14:10",
      audioTitle: "Story Mode: Algebra in Market Commerce",
      audioDuration: "07:10",
      practicalGuide: "Write and solve 3 real-life shopping budget equations."
    },
    {
      courseId: dcaCourse.id,
      orderIndex: 1,
      chapterLabel: "Module 1\u20135",
      title: "Windows OS, Typing Shortcuts & File Management",
      summary: "Hands-on hardware literacy, desktop navigation, organized folder hierarchies, and safe USB ejection & virus awareness.",
      objectives: [
        "Create nested project folders with clean naming conventions.",
        "Master Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, and Alt+Tab fluently."
      ],
      videoTitle: "Lab 1: Organizing Folders & Safe USB Practice",
      videoDuration: "16:00",
      audioTitle: "Audio Checklist: 15 Essential Keyboard Shortcuts",
      audioDuration: "06:50",
      practicalGuide: "Build a folder tree: DrozAcademy / 2026 / Word / Excel / Projects."
    },
    {
      courseId: dcaCourse.id,
      orderIndex: 2,
      chapterLabel: "Module 6\u20138",
      title: "Microsoft Word, Excel Formulas & PowerPoint",
      summary: "Official letter formatting in Word, SUM/AVERAGE/IF formulas in Excel, and clean visual slides in PowerPoint.",
      objectives: [
        "Format A4 documents with 1-inch margins, headers, and clean tables.",
        "Calculate totals, averages, and pass/fail formulas in Excel."
      ],
      videoTitle: "Lab 2: Building a Live Student Budget in Excel",
      videoDuration: "24:30",
      audioTitle: "Audio Walkthrough: Formatting Executive Letters",
      audioDuration: "08:20",
      practicalGuide: "Submit a formatted cover letter (.docx) and monthly expense table (.xlsx)."
    },
    {
      courseId: cscCourse.id,
      orderIndex: 1,
      chapterLabel: "Week 1\u20134",
      title: "Relational Schemas, Normal Forms & PostgreSQL",
      summary: "Designing normalized tables with primary keys, foreign keys, and parameterized SQL queries.",
      objectives: [
        "Convert unnormalized spreadsheets into 3NF database tables.",
        "Write JOIN queries and prevent SQL injection."
      ],
      videoTitle: "Lecture 1: Normalization from 1NF to 3NF",
      videoDuration: "21:10",
      audioTitle: "Audio Recap: Primary vs Foreign Keys",
      audioDuration: "08:05",
      practicalGuide: "Draw an ER diagram for a University Student Registration system."
    },
    {
      courseId: cmtCourse.id,
      orderIndex: 1,
      chapterLabel: "Unit 1",
      title: "Structured Patient History & Vital Signs",
      summary: "Taking presenting complaints, history of presenting illness, past medical/surgical history, and recording temperature, pulse, BP, and SpO2.",
      objectives: [
        "Elicit presenting complaints clearly with onset and duration.",
        "Identify normal adult ranges for respiratory rate and blood pressure."
      ],
      videoTitle: "Clinical Demo: Recording Complete Vital Signs",
      videoDuration: "17:20",
      audioTitle: "Bedside Communication Audio Guide",
      audioDuration: "07:30",
      practicalGuide: "Practice a 7-step vital signs log on a simulated case scenario."
    }
  ]);
  await db.insert(academyPackages).values([
    {
      code: "pkg-1-month",
      name: "1 Month Computer Essentials",
      durationMonths: 1,
      monthlyFee: 4e4,
      totalFee: 4e4,
      popular: false,
      features: [
        "Basic Computer Skills & Windows Desktop",
        "Microsoft Word Document Formatting",
        "Internet Browsing, Email & Cyber Hygiene",
        "Downloadable Practice Worksheets"
      ],
      description: "Foundational workplace computing for beginners.",
      learningMode: "Live Online (Google Meet) & Guided Self-Paced",
      isAvailable: true
    },
    {
      code: "pkg-3-month",
      name: "3 Months Practical Office & Data Track",
      durationMonths: 3,
      monthlyFee: 4e4,
      totalFee: 12e4,
      popular: true,
      features: [
        "Windows, MS Word, MS Excel (Formulas & Charts) & PowerPoint",
        "Cybersecurity, Email Etiquette & Safe File Handling",
        "Live Online Classes + Recorded Replay Archive",
        "Eligible for 3-Month Learning Satisfaction Guarantee Review",
        "Droz Completion Certificate (Admin Approved)"
      ],
      description: "Comprehensive 3-month office productivity and digital readiness programme.",
      learningMode: "Live Online + Recorded Lessons + Practical Assignments",
      isAvailable: true
    },
    {
      code: "pkg-6-month",
      name: "6 Months Tech Career & Developer Track",
      durationMonths: 6,
      monthlyFee: 4e4,
      totalFee: 24e4,
      popular: false,
      features: [
        "All Office Productivity + Graphic Design Basics",
        "Web Development (HTML, CSS, JavaScript)",
        "Database Management & Computer Maintenance",
        "Portfolio Projects & 1-on-1 Instructor Review",
        "Verified Droz Advanced Completion Certificate"
      ],
      description: "Full practical digital fluency from office tools to web coding and databases.",
      learningMode: "Hybrid Live Online & Instructor Mentorship",
      isAvailable: true
    }
  ]);
  await db.insert(liveClasses).values([
    {
      title: "Excel Formulas (SUM, AVERAGE, IF) Live Workshop",
      courseTitle: "Droz Computer Academy (DCA 101)",
      instructorName: "Ivan John Mwalongo",
      date: "Every Tuesday & Thursday",
      startTime: "19:00 EAT",
      endTime: "20:30 EAT",
      provider: "Google Meet",
      meetingUrl: "https://meet.google.com/droz-computer-lab",
      status: "scheduled",
      requiresPaidEntitlement: true,
      packageId: "pkg-3-month"
    }
  ]);
  await db.insert(courseAnnouncements).values([
    {
      courseId: dcaCourse.id,
      title: "CRDB Bank Enrollment Verification Notice",
      body: "Computer Academy classes unlock automatically once your CRDB transfer slip is verified by Ivan John Mwalongo.",
      authorName: "Droz Computer Academy Admin"
    }
  ]);
  await db.insert(notifications).values([
    {
      title: "Welcome to Droz Learning",
      message: "Explore Baby Class through University & Diploma programmes, or enter a Virtual Lecture Room to study.",
      type: "system",
      isRead: false
    }
  ]);
  await db.insert(platformSettings).values([
    {
      key: "payment_providers",
      valueJson: {
        crdbBank: {
          enabled: true,
          status: "active_manual_verification",
          bankName: "CRDB Bank",
          accountNumber: "0152955268300",
          accountHolder: "Ivan John Mwalongo",
          currency: "TZS"
        },
        mobileMoney: {
          enabled: false,
          status: "integration_ready_not_activated",
          providers: ["M-Pesa", "Tigo Pesa (Mixx by Yas)", "Airtel Money", "Halopesa"],
          note: "Webhook verification endpoints ready; requires merchant API credentials to activate automated STK push."
        },
        cardGateway: {
          enabled: false,
          status: "integration_ready_not_activated",
          providers: ["Visa / Mastercard (Selcom / Flutterwave)"],
          note: "Raw card details are never stored on Droz Learning servers."
        }
      }
    },
    {
      key: "academy_guarantee_policy",
      valueJson: {
        qualifyingPackageCode: "pkg-3-month",
        minimumAttendancePercent: 75,
        minimumPracticalsCompleted: 4,
        allowExceptionalCircumstances: true,
        summary: "3-Month Computer Training learners who complete required practicals and attend scheduled support yet do not achieve core competencies may request an instructor reassessment or full fee review."
      }
    }
  ]);
}

// src/middleware/auth.ts
import crypto from "node:crypto";
import { eq } from "drizzle-orm";

// src/lib/firebase-admin.ts
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "elevated-field-6w532",
  appId: "1:436450001228:web:d6827f5e3f0e3ff85f8fe9",
  apiKey: "AIzaSyBJAxizHrhO0BoEzPJnQsUka_uF_pJMAqc",
  authDomain: "elevated-field-6w532.firebaseapp.com",
  storageBucket: "elevated-field-6w532.firebasestorage.app",
  messagingSenderId: "436450001228",
  measurementId: "",
  oAuthClientId: "436450001228-vedeqpcqc58hk4a4gidaad5jc1010uj8.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// src/lib/firebase-admin.ts
var adminApp = getApps().length ? getApp() : initializeApp({
  projectId: firebase_applet_config_default.projectId
});
var adminAuth = getAuth(adminApp);

// src/middleware/auth.ts
var SESSION_SECRET = process.env["SESSION_SECRET"] || crypto.randomBytes(32).toString("hex");
var SUPER_ADMIN_EMAILS = ["drozenplatin@gmail.com"];
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}
function signSessionToken(uid, email) {
  const payload = {
    uid,
    email,
    exp: Date.now() + 1e3 * 60 * 60 * 24 * 7
    // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `droz.${encoded}.${sig}`;
}
function verifySessionToken(token) {
  if (!token.startsWith("droz.")) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    );
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}
async function resolveBearerUser(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;
  if (token.startsWith("droz.")) {
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const rows = await db.select().from(users).where(eq(users.uid, payload.uid)).limit(1);
    const found = rows[0];
    if (!found) return null;
    if (SUPER_ADMIN_EMAILS.includes(found.email.toLowerCase()) && found.role !== "super_admin") {
      const updated = await db.update(users).set({ role: "super_admin", emailVerified: true }).where(eq(users.id, found.id)).returning();
      return updated[0];
    }
    return found;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email ?? `${decoded.uid}@droz.local`).toLowerCase();
    const isOwner = SUPER_ADMIN_EMAILS.includes(email);
    const existing = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (existing[0]) {
      if (isOwner && existing[0].role !== "super_admin") {
        const updated = await db.update(users).set({ role: "super_admin", emailVerified: true }).where(eq(users.id, existing[0].id)).returning();
        return updated[0];
      }
      return existing[0];
    }
    const inserted = await db.insert(users).values({
      uid: decoded.uid,
      email,
      fullName: decoded.name || email.split("@")[0] || "Droz Learner",
      role: isOwner ? "super_admin" : "student",
      emailVerified: Boolean(decoded.email_verified ?? true),
      avatarUrl: decoded.picture || null
    }).onConflictDoUpdate({
      target: users.email,
      set: {
        uid: decoded.uid,
        emailVerified: true,
        ...isOwner ? { role: "super_admin" } : {}
      }
    }).returning();
    return inserted[0];
  } catch (err) {
    console.error("Token verification failed:", err);
    return null;
  }
}
var optionalAuth = async (req, _res, next) => {
  try {
    const user = await resolveBearerUser(req.headers.authorization);
    if (user) {
      req.authUser = user;
    }
  } catch (err) {
    console.error("Optional auth lookup error:", err);
  }
  next();
};
var requireAuth = async (req, res, next) => {
  try {
    const user = await resolveBearerUser(req.headers.authorization);
    if (!user) {
      res.status(401).json({ error: "Authentication required. Please sign in." });
      return;
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error("Auth verification error:", err);
    res.status(401).json({ error: "Unauthorized session." });
  }
};
var requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.authUser) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(" or ")}.`
      });
      return;
    }
    next();
  };
};

// server.ts
dotenv.config({ path: [".env.local", ".env"] });
var PORT = Number(process.env["PORT"] || 3e3);
var UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
var ALLOWED_EXTS = /* @__PURE__ */ new Set([".pdf", ".docx", ".pptx", ".txt"]);
var ALLOWED_MIMES = /* @__PURE__ */ new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "application/octet-stream"
]);
var uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);
    cb(null, `${Date.now()}-${crypto2.randomBytes(4).toString("hex")}-${safeBase}${ext}`);
  }
});
var uploadMiddleware = multer({
  storage: uploadStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  // 50 MB full document preservation
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(new Error("Unsupported file format. Allowed: PDF, DOCX, PPTX, TXT."));
      return;
    }
    cb(null, true);
  }
});
var rateBuckets = /* @__PURE__ */ new Map();
function checkRateLimit(key, maxRequests, windowMs) {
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
function chunkDocumentForRetrieval(text2, query) {
  const normalized = text2.trim();
  if (!normalized) return [];
  const sections = normalized.split(/\n(?=#{1,3}\s|\d+\.\s)/g);
  const chunks = [];
  for (const sec of sections) {
    if (sec.length <= 1600) {
      chunks.push(sec);
    } else {
      for (let i = 0; i < sec.length; i += 1400) {
        chunks.push(sec.slice(i, i + 1600));
      }
    }
  }
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return chunks.map((excerpt, idx) => {
    const lower = excerpt.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (lower.includes(term)) score += 1;
    }
    return { index: idx + 1, excerpt, score };
  }).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, 6);
}
function formatByteSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function sanitizeUser(u) {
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
    reminderPreferences: u.reminderPreferences
  };
}
function getGeminiClient() {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
async function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "4mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "droz-learning" });
  });
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send("User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n");
  });
  app.get("/sitemap.xml", (_req, res) => {
    const baseUrl = process.env["APP_URL"] || "https://drozlearning.local";
    const routes = ["/", "/courses", "/notes", "/computer-academy", "/about", "/contact", "/privacy", "/terms"];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`).join("\n")}
</urlset>`;
    res.type("application/xml").send(xml);
  });
  app.post("/api/auth/register", async (req, res) => {
    try {
      const ip = req.ip || "unknown";
      if (!checkRateLimit(`reg:${ip}`, 20, 6e4)) {
        res.status(429).json({ error: "Too many registration requests. Please wait a minute." });
        return;
      }
      const {
        fullName,
        email,
        password,
        country = "Tanzania",
        preferredLanguage = "EN",
        educationLevel = "O-Level Secondary (Form 1\u20134)",
        institutionName = "National Secondary Track (TIE / NECTA)",
        programmeName = "O-Level Secondary Curriculum (Form I\u2013IV)",
        academicYear = "Form 1"
      } = req.body ?? {};
      if (!fullName || !email || !password || String(password).length < 6) {
        res.status(400).json({ error: "Full name, valid email, and password (6+ characters) are required." });
        return;
      }
      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = await db.select().from(users).where(eq2(users.email, normalizedEmail)).limit(1);
      if (existing[0]) {
        res.status(409).json({ error: "An account with this email already exists. Please sign in." });
        return;
      }
      const uid = `local-${crypto2.randomUUID()}`;
      const isOwner = SUPER_ADMIN_EMAILS.includes(normalizedEmail);
      const verificationToken = crypto2.randomBytes(16).toString("hex");
      const inserted = await db.insert(users).values({
        uid,
        email: normalizedEmail,
        passwordHash: hashPassword(String(password)),
        fullName: String(fullName).trim(),
        role: isOwner ? "super_admin" : "student",
        country: String(country),
        preferredLanguage: String(preferredLanguage),
        educationLevel: String(educationLevel),
        institutionName: String(institutionName),
        programmeName: String(programmeName),
        academicYear: String(academicYear),
        emailVerified: isOwner,
        verificationToken
      }).returning();
      const createdUser = inserted[0];
      const token = signSessionToken(createdUser.uid, createdUser.email);
      await db.insert(notifications).values({
        userId: createdUser.id,
        title: "Welcome to Droz Learning",
        message: `Your account is ready (${createdUser.programmeName}). Verify your email inside Settings when convenient.`,
        type: "system",
        isRead: false
      });
      res.status(201).json({
        token,
        user: sanitizeUser(createdUser),
        verificationToken
        // Returned cleanly so learner can verify immediately in dev/preview without SMTP
      });
    } catch (err) {
      console.error("Registration error:", err);
      res.status(500).json({ error: "Registration failed. Please try again." });
    }
  });
  app.post("/api/auth/login", async (req, res) => {
    try {
      const ip = req.ip || "unknown";
      if (!checkRateLimit(`login:${ip}`, 30, 6e4)) {
        res.status(429).json({ error: "Too many login attempts. Please wait a minute." });
        return;
      }
      const { email, password } = req.body ?? {};
      if (!email || !password) {
        res.status(400).json({ error: "Email and password are required." });
        return;
      }
      const normalizedEmail = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq2(users.email, normalizedEmail)).limit(1);
      let found = rows[0];
      if (!found) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }
      if (!found.passwordHash) {
        res.status(401).json({
          error: 'This account uses Google Sign-In. Click "Continue with Google" or use "Forgot password?" to set an email password.'
        });
        return;
      }
      if (!verifyPassword(String(password), found.passwordHash)) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }
      if (SUPER_ADMIN_EMAILS.includes(normalizedEmail) && found.role !== "super_admin") {
        const promoted = await db.update(users).set({ role: "super_admin", emailVerified: true }).where(eq2(users.id, found.id)).returning();
        found = promoted[0];
      }
      const token = signSessionToken(found.uid, found.email);
      res.json({ token, user: sanitizeUser(found) });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Login failed. Please try again." });
    }
  });
  app.post("/api/auth/google", requireAuth, async (req, res) => {
    try {
      const userId = req.authUser.id;
      const rows = await db.select().from(users).where(eq2(users.id, userId)).limit(1);
      res.json({ user: sanitizeUser(rows[0]) });
    } catch (err) {
      console.error("Google sync error:", err);
      res.status(500).json({ error: "Failed to sync account." });
    }
  });
  app.post("/api/auth/verify-email", requireAuth, async (req, res) => {
    try {
      const updated = await db.update(users).set({ emailVerified: true, verificationToken: null, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(users.id, req.authUser.id)).returning();
      res.json({ user: sanitizeUser(updated[0]) });
    } catch (err) {
      console.error("Email verify error:", err);
      res.status(500).json({ error: "Verification failed." });
    }
  });
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body ?? {};
      if (!email) {
        res.status(400).json({ error: "Email is required." });
        return;
      }
      const normalized = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq2(users.email, normalized)).limit(1);
      if (!rows[0]) {
        res.json({
          message: "If an account matches this email, password reset instructions have been prepared."
        });
        return;
      }
      const resetCode = crypto2.randomBytes(4).toString("hex").toUpperCase();
      const expires = new Date(Date.now() + 30 * 60 * 1e3);
      await db.update(users).set({ resetToken: resetCode, resetTokenExpiresAt: expires }).where(eq2(users.id, rows[0].id));
      res.json({
        message: "Password reset code generated. Enter it below to choose a new password.",
        previewResetCode: resetCode
        // Preview helper since transactional SMTP is not configured
      });
    } catch (err) {
      console.error("Forgot password error:", err);
      res.status(500).json({ error: "Could not start password reset." });
    }
  });
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email, resetCode, newPassword } = req.body ?? {};
      if (!email || !resetCode || !newPassword || String(newPassword).length < 6) {
        res.status(400).json({ error: "Email, reset code, and a 6+ character password are required." });
        return;
      }
      const normalized = String(email).trim().toLowerCase();
      const rows = await db.select().from(users).where(eq2(users.email, normalized)).limit(1);
      const user = rows[0];
      if (!user || !user.resetToken || user.resetToken !== String(resetCode).trim().toUpperCase() || !user.resetTokenExpiresAt || user.resetTokenExpiresAt < /* @__PURE__ */ new Date()) {
        res.status(400).json({ error: "Invalid or expired reset code." });
        return;
      }
      await db.update(users).set({
        passwordHash: hashPassword(String(newPassword)),
        resetToken: null,
        resetTokenExpiresAt: null,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq2(users.id, user.id));
      res.json({ message: "Password updated successfully. You may now sign in." });
    } catch (err) {
      console.error("Reset password error:", err);
      res.status(500).json({ error: "Password reset failed." });
    }
  });
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const rows = await db.select().from(users).where(eq2(users.id, req.authUser.id)).limit(1);
      res.json({ user: sanitizeUser(rows[0]) });
    } catch (err) {
      console.error("Profile fetch error:", err);
      res.status(500).json({ error: "Unable to load profile." });
    }
  });
  app.patch("/api/auth/me", requireAuth, async (req, res) => {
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
        reminderPreferences
      } = req.body ?? {};
      const rows = await db.select().from(users).where(eq2(users.id, req.authUser.id)).limit(1);
      const cur = rows[0];
      const updated = await db.update(users).set({
        fullName: fullName ? String(fullName) : cur.fullName,
        country: country ? String(country) : cur.country,
        preferredLanguage: preferredLanguage ? String(preferredLanguage) : cur.preferredLanguage,
        educationLevel: educationLevel ? String(educationLevel) : cur.educationLevel,
        institutionName: institutionName ? String(institutionName) : cur.institutionName,
        programmeName: programmeName ? String(programmeName) : cur.programmeName,
        academicYear: academicYear ? String(academicYear) : cur.academicYear,
        avatarUrl: avatarUrl !== void 0 ? avatarUrl ? String(avatarUrl) : null : cur.avatarUrl,
        weeklyGoalHours: typeof weeklyGoalHours === "number" ? Math.max(1, Math.min(80, weeklyGoalHours)) : cur.weeklyGoalHours,
        studiedMinutesThisWeek: typeof studiedMinutesThisWeek === "number" ? Math.max(0, studiedMinutesThisWeek) : cur.studiedMinutesThisWeek,
        reminderPreferences: reminderPreferences ?? cur.reminderPreferences,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq2(users.id, cur.id)).returning();
      res.json({ user: sanitizeUser(updated[0]) });
    } catch (err) {
      console.error("Profile update error:", err);
      res.status(500).json({ error: "Unable to update profile." });
    }
  });
  app.get("/api/bootstrap", optionalAuth, async (req, res) => {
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
        assessmentsList
      ] = await Promise.all([
        db.select().from(educationLevels).where(eq2(educationLevels.isArchived, false)).orderBy(educationLevels.sortOrder),
        db.select().from(institutions),
        db.select().from(programmes).where(eq2(programmes.isArchived, false)),
        db.select().from(courses).where(eq2(courses.isPublished, true)),
        db.select().from(topics).orderBy(topics.orderIndex),
        db.select().from(notesResources).orderBy(desc(notesResources.createdAt)),
        db.select().from(academyPackages),
        db.select().from(liveClasses),
        db.select().from(courseAnnouncements).orderBy(desc(courseAnnouncements.createdAt)),
        db.select().from(platformSettings),
        db.select().from(assessments)
      ]);
      let userSection = {
        user: null,
        enrollments: [],
        lessonProgress: [],
        submissions: [],
        payments: [],
        entitlements: [],
        refundRequests: [],
        certificates: [],
        notifications: []
      };
      if (req.authUser) {
        const uid = req.authUser.id;
        const isAdmin = ["super_admin", "admin"].includes(req.authUser.role);
        const [
          dbUserRows,
          userEnrollments,
          userProgress,
          userSubmissions,
          userPayments,
          userEntitlements,
          userRefunds,
          userCerts,
          userNotifications
        ] = await Promise.all([
          db.select().from(users).where(eq2(users.id, uid)).limit(1),
          db.select().from(enrollments).where(eq2(enrollments.userId, uid)),
          db.select().from(lessonProgress).where(eq2(lessonProgress.userId, uid)),
          isAdmin ? db.select().from(assessmentSubmissions).orderBy(desc(assessmentSubmissions.submittedAt)) : db.select().from(assessmentSubmissions).where(eq2(assessmentSubmissions.userId, uid)),
          isAdmin ? db.select().from(payments).orderBy(desc(payments.createdAt)) : db.select().from(payments).where(eq2(payments.userId, uid)).orderBy(desc(payments.createdAt)),
          db.select().from(entitlements).where(eq2(entitlements.userId, uid)),
          isAdmin ? db.select().from(refundRequests).orderBy(desc(refundRequests.submittedAt)) : db.select().from(refundRequests).where(eq2(refundRequests.userId, uid)),
          db.select().from(certificates).where(eq2(certificates.userId, uid)),
          db.select().from(notifications).where(or(eq2(notifications.userId, uid), sql`${notifications.userId} IS NULL`)).orderBy(desc(notifications.createdAt))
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
          notifications: userNotifications
        };
      } else {
        const publicNotifs = await db.select().from(notifications).where(sql`${notifications.userId} IS NULL`).orderBy(desc(notifications.createdAt)).limit(6);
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
        ...userSection
      });
    } catch (err) {
      console.error("Bootstrap query failed:", err);
      res.status(500).json({ error: "Unable to load platform catalog right now." });
    }
  });
  app.get("/api/courses/:id/room", optionalAuth, async (req, res) => {
    try {
      const courseId = Number(req.params.id);
      if (!Number.isFinite(courseId)) {
        res.status(400).json({ error: "Invalid course ID." });
        return;
      }
      const [courseRows, courseTopics, courseNotes, courseAssessments, courseChats, courseAnns] = await Promise.all([
        db.select().from(courses).where(eq2(courses.id, courseId)).limit(1),
        db.select().from(topics).where(eq2(topics.courseId, courseId)).orderBy(topics.orderIndex),
        db.select().from(notesResources).where(eq2(notesResources.courseId, courseId)),
        db.select().from(assessments).where(eq2(assessments.courseId, courseId)),
        db.select().from(lectureDiscussions).where(eq2(lectureDiscussions.courseId, courseId)).orderBy(lectureDiscussions.createdAt),
        db.select().from(courseAnnouncements).where(eq2(courseAnnouncements.courseId, courseId)).orderBy(desc(courseAnnouncements.createdAt))
      ]);
      if (!courseRows[0]) {
        res.status(404).json({ error: "Course lecture room not found." });
        return;
      }
      let enrollment = null;
      let progressRows = [];
      let submissionsRows = [];
      if (req.authUser) {
        const [enr, prog, subs] = await Promise.all([
          db.select().from(enrollments).where(and(eq2(enrollments.userId, req.authUser.id), eq2(enrollments.courseId, courseId))).limit(1),
          db.select().from(lessonProgress).where(and(eq2(lessonProgress.userId, req.authUser.id), eq2(lessonProgress.courseId, courseId))),
          db.select().from(assessmentSubmissions).where(eq2(assessmentSubmissions.userId, req.authUser.id))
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
        submissions: submissionsRows
      });
    } catch (err) {
      console.error("Lecture room load failed:", err);
      res.status(500).json({ error: "Failed to load virtual lecture room." });
    }
  });
  app.post("/api/courses/:id/enroll", requireAuth, async (req, res) => {
    try {
      const courseId = Number(req.params.id);
      const courseRows = await db.select().from(courses).where(eq2(courses.id, courseId)).limit(1);
      if (!courseRows[0]) {
        res.status(404).json({ error: "Course not found." });
        return;
      }
      if (courseRows[0].isPremium) {
        const activeEnt = await db.select().from(entitlements).where(
          and(
            eq2(entitlements.userId, req.authUser.id),
            eq2(entitlements.status, "active")
          )
        );
        const now = /* @__PURE__ */ new Date();
        const hasValid = activeEnt.some(
          (e) => e.expiresAt > now && (!courseRows[0].packageId || e.packageId === courseRows[0].packageId)
        );
        if (!hasValid && !["super_admin", "admin"].includes(req.authUser.role)) {
          res.status(402).json({
            error: "Verified Computer Training payment is required to unlock this course.",
            requiresPayment: true,
            packageId: courseRows[0].packageId || "pkg-3-month"
          });
          return;
        }
      }
      const existing = await db.select().from(enrollments).where(and(eq2(enrollments.userId, req.authUser.id), eq2(enrollments.courseId, courseId))).limit(1);
      if (existing[0]) {
        res.json({ enrollment: existing[0] });
        return;
      }
      const inserted = await db.insert(enrollments).values({
        userId: req.authUser.id,
        courseId,
        status: "active"
      }).returning();
      res.status(201).json({ enrollment: inserted[0] });
    } catch (err) {
      console.error("Enroll error:", err);
      res.status(500).json({ error: "Failed to enroll in course." });
    }
  });
  app.patch("/api/courses/:id/progress", requireAuth, async (req, res) => {
    try {
      const courseId = Number(req.params.id);
      const { topicId, completed, lastNoteId, lastScrollPercent } = req.body ?? {};
      const uid = req.authUser.id;
      const existingEnr = await db.select().from(enrollments).where(and(eq2(enrollments.userId, uid), eq2(enrollments.courseId, courseId))).limit(1);
      if (existingEnr[0]) {
        await db.update(enrollments).set({
          lastTopicId: typeof topicId === "number" ? topicId : existingEnr[0].lastTopicId,
          lastNoteId: typeof lastNoteId === "number" ? lastNoteId : existingEnr[0].lastNoteId,
          lastScrollPercent: typeof lastScrollPercent === "number" ? lastScrollPercent : existingEnr[0].lastScrollPercent,
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq2(enrollments.id, existingEnr[0].id));
      } else {
        await db.insert(enrollments).values({
          userId: uid,
          courseId,
          lastTopicId: typeof topicId === "number" ? topicId : null,
          lastNoteId: typeof lastNoteId === "number" ? lastNoteId : null,
          lastScrollPercent: typeof lastScrollPercent === "number" ? lastScrollPercent : 0
        });
      }
      if (typeof topicId === "number" && typeof completed === "boolean") {
        const existingProg = await db.select().from(lessonProgress).where(
          and(
            eq2(lessonProgress.userId, uid),
            eq2(lessonProgress.courseId, courseId),
            eq2(lessonProgress.topicId, topicId)
          )
        ).limit(1);
        if (existingProg[0]) {
          await db.update(lessonProgress).set({ completed, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(lessonProgress.id, existingProg[0].id));
        } else {
          await db.insert(lessonProgress).values({
            userId: uid,
            courseId,
            topicId,
            completed
          });
        }
      }
      const progressRows = await db.select().from(lessonProgress).where(and(eq2(lessonProgress.userId, uid), eq2(lessonProgress.courseId, courseId)));
      res.json({ lessonProgress: progressRows });
    } catch (err) {
      console.error("Progress save error:", err);
      res.status(500).json({ error: "Unable to save progress." });
    }
  });
  app.post("/api/courses/:id/discussions", requireAuth, async (req, res) => {
    try {
      const courseId = Number(req.params.id);
      const { message, parentId } = req.body ?? {};
      if (!message || String(message).trim().length < 2) {
        res.status(400).json({ error: "Discussion message cannot be empty." });
        return;
      }
      const inserted = await db.insert(lectureDiscussions).values({
        courseId,
        userId: req.authUser.id,
        authorName: req.authUser.fullName,
        authorRole: req.authUser.role,
        message: String(message).trim().slice(0, 2e3),
        parentId: typeof parentId === "number" ? parentId : null
      }).returning();
      res.status(201).json({ discussion: inserted[0] });
    } catch (err) {
      console.error("Discussion post error:", err);
      res.status(500).json({ error: "Failed to post discussion message." });
    }
  });
  app.post(
    "/api/notes/upload",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager", "lecturer"]),
    (req, res, next) => {
      uploadMiddleware.single("file")(req, res, (err) => {
        if (err) {
          const msg = err instanceof Error ? err.message : "File upload validation error.";
          res.status(400).json({ error: msg });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      try {
        const {
          title,
          educationLevel = "Certificate & Diploma Colleges",
          curriculum = "NACTVET",
          institution = "Allied Health & Technical Colleges (NACTVET)",
          programmeName = "Health Information Science",
          courseId,
          courseCode = "HIS-201",
          subject = "Health Information Science",
          academicYear = "Year 1",
          semester = "Semester 1",
          topic = "Lecture Notes",
          resourceKind = "notes",
          language = "EN",
          accessLevel = "public",
          description = "",
          content = "",
          pageCount = 1
        } = req.body ?? {};
        if (!title) {
          res.status(400).json({ error: "Document title is required." });
          return;
        }
        const normalizedKind = String(resourceKind).toLowerCase() === "summary" ? "summary" : "notes";
        const file = req.file;
        const ext = file ? path.extname(file.originalname).replace(".", "").toUpperCase() : "PDF";
        const fileType = ["PDF", "DOCX", "PPTX", "TXT"].includes(ext) ? ext : "PDF";
        let extractedText = String(content || "").trim();
        if (!extractedText && file && fileType === "TXT") {
          extractedText = fs.readFileSync(file.path, "utf8");
        }
        if (!extractedText) {
          extractedText = `# ${title}
Type: ${normalizedKind === "summary" ? "Course Revision Summary" : "Complete Lecture Notes"}
Uploaded file: ${file?.originalname || "Resource"}
Subject: ${subject} (${educationLevel})
Programme: ${programmeName}

${description}`;
        }
        const fileSizeBytes = file ? file.size : Buffer.byteLength(extractedText, "utf8");
        const slug = `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48)}-${Date.now().toString(36)}`;
        const inserted = await db.insert(notesResources).values({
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
          mimeType: file ? file.mimetype : "text/plain",
          fileSizeBytes,
          fileSizeDisplay: formatByteSize(fileSizeBytes),
          pageCount: Math.max(1, Number(pageCount) || 1),
          accessLevel: String(accessLevel),
          authorName: req.authUser.fullName,
          description: String(
            description || `${normalizedKind === "summary" ? "Revision Summary" : "Full Lecture Notes"} \u2014 ${subject} (${programmeName})`
          ),
          content: extractedText,
          isDemo: false
        }).returning();
        await db.insert(notifications).values({
          title: `New ${normalizedKind === "summary" ? "Summary" : "Notes"}: ${inserted[0].title}`,
          message: `${inserted[0].programmeName} (${inserted[0].courseCode}) published by ${req.authUser.fullName}.`,
          type: "notes",
          isRead: false
        });
        res.status(201).json({ note: inserted[0] });
      } catch (err) {
        console.error("Upload note error:", err);
        res.status(500).json({ error: "Failed to store uploaded learning resource." });
      }
    }
  );
  app.delete(
    "/api/admin/notes/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager"]),
    async (req, res) => {
      try {
        const noteId = Number(req.params.id);
        const rows = await db.select().from(notesResources).where(eq2(notesResources.id, noteId)).limit(1);
        const note = rows[0];
        if (!note) {
          res.status(404).json({ error: "Resource not found." });
          return;
        }
        if (note.storedFilePath) {
          const resolved = path.resolve(UPLOAD_DIR, note.storedFilePath);
          if (resolved.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
        }
        await db.delete(notesResources).where(eq2(notesResources.id, noteId));
        res.json({ deletedId: noteId });
      } catch (err) {
        console.error("Delete note error:", err);
        res.status(500).json({ error: "Failed to delete resource." });
      }
    }
  );
  app.get("/api/notes/:id/file", optionalAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        res.status(400).json({ error: "Invalid note ID." });
        return;
      }
      const rows = await db.select().from(notesResources).where(eq2(notesResources.id, id)).limit(1);
      const note = rows[0];
      if (!note) {
        res.status(404).json({ error: "Note not found." });
        return;
      }
      if (note.accessLevel === "enrolled" && !req.authUser) {
        res.status(401).json({ error: "Sign in required to download enrolled-only material." });
        return;
      }
      if (note.accessLevel === "premium") {
        if (!req.authUser) {
          res.status(401).json({ error: "Sign in and active Computer Academy access required." });
          return;
        }
        const isStaff = ["super_admin", "admin", "content_manager", "lecturer"].includes(req.authUser.role);
        if (!isStaff) {
          const activeEnts = await db.select().from(entitlements).where(and(eq2(entitlements.userId, req.authUser.id), eq2(entitlements.status, "active")));
          const now = /* @__PURE__ */ new Date();
          const hasAccess = activeEnts.some((e) => e.expiresAt > now);
          if (!hasAccess) {
            res.status(403).json({
              error: "Premium access required. Pending payments do not grant downloads until verified."
            });
            return;
          }
        }
      }
      const mode = req.query.mode === "inline" ? "inline" : "attachment";
      if (mode === "attachment") {
        await db.update(notesResources).set({ downloadsCount: note.downloadsCount + 1 }).where(eq2(notesResources.id, note.id));
      }
      if (note.storedFilePath) {
        const resolvedPath = path.resolve(UPLOAD_DIR, note.storedFilePath);
        if (resolvedPath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolvedPath)) {
          const filename = note.originalFileName || `${note.slug}.${note.fileType.toLowerCase()}`;
          res.setHeader("Content-Type", note.mimeType || "application/octet-stream");
          res.setHeader("Content-Disposition", `${mode}; filename="${filename.replace(/"/g, "")}"`);
          fs.createReadStream(resolvedPath).pipe(res);
          return;
        }
      }
      const safeName = `${note.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${note.fileType.toLowerCase() === "pdf" ? "txt" : note.fileType.toLowerCase()}`;
      const body = `DROZ LEARNING \u2014 COMPLETE STUDY RESOURCE
Title: ${note.title}
Level: ${note.educationLevel}
Programme: ${note.programmeName}
Course Code: ${note.courseCode}
Author: ${note.authorName}
------------------------------------------------------------

${note.content}`;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Disposition", `${mode}; filename="${safeName}"`);
      res.send(body);
    } catch (err) {
      console.error("Note file fetch error:", err);
      res.status(500).json({ error: "Unable to retrieve file." });
    }
  });
  app.post("/api/assessments/:id/submit", requireAuth, async (req, res) => {
    try {
      const assessmentId = Number(req.params.id);
      const { answers = {} } = req.body ?? {};
      const rows = await db.select().from(assessments).where(eq2(assessments.id, assessmentId)).limit(1);
      const assessment = rows[0];
      if (!assessment) {
        res.status(404).json({ error: "Assessment not found." });
        return;
      }
      let objectiveScore = 0;
      let maxScore = 0;
      let needsManualReview = false;
      for (const q of assessment.questionsJson) {
        maxScore += q.points || 10;
        const userAns = answers[q.id];
        if (q.type === "mcq" || q.type === "true_false") {
          if (userAns !== void 0 && String(userAns) === String(q.correctAnswer)) {
            objectiveScore += q.points || 10;
          }
        } else {
          needsManualReview = true;
        }
      }
      const inserted = await db.insert(assessmentSubmissions).values({
        assessmentId,
        userId: req.authUser.id,
        answersJson: answers,
        objectiveScore,
        manualScore: 0,
        totalScore: objectiveScore,
        maxScore: Math.max(1, maxScore),
        status: needsManualReview ? "submitted" : "graded",
        lecturerFeedback: needsManualReview ? "Objective items scored automatically. Written responses await lecturer review." : "Auto-graded upon submission.",
        gradedAt: needsManualReview ? null : /* @__PURE__ */ new Date()
      }).returning();
      res.status(201).json({ submission: inserted[0] });
    } catch (err) {
      console.error("Assessment submit error:", err);
      res.status(500).json({ error: "Failed to submit assessment." });
    }
  });
  app.post(
    "/api/assessments/submissions/:id/grade",
    requireAuth,
    requireRole(["super_admin", "admin", "lecturer"]),
    async (req, res) => {
      try {
        const subId = Number(req.params.id);
        const { manualScore = 0, feedback = "" } = req.body ?? {};
        const rows = await db.select().from(assessmentSubmissions).where(eq2(assessmentSubmissions.id, subId)).limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: "Submission not found." });
          return;
        }
        const safeManual = Math.max(0, Math.min(rows[0].maxScore, Number(manualScore) || 0));
        const total = Math.min(rows[0].maxScore, rows[0].objectiveScore + safeManual);
        const updated = await db.update(assessmentSubmissions).set({
          manualScore: safeManual,
          totalScore: total,
          status: "graded",
          lecturerFeedback: String(feedback),
          gradedBy: req.authUser.fullName,
          gradedAt: /* @__PURE__ */ new Date()
        }).where(eq2(assessmentSubmissions.id, subId)).returning();
        res.json({ submission: updated[0] });
      } catch (err) {
        console.error("Grading error:", err);
        res.status(500).json({ error: "Failed to grade submission." });
      }
    }
  );
  app.post("/api/ai/assistant", optionalAuth, async (req, res) => {
    try {
      const clientKey = req.authUser ? `user:${req.authUser.id}` : `ip:${req.ip || "anon"}`;
      if (!checkRateLimit(`ai:${clientKey}`, 20, 6e4)) {
        res.status(429).json({
          error: "AI Assistant rate limit reached. Please wait a minute before asking again."
        });
        return;
      }
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "AI Learning Assistant requires GEMINI_API_KEY in Settings > Secrets. Add your Gemini API key to activate server-side study assistance."
        });
        return;
      }
      const {
        mode = "explain",
        // explain | summarize | flashcards | study_plan | document_qa
        question = "",
        noteId,
        courseTitle = "",
        language = "EN"
      } = req.body ?? {};
      if (!question && mode !== "summarize" && mode !== "flashcards") {
        res.status(400).json({ error: "Please enter a study question or topic." });
        return;
      }
      let sourceContext = "";
      let sourceTitle = "";
      if (noteId) {
        const noteRows = await db.select().from(notesResources).where(eq2(notesResources.id, Number(noteId))).limit(1);
        if (noteRows[0]) {
          sourceTitle = `${noteRows[0].title} (${noteRows[0].courseCode})`;
          const matchedChunks = chunkDocumentForRetrieval(
            noteRows[0].content,
            String(question || mode)
          );
          sourceContext = matchedChunks.map((c) => `[Source Chunk ${c.index}]
${c.excerpt}`).join("\n\n---\n\n");
        }
      }
      const langNote = language === "SW" ? "Respond clearly in Kiswahili (with standard academic terms kept clear in English/Kiswahili)." : "Respond clearly in accessible academic English.";
      const systemInstruction = [
        "You are the Droz Learning Academic Assistant.",
        langNote,
        "Strict accuracy rule:",
        '1. When Source Chunks are provided, separate your response cleanly into two clear headings: "From Uploaded Course Material" (with chunk citations like [Source Chunk 1]) and "General Academic Explanation" (for broader context).',
        '2. If a user asks specifically about what is inside the uploaded material and the Source Chunks do NOT contain the answer, state explicitly: "The uploaded material does not contain a direct answer to this question," then optionally provide helpful general context clearly labeled as "General Academic Explanation".',
        "3. Provide step-by-step explanations, study plans, or structured flashcards clearly."
      ].join("\n");
      let userPrompt = "";
      if (mode === "summarize") {
        userPrompt = `Summarize the uploaded study material clearly into key learning points, definitions, and worked takeaways.
Course: ${courseTitle}
Document: ${sourceTitle}

${sourceContext}`;
      } else if (mode === "flashcards") {
        userPrompt = `Generate 5 revision questions with concise answers and flashcards based on:
Course: ${courseTitle}
Topic/Question: ${question}
Document: ${sourceTitle}

${sourceContext}`;
      } else if (mode === "study_plan") {
        userPrompt = `Create a structured 7-day study plan for ${courseTitle || question} tailored to a Tanzanian student preparing thoroughly without burnout.
Focus question: ${question}`;
      } else {
        userPrompt = `${sourceContext ? `Reference Material (${sourceTitle}):
${sourceContext}

` : ""}Course: ${courseTitle || "General Studies"}
Student Question: ${question}`;
      }
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: userPrompt,
        system_instruction: systemInstruction,
        store: false
      });
      const answerText = interaction.output_text?.trim();
      if (!answerText) {
        res.status(502).json({ error: "The AI model returned an empty response. Please try again." });
        return;
      }
      res.json({
        answer: answerText,
        sourceUsed: sourceTitle || null,
        mode
      });
    } catch (err) {
      console.error("Gemini AI interaction failed:", err);
      const message = err instanceof Error ? err.message : "AI Learning Assistant request failed. Verify GEMINI_API_KEY in Settings > Secrets.";
      res.status(500).json({ error: message });
    }
  });
  app.post("/api/payments", requireAuth, async (req, res) => {
    try {
      const { packageId, paymentMethod = "Bank Transfer", bankTransactionRef = "" } = req.body ?? {};
      const pkgRows = await db.select().from(academyPackages).where(eq2(academyPackages.code, String(packageId))).limit(1);
      const pkg = pkgRows[0];
      if (!pkg) {
        res.status(404).json({ error: "Selected training package not found." });
        return;
      }
      const calculatedAmount = pkg.durationMonths * pkg.monthlyFee;
      const refNum = `DROZ-CRDB-${Date.now().toString(36).toUpperCase()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
      const inserted = await db.insert(payments).values({
        referenceNumber: refNum,
        userId: req.authUser.id,
        userName: req.authUser.fullName,
        packageId: pkg.code,
        packageName: pkg.name,
        amount: calculatedAmount,
        status: "pending_verification",
        // SECURITY INVARIANT: never grants entitlement here
        paymentMethod: String(paymentMethod),
        providerName: "CRDB Bank",
        bankTransactionRef: String(bankTransactionRef).trim(),
        auditLogJson: [
          {
            status: "pending_verification",
            actor: req.authUser.fullName,
            note: "Submitted CRDB payment slip for administrator verification.",
            at: (/* @__PURE__ */ new Date()).toISOString()
          }
        ]
      }).returning();
      await db.insert(notifications).values({
        userId: req.authUser.id,
        title: "Payment Submitted for Verification",
        message: `Ref ${refNum} (TZS ${calculatedAmount.toLocaleString()}) is pending verification against CRDB Bank Account 0152955268300.`,
        type: "payment",
        isRead: false
      });
      res.status(201).json({ payment: inserted[0] });
    } catch (err) {
      console.error("Payment create error:", err);
      res.status(500).json({ error: "Unable to submit payment record." });
    }
  });
  app.post(
    "/api/payments/:id/verify",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const payId = Number(req.params.id);
        const rows = await db.select().from(payments).where(eq2(payments.id, payId)).limit(1);
        const pay = rows[0];
        if (!pay || pay.status !== "pending_verification") {
          res.status(400).json({ error: "Only pending_verification payments can be verified." });
          return;
        }
        const pkgRows = await db.select().from(academyPackages).where(eq2(academyPackages.code, pay.packageId)).limit(1);
        const durationMonths = pkgRows[0]?.durationMonths || 3;
        const now = /* @__PURE__ */ new Date();
        const expiresAt = new Date(now);
        expiresAt.setMonth(expiresAt.getMonth() + durationMonths);
        const nextLog = [
          ...pay.auditLogJson || [],
          {
            status: "verified",
            actor: req.authUser.fullName,
            note: "Verified against CRDB statement and unlocked entitlement.",
            at: now.toISOString()
          }
        ];
        const [updatedPay] = await db.update(payments).set({
          status: "verified",
          verifiedBy: req.authUser.fullName,
          verifiedAt: now,
          auditLogJson: nextLog
        }).where(eq2(payments.id, payId)).returning();
        const [createdEnt] = await db.insert(entitlements).values({
          userId: pay.userId,
          userEmail: pay.userName,
          packageId: pay.packageId,
          status: "active",
          verifiedPaymentId: pay.id,
          grantedAt: now,
          expiresAt
        }).returning();
        if (pay.userId) {
          await db.insert(notifications).values({
            userId: pay.userId,
            title: "Payment Verified \u2014 Access Unlocked",
            message: `Your payment (${pay.referenceNumber}) for ${pay.packageName} has been verified.`,
            type: "payment",
            isRead: false
          });
        }
        res.json({ payment: updatedPay, entitlement: createdEnt });
      } catch (err) {
        console.error("Payment verify error:", err);
        res.status(500).json({ error: "Failed to verify payment." });
      }
    }
  );
  app.post(
    "/api/payments/:id/reject",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const payId = Number(req.params.id);
        const { reason = "Transaction reference did not match CRDB bank statement." } = req.body ?? {};
        const rows = await db.select().from(payments).where(eq2(payments.id, payId)).limit(1);
        const pay = rows[0];
        if (!pay) {
          res.status(404).json({ error: "Payment not found." });
          return;
        }
        const nextLog = [
          ...pay.auditLogJson || [],
          {
            status: "rejected",
            actor: req.authUser.fullName,
            note: String(reason),
            at: (/* @__PURE__ */ new Date()).toISOString()
          }
        ];
        const [updatedPay] = await db.update(payments).set({
          status: "rejected",
          rejectionReason: String(reason),
          auditLogJson: nextLog
        }).where(eq2(payments.id, payId)).returning();
        if (pay.userId) {
          await db.insert(notifications).values({
            userId: pay.userId,
            title: "Payment Verification Issue",
            message: `${pay.referenceNumber}: ${String(reason)}`,
            type: "payment",
            isRead: false
          });
        }
        res.json({ payment: updatedPay });
      } catch (err) {
        console.error("Payment reject error:", err);
        res.status(500).json({ error: "Failed to reject payment." });
      }
    }
  );
  app.post("/api/payments/webhook/:provider", async (req, res) => {
    const webhookSecret = process.env["PAYMENT_WEBHOOK_SECRET"];
    if (!webhookSecret) {
      res.status(501).json({
        status: "not_yet_activated",
        provider: req.params.provider,
        message: "Automated mobile-money/card provider webhook is ready for integration but requires provider credentials and PAYMENT_WEBHOOK_SECRET."
      });
      return;
    }
    const provided = req.headers["x-droz-webhook-signature"];
    if (!provided || provided !== webhookSecret) {
      res.status(401).json({ error: "Invalid webhook signature." });
      return;
    }
    res.json({ received: true });
  });
  app.post("/api/refunds", requireAuth, async (req, res) => {
    try {
      const { referenceNumber, packageId = "pkg-3-month", amountPaid = 12e4, learningOutcomesExplanation, practicalTasksCompletedSummary } = req.body ?? {};
      if (!learningOutcomesExplanation || !practicalTasksCompletedSummary) {
        res.status(400).json({ error: "Please explain your learning outcomes and completed practical tasks." });
        return;
      }
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const [created] = await db.insert(refundRequests).values({
        referenceNumber: String(referenceNumber || `REF-${Date.now().toString(36).toUpperCase()}`),
        userId: req.authUser.id,
        userName: req.authUser.fullName,
        packageId: String(packageId),
        packageName: "3 Months Practical Office & Data Track",
        amountPaid: Number(amountPaid) || 12e4,
        learningOutcomesExplanation: String(learningOutcomesExplanation),
        practicalTasksCompletedSummary: String(practicalTasksCompletedSummary),
        status: "submitted",
        historyJson: [
          {
            status: "submitted",
            timestamp: nowIso,
            changedBy: req.authUser.fullName,
            note: "Submitted 3-Month Guarantee review request."
          }
        ]
      }).returning();
      res.status(201).json({ refundRequest: created });
    } catch (err) {
      console.error("Refund submit error:", err);
      res.status(500).json({ error: "Failed to submit refund review request." });
    }
  });
  app.patch(
    "/api/refunds/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const { status, note = "" } = req.body ?? {};
        const rows = await db.select().from(refundRequests).where(eq2(refundRequests.id, id)).limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: "Refund request not found." });
          return;
        }
        const nextHistory = [
          ...rows[0].historyJson || [],
          {
            status: String(status),
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            changedBy: req.authUser.fullName,
            note: String(note)
          }
        ];
        const [updated] = await db.update(refundRequests).set({
          status: String(status),
          adminDecisionNotes: String(note),
          historyJson: nextHistory,
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq2(refundRequests.id, id)).returning();
        res.json({ refundRequest: updated });
      } catch (err) {
        console.error("Refund update error:", err);
        res.status(500).json({ error: "Failed to update refund request." });
      }
    }
  );
  app.post(
    "/api/admin/levels",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager"]),
    async (req, res) => {
      try {
        const { name, nameSw, category = "international", curriculumAuthority = "International", agesOrForms, tagline, description } = req.body ?? {};
        if (!name || !agesOrForms) {
          res.status(400).json({ error: "Level name and forms/level descriptor are required." });
          return;
        }
        const slug = `${String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        const [created] = await db.insert(educationLevels).values({
          slug,
          name: String(name),
          nameSw: String(nameSw || name),
          category: String(category),
          curriculumAuthority: String(curriculumAuthority),
          agesOrForms: String(agesOrForms),
          tagline: String(tagline || "Configurable Track"),
          description: String(description || "Administrator-configured education level."),
          sortOrder: 50
        }).returning();
        res.status(201).json({ level: created });
      } catch (err) {
        console.error("Create level error:", err);
        res.status(500).json({ error: "Failed to add education level." });
      }
    }
  );
  app.post(
    "/api/admin/programmes",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager"]),
    async (req, res) => {
      try {
        const { name, code, levelType, educationLevelSlug = "certificate-diploma", institutionName, department, curriculumAuthority, description } = req.body ?? {};
        if (!name || !code || !levelType) {
          res.status(400).json({ error: "Programme name, code, and level are required." });
          return;
        }
        const slug = `${String(code).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        const [created] = await db.insert(programmes).values({
          slug,
          name: String(name),
          code: String(code),
          levelType: String(levelType),
          educationLevelSlug: String(educationLevelSlug),
          institutionName: String(institutionName || "National Curriculum Track"),
          department: String(department || "Academic Department"),
          curriculumAuthority: String(curriculumAuthority || "NACTVET / TCU"),
          description: String(description || "Configurable academic programme."),
          isDemo: false
        }).returning();
        res.status(201).json({ programme: created });
      } catch (err) {
        console.error("Create programme error:", err);
        res.status(500).json({ error: "Failed to create programme." });
      }
    }
  );
  app.post(
    "/api/admin/courses",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager", "lecturer"]),
    async (req, res) => {
      try {
        const {
          code,
          title,
          titleSw,
          programmeId,
          programmeName,
          educationLevel,
          curriculumAuthority = "NACTVET",
          subject,
          academicYear = "Year 1",
          semester = "Semester 1",
          instructorName,
          description,
          learningOutcomes = ["Master core concepts and practical applications."],
          isPremium = false,
          packageId = null
        } = req.body ?? {};
        if (!code || !title || !programmeName || !educationLevel) {
          res.status(400).json({ error: "Course code, title, programme, and education level are required." });
          return;
        }
        const slug = `${String(code).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        const [created] = await db.insert(courses).values({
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
          instructorName: String(instructorName || req.authUser.fullName),
          description: String(description || title),
          learningOutcomes: Array.isArray(learningOutcomes) ? learningOutcomes : [String(learningOutcomes)],
          isPremium: Boolean(isPremium),
          packageId: packageId ? String(packageId) : null,
          isDemo: false
        }).returning();
        await db.insert(topics).values({
          courseId: created.id,
          orderIndex: 1,
          chapterLabel: "Module 1",
          title: `Introduction to ${created.title}`,
          summary: created.description,
          objectives: created.learningOutcomes,
          videoTitle: `${created.code}: Orientation Lecture`,
          videoDuration: "14:00",
          audioTitle: `${created.code}: Quick Summary`,
          audioDuration: "06:00"
        });
        res.status(201).json({ course: created });
      } catch (err) {
        console.error("Create course error:", err);
        res.status(500).json({ error: "Failed to create course." });
      }
    }
  );
  app.post(
    "/api/admin/topics",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager", "lecturer"]),
    async (req, res) => {
      try {
        const { courseId, orderIndex = 1, chapterLabel = "Chapter", title, summary, objectives = [], videoTitle, videoDuration, audioTitle, audioDuration, practicalGuide } = req.body ?? {};
        if (!courseId || !title) {
          res.status(400).json({ error: "Course ID and topic title are required." });
          return;
        }
        const [created] = await db.insert(topics).values({
          courseId: Number(courseId),
          orderIndex: Number(orderIndex) || 1,
          chapterLabel: String(chapterLabel),
          title: String(title),
          summary: String(summary || title),
          objectives: Array.isArray(objectives) ? objectives : [String(objectives)],
          videoTitle: videoTitle ? String(videoTitle) : null,
          videoDuration: videoDuration ? String(videoDuration) : "15:00",
          audioTitle: audioTitle ? String(audioTitle) : null,
          audioDuration: audioDuration ? String(audioDuration) : "08:00",
          practicalGuide: practicalGuide ? String(practicalGuide) : null
        }).returning();
        res.status(201).json({ topic: created });
      } catch (err) {
        console.error("Add topic error:", err);
        res.status(500).json({ error: "Failed to add topic." });
      }
    }
  );
  app.post(
    "/api/admin/assessments",
    requireAuth,
    requireRole(["super_admin", "admin", "content_manager", "lecturer"]),
    async (req, res) => {
      try {
        const { courseId, title, category = "practice_quiz", instructions, durationMinutes = 20, dueDate, passMark = 50, isTimed = false, allowReview = true, questions = [] } = req.body ?? {};
        if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
          res.status(400).json({ error: "Course, title, and at least one question are required." });
          return;
        }
        const [created] = await db.insert(assessments).values({
          courseId: Number(courseId),
          title: String(title),
          category: String(category),
          instructions: String(instructions || "Complete all questions carefully."),
          durationMinutes: Number(durationMinutes) || 20,
          dueDate: dueDate ? String(dueDate) : null,
          passMark: Number(passMark) || 50,
          isTimed: Boolean(isTimed),
          allowReview: Boolean(allowReview),
          questionsJson: questions,
          isDemo: false
        }).returning();
        res.status(201).json({ assessment: created });
      } catch (err) {
        console.error("Create assessment error:", err);
        res.status(500).json({ error: "Failed to create assessment." });
      }
    }
  );
  app.patch(
    "/api/admin/academy-packages/:code",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const code = String(req.params.code);
        const { monthlyFee, isAvailable, description, learningMode } = req.body ?? {};
        const rows = await db.select().from(academyPackages).where(eq2(academyPackages.code, code)).limit(1);
        if (!rows[0]) {
          res.status(404).json({ error: "Academy package not found." });
          return;
        }
        const nextMonthly = typeof monthlyFee === "number" && monthlyFee > 0 ? Math.round(monthlyFee) : rows[0].monthlyFee;
        const [updated] = await db.update(academyPackages).set({
          monthlyFee: nextMonthly,
          totalFee: nextMonthly * rows[0].durationMonths,
          isAvailable: typeof isAvailable === "boolean" ? isAvailable : rows[0].isAvailable,
          description: description ? String(description) : rows[0].description,
          learningMode: learningMode ? String(learningMode) : rows[0].learningMode
        }).where(eq2(academyPackages.id, rows[0].id)).returning();
        res.json({ package: updated });
      } catch (err) {
        console.error("Update academy package error:", err);
        res.status(500).json({ error: "Failed to update package settings." });
      }
    }
  );
  app.post(
    "/api/admin/live-classes",
    requireAuth,
    requireRole(["super_admin", "admin", "lecturer"]),
    async (req, res) => {
      try {
        const { title, courseTitle, instructorName, date, startTime, endTime, meetingUrl, requiresPaidEntitlement = false, packageId = "pkg-3-month" } = req.body ?? {};
        if (!title || !meetingUrl) {
          res.status(400).json({ error: "Title and valid Google Meet link are required." });
          return;
        }
        const [created] = await db.insert(liveClasses).values({
          title: String(title),
          courseTitle: String(courseTitle || "Droz Live Session"),
          instructorName: String(instructorName || req.authUser.fullName),
          date: String(date || "Upcoming"),
          startTime: String(startTime || "18:00 EAT"),
          endTime: String(endTime || "19:00 EAT"),
          provider: "Google Meet",
          meetingUrl: String(meetingUrl),
          requiresPaidEntitlement: Boolean(requiresPaidEntitlement),
          packageId: String(packageId)
        }).returning();
        res.status(201).json({ liveClass: created });
      } catch (err) {
        console.error("Schedule live class error:", err);
        res.status(500).json({ error: "Failed to schedule live class." });
      }
    }
  );
  app.post(
    "/api/admin/certificates",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const { userId, courseOrProgrammeTitle, noteText } = req.body ?? {};
        if (!userId || !courseOrProgrammeTitle) {
          res.status(400).json({ error: "Student ID and course title are required." });
          return;
        }
        const uRows = await db.select().from(users).where(eq2(users.id, Number(userId))).limit(1);
        if (!uRows[0]) {
          res.status(404).json({ error: "Student account not found." });
          return;
        }
        const certCode = `DROZ-CERT-${Date.now().toString(36).toUpperCase()}`;
        const [created] = await db.insert(certificates).values({
          certificateCode: certCode,
          userId: uRows[0].id,
          recipientName: uRows[0].fullName,
          courseOrProgrammeTitle: String(courseOrProgrammeTitle),
          issuedBy: req.authUser.fullName,
          noteText: String(
            noteText || "Internal Completion Record verified by Droz Learning Administration."
          )
        }).returning();
        await db.insert(notifications).values({
          userId: uRows[0].id,
          title: "Certificate Issued",
          message: `Completion certificate (${certCode}) for ${courseOrProgrammeTitle} is now available on your dashboard.`,
          type: "system",
          isRead: false
        });
        res.status(201).json({ certificate: created });
      } catch (err) {
        console.error("Certificate issue error:", err);
        res.status(500).json({ error: "Failed to issue certificate." });
      }
    }
  );
  app.post(
    "/api/admin/announcements",
    requireAuth,
    requireRole(["super_admin", "admin", "lecturer", "content_manager"]),
    async (req, res) => {
      try {
        const { courseId, title, body } = req.body ?? {};
        if (!title || !body) {
          res.status(400).json({ error: "Title and announcement message are required." });
          return;
        }
        const [created] = await db.insert(courseAnnouncements).values({
          courseId: courseId ? Number(courseId) : null,
          title: String(title),
          body: String(body),
          authorName: req.authUser.fullName
        }).returning();
        await db.insert(notifications).values({
          title: String(title),
          message: String(body),
          type: "system",
          isRead: false
        });
        res.status(201).json({ announcement: created });
      } catch (err) {
        console.error("Announcement post error:", err);
        res.status(500).json({ error: "Failed to publish announcement." });
      }
    }
  );
  app.get(
    "/api/admin/users",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (_req, res) => {
      try {
        const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
        res.json({ users: allUsers.map(sanitizeUser) });
      } catch (err) {
        console.error("Admin users fetch error:", err);
        res.status(500).json({ error: "Unable to fetch users." });
      }
    }
  );
  app.patch(
    "/api/admin/users/:id/role",
    requireAuth,
    requireRole(["super_admin"]),
    async (req, res) => {
      try {
        const targetId = Number(req.params.id);
        const { role } = req.body ?? {};
        const validRoles = [
          "super_admin",
          "admin",
          "content_manager",
          "lecturer",
          "student"
        ];
        if (!validRoles.includes(role)) {
          res.status(400).json({ error: "Invalid role value." });
          return;
        }
        const [updated] = await db.update(users).set({ role, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(users.id, targetId)).returning();
        res.json({ user: sanitizeUser(updated) });
      } catch (err) {
        console.error("Role update error:", err);
        res.status(500).json({ error: "Failed to update user role." });
      }
    }
  );
  app.post("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      await db.update(notifications).set({ isRead: true }).where(eq2(notifications.userId, req.authUser.id));
      res.json({ ok: true });
    } catch (err) {
      console.error("Mark read error:", err);
      res.status(500).json({ error: "Failed to update notifications." });
    }
  });
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, message } = req.body ?? {};
      const cleanName = String(name || "").trim();
      const cleanEmail = String(email || "").trim();
      const cleanMsg = String(message || "").trim();
      if (!cleanName || !cleanEmail || !cleanMsg) {
        res.status(400).json({ error: "Name, email, and message are required." });
        return;
      }
      const staffUsers = await db.select().from(users).where(inArray(users.role, ["super_admin", "admin"]));
      if (staffUsers.length > 0) {
        await db.insert(notifications).values(
          staffUsers.map((admin) => ({
            userId: admin.id,
            title: `New Contact Inquiry from ${cleanName}`,
            message: `${cleanEmail}: ${cleanMsg.slice(0, 450)}`,
            category: "system"
          }))
        );
      }
      res.status(201).json({
        ok: true,
        message: `Thank you, ${cleanName}. Your inquiry has been delivered to Droz Learning Support (drozenplatin@gmail.com).`
      });
    } catch (err) {
      console.error("Contact inquiry error:", err);
      res.status(500).json({ error: "Unable to send inquiry right now." });
    }
  });
  if (!process.env["VERCEL"]) {
    if (process.env["NODE_ENV"] === "production") {
      const distPath = path.resolve(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    } else {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa"
      });
      app.use(vite.middlewares);
    }
  }
  return app;
}
if (!process.env["VERCEL"]) {
  createApp().then((app) => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Droz Learning server listening on http://0.0.0.0:${PORT}`);
    });
  }).catch((err) => {
    console.error("Server boot error:", err);
    process.exit(1);
  });
}
export {
  createApp
};
