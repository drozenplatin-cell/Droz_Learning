import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export type UserRoleDb =
  | 'super_admin'
  | 'admin'
  | 'content_manager'
  | 'lecturer'
  | 'student';

export interface ReminderPreferences {
  notes: boolean;
  deadlines: boolean;
  liveClasses: boolean;
  dailyStudy: boolean;
  preferredTime: string;
}

export interface AssessmentQuestion {
  id: string;
  type: 'mcq' | 'true_false' | 'short_answer' | 'essay';
  prompt: string;
  options?: string[];
  correctAnswer?: string | number;
  points: number;
  explanation?: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  fullName: text('full_name').notNull(),
  role: text('role').$type<UserRoleDb>().notNull().default('student'),
  country: text('country').notNull().default('Tanzania'),
  preferredLanguage: text('preferred_language').notNull().default('EN'),
  educationLevel: text('education_level').notNull().default('O-Level (Form I–IV)'),
  institutionName: text('institution_name').notNull().default('Droz Learning National Track'),
  programmeName: text('programme_name').notNull().default('Secondary General Studies'),
  academicYear: text('academic_year').notNull().default('Form 1'),
  avatarUrl: text('avatar_url'),
  weeklyGoalHours: integer('weekly_goal_hours').notNull().default(5),
  studiedMinutesThisWeek: integer('studied_minutes_this_week').notNull().default(180),
  streakDays: integer('streak_days').notNull().default(4),
  emailVerified: boolean('email_verified').notNull().default(false),
  verificationToken: text('verification_token'),
  resetToken: text('reset_token'),
  resetTokenExpiresAt: timestamp('reset_token_expires_at'),
  reminderPreferences: jsonb('reminder_preferences')
    .$type<ReminderPreferences>()
    .notNull()
    .default({
      notes: true,
      deadlines: true,
      liveClasses: true,
      dailyStudy: true,
      preferredTime: '19:00',
    }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const educationLevels = pgTable('education_levels', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  nameSw: text('name_sw').notNull(),
  category: text('category').notNull(), // early_childhood | primary | secondary | certificate_diploma | university_postgrad | international | computer_training
  curriculumAuthority: text('curriculum_authority').notNull().default('NECTA'),
  agesOrForms: text('ages_or_forms').notNull(),
  tagline: text('tagline').notNull(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isArchived: boolean('is_archived').notNull().default(false),
});

export const institutions = pgTable('institutions', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  country: text('country').notNull().default('Tanzania'),
  curriculumSystem: text('curriculum_system').notNull().default('NACTVET'),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const programmes = pgTable('programmes', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  levelType: text('level_type').notNull(), // Early Childhood | Primary | O-Level | A-Level | Certificate | Diploma | Bachelor | Master | PhD | International | Computer Training
  educationLevelSlug: text('education_level_slug').notNull(),
  institutionName: text('institution_name').notNull().default('National Curriculum Track'),
  department: text('department').notNull(),
  curriculumAuthority: text('curriculum_authority').notNull().default('NACTVET'),
  academicYearsCount: integer('academic_years_count').notNull().default(3),
  semestersPerYear: integer('semesters_per_year').notNull().default(2),
  description: text('description').notNull(),
  isDemo: boolean('is_demo').notNull().default(true),
  isArchived: boolean('is_archived').notNull().default(false),
});

export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  title: text('title').notNull(),
  titleSw: text('title_sw').notNull(),
  programmeId: integer('programme_id').references(() => programmes.id),
  programmeName: text('programme_name').notNull(),
  educationLevel: text('education_level').notNull(),
  curriculumAuthority: text('curriculum_authority').notNull().default('NECTA'),
  subject: text('subject').notNull(),
  academicYear: text('academic_year').notNull().default('Year 1'),
  semester: text('semester').notNull().default('Semester 1'),
  instructorName: text('instructor_name').notNull(),
  description: text('description').notNull(),
  learningOutcomes: jsonb('learning_outcomes').$type<string[]>().notNull(),
  thumbnailKey: text('thumbnail_key').notNull().default('stem'),
  isPremium: boolean('is_premium').notNull().default(false),
  packageId: text('package_id'),
  isPublished: boolean('is_published').notNull().default(true),
  isDemo: boolean('is_demo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const topics = pgTable('topics', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  orderIndex: integer('order_index').notNull().default(1),
  chapterLabel: text('chapter_label').notNull().default('Chapter 1'),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  objectives: jsonb('objectives').$type<string[]>().notNull(),
  videoTitle: text('video_title'),
  videoDuration: text('video_duration').default('15:00'),
  videoUrl: text('video_url'),
  audioTitle: text('audio_title'),
  audioDuration: text('audio_duration').default('08:30'),
  audioUrl: text('audio_url'),
  practicalGuide: text('practical_guide'),
});

export const notesResources = pgTable('notes_resources', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  educationLevel: text('education_level').notNull(),
  curriculum: text('curriculum').notNull().default('NECTA / TIE'),
  institution: text('institution').notNull().default('National Standard'),
  programmeName: text('programme_name').notNull().default('General Studies'),
  courseId: integer('course_id').references(() => courses.id),
  courseCode: text('course_code').notNull().default('GEN-101'),
  subject: text('subject').notNull(),
  academicYear: text('academic_year').notNull().default('2026'),
  semester: text('semester').notNull().default('All Semesters'),
  topic: text('topic').notNull().default('Core Study Notes'),
  resourceKind: text('resource_kind').notNull().default('notes'), // notes | summary
  language: text('language').notNull().default('EN'),
  fileType: text('file_type').notNull().default('PDF'), // PDF | DOCX | PPTX | TXT
  originalFileName: text('original_file_name'),
  storedFilePath: text('stored_file_path'),
  mimeType: text('mime_type').default('text/plain'),
  fileSizeBytes: integer('file_size_bytes').notNull().default(0),
  fileSizeDisplay: text('file_size_display').notNull().default('1.2 MB'),
  pageCount: integer('page_count').notNull().default(1),
  accessLevel: text('access_level').notNull().default('public'), // public | enrolled | premium
  authorName: text('author_name').notNull(),
  description: text('description').notNull(),
  content: text('content').notNull(),
  downloadsCount: integer('downloads_count').notNull().default(0),
  isDemo: boolean('is_demo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const enrollments = pgTable('enrollments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').notNull().default('active'), // active | completed
  lastTopicId: integer('last_topic_id'),
  lastNoteId: integer('last_note_id'),
  lastScrollPercent: integer('last_scroll_percent').notNull().default(0),
  enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lessonProgress = pgTable('lesson_progress', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  topicId: integer('topic_id')
    .references(() => topics.id, { onDelete: 'cascade' })
    .notNull(),
  completed: boolean('completed').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const assessments = pgTable('assessments', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(), // practice_quiz | assignment | official_exam | past_paper
  instructions: text('instructions').notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(20),
  dueDate: text('due_date'),
  passMark: integer('pass_mark').notNull().default(50),
  isTimed: boolean('is_timed').notNull().default(false),
  allowReview: boolean('allow_review').notNull().default(true),
  questionsJson: jsonb('questions_json').$type<AssessmentQuestion[]>().notNull(),
  isDemo: boolean('is_demo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const assessmentSubmissions = pgTable('assessment_submissions', {
  id: serial('id').primaryKey(),
  assessmentId: integer('assessment_id')
    .references(() => assessments.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  answersJson: jsonb('answers_json').$type<Record<string, string>>().notNull(),
  objectiveScore: integer('objective_score').notNull().default(0),
  manualScore: integer('manual_score').notNull().default(0),
  totalScore: integer('total_score').notNull().default(0),
  maxScore: integer('max_score').notNull().default(100),
  status: text('status').notNull().default('submitted'), // submitted | graded
  lecturerFeedback: text('lecturer_feedback'),
  gradedBy: text('graded_by'),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  gradedAt: timestamp('graded_at'),
});

export const lectureDiscussions = pgTable('lecture_discussions', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull().default('student'),
  message: text('message').notNull(),
  parentId: integer('parent_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const courseAnnouncements = pgTable('course_announcements', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  authorName: text('author_name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const academyPackages = pgTable('academy_packages', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(), // pkg-1-month | pkg-3-month | pkg-6-month
  name: text('name').notNull(),
  durationMonths: integer('duration_months').notNull(),
  monthlyFee: integer('monthly_fee').notNull().default(40000),
  totalFee: integer('total_fee').notNull().default(40000),
  popular: boolean('popular').notNull().default(false),
  features: jsonb('features').$type<string[]>().notNull(),
  description: text('description').notNull(),
  learningMode: text('learning_mode').notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
});

export const liveClasses = pgTable('live_classes', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  courseTitle: text('course_title').notNull(),
  instructorName: text('instructor_name').notNull(),
  date: text('date').notNull(),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  provider: text('provider').notNull().default('Google Meet'),
  meetingUrl: text('meeting_url').notNull(),
  status: text('status').notNull().default('scheduled'),
  requiresPaidEntitlement: boolean('requires_paid_entitlement').notNull().default(true),
  packageId: text('package_id').default('pkg-3-month'),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  referenceNumber: text('reference_number').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  userName: text('user_name').notNull(),
  packageId: text('package_id').notNull(),
  packageName: text('package_name').notNull(),
  amount: integer('amount').notNull(),
  status: text('status').notNull().default('pending_verification'), // pending | pending_verification | verified | rejected | failed | cancelled
  paymentMethod: text('payment_method').notNull().default('Bank Transfer'),
  providerName: text('provider_name').notNull().default('CRDB Bank'),
  bankTransactionRef: text('bank_transaction_ref'),
  auditLogJson: jsonb('audit_log_json')
    .$type<Array<{ status: string; actor: string; note: string; at: string }>>()
    .notNull()
    .default([]),
  verifiedBy: text('verified_by'),
  rejectionReason: text('rejection_reason'),
  verifiedAt: timestamp('verified_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const entitlements = pgTable('entitlements', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userEmail: text('user_email').notNull(),
  packageId: text('package_id').notNull(),
  status: text('status').notNull().default('active'), // active | expired | revoked
  verifiedPaymentId: integer('verified_payment_id').references(() => payments.id),
  grantedAt: timestamp('granted_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
});

export const refundRequests = pgTable('refund_requests', {
  id: serial('id').primaryKey(),
  referenceNumber: text('reference_number').notNull(),
  userId: integer('user_id').references(() => users.id),
  userName: text('user_name').notNull(),
  packageId: text('package_id').notNull(),
  packageName: text('package_name').notNull(),
  amountPaid: integer('amount_paid').notNull(),
  learningOutcomesExplanation: text('learning_outcomes_explanation').notNull(),
  practicalTasksCompletedSummary: text('practical_tasks_completed_summary').notNull(),
  status: text('status').notNull().default('submitted'),
  adminDecisionNotes: text('admin_decision_notes'),
  historyJson: jsonb('history_json')
    .$type<Array<{ status: string; timestamp: string; changedBy: string; note: string }>>()
    .notNull()
    .default([]),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const certificates = pgTable('certificates', {
  id: serial('id').primaryKey(),
  certificateCode: text('certificate_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  recipientName: text('recipient_name').notNull(),
  courseOrProgrammeTitle: text('course_or_programme_title').notNull(),
  issuedBy: text('issued_by').notNull(),
  status: text('status').notNull().default('issued'),
  noteText: text('note_text').notNull().default('Verified Droz Learning Completion Record (Non-State Internal Certificate)'),
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('system'), // notes | payment | live_class | system | reminder | assignment
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const platformSettings = pgTable('platform_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  valueJson: jsonb('value_json').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  enrollments: many(enrollments),
  submissions: many(assessmentSubmissions),
  certificates: many(certificates),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  programme: one(programmes, {
    fields: [courses.programmeId],
    references: [programmes.id],
  }),
  topics: many(topics),
  notes: many(notesResources),
  assessments: many(assessments),
}));
