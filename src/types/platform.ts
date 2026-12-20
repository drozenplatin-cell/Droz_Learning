export type PlatformRole =
  | 'super_admin'
  | 'admin'
  | 'content_manager'
  | 'lecturer'
  | 'student';

export interface PlatformUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: PlatformRole;
  country: string;
  preferredLanguage: 'EN' | 'SW' | string;
  educationLevel: string;
  institutionName: string;
  programmeName: string;
  academicYear: string;
  avatarUrl: string | null;
  weeklyGoalHours: number;
  studiedMinutesThisWeek: number;
  streakDays: number;
  emailVerified: boolean;
  reminderPreferences: {
    notes: boolean;
    deadlines: boolean;
    liveClasses: boolean;
    dailyStudy: boolean;
    preferredTime: string;
  };
}

export interface DbEducationLevel {
  id: number;
  slug: string;
  name: string;
  nameSw: string;
  category: string;
  curriculumAuthority: string;
  agesOrForms: string;
  tagline: string;
  description: string;
  sortOrder: number;
  isArchived: boolean;
}

export interface DbInstitution {
  id: number;
  name: string;
  code: string;
  country: string;
  curriculumSystem: string;
  description: string;
}

export interface DbProgramme {
  id: number;
  slug: string;
  name: string;
  code: string;
  levelType: string;
  educationLevelSlug: string;
  institutionName: string;
  department: string;
  curriculumAuthority: string;
  academicYearsCount: number;
  semestersPerYear: number;
  description: string;
  isDemo: boolean;
}

export interface DbCourse {
  id: number;
  slug: string;
  code: string;
  title: string;
  titleSw: string;
  programmeId: number | null;
  programmeName: string;
  educationLevel: string;
  curriculumAuthority: string;
  subject: string;
  academicYear: string;
  semester: string;
  instructorName: string;
  description: string;
  learningOutcomes: string[];
  thumbnailKey: string;
  isPremium: boolean;
  packageId: string | null;
  isPublished: boolean;
  isDemo: boolean;
}

export interface DbTopic {
  id: number;
  courseId: number;
  orderIndex: number;
  chapterLabel: string;
  title: string;
  summary: string;
  objectives: string[];
  videoTitle: string | null;
  videoDuration: string | null;
  videoUrl: string | null;
  audioTitle: string | null;
  audioDuration: string | null;
  audioUrl: string | null;
  practicalGuide: string | null;
}

export interface DbNoteResource {
  id: number;
  slug: string;
  title: string;
  educationLevel: string;
  curriculum: string;
  institution: string;
  programmeName: string;
  courseId: number | null;
  courseCode: string;
  subject: string;
  academicYear: string;
  semester: string;
  topic: string;
  resourceKind: 'notes' | 'summary' | string;
  language: string;
  fileType: 'PDF' | 'DOCX' | 'PPTX' | 'TXT' | string;
  originalFileName: string | null;
  storedFilePath: string | null;
  mimeType: string | null;
  fileSizeBytes: number;
  fileSizeDisplay: string;
  pageCount: number;
  accessLevel: 'public' | 'enrolled' | 'premium' | string;
  authorName: string;
  description: string;
  content: string;
  downloadsCount: number;
  isDemo: boolean;
  createdAt: string;
}

export interface DbAssessmentQuestion {
  id: string;
  type: 'mcq' | 'true_false' | 'short_answer' | 'essay';
  prompt: string;
  options?: string[];
  correctAnswer?: string | number;
  points: number;
  explanation?: string;
}

export interface DbAssessment {
  id: number;
  courseId: number;
  title: string;
  category: 'practice_quiz' | 'assignment' | 'official_exam' | 'past_paper' | string;
  instructions: string;
  durationMinutes: number;
  dueDate: string | null;
  passMark: number;
  isTimed: boolean;
  allowReview: boolean;
  questionsJson: DbAssessmentQuestion[];
  isDemo: boolean;
}

export interface DbAssessmentSubmission {
  id: number;
  assessmentId: number;
  userId: number;
  answersJson: Record<string, string>;
  objectiveScore: number;
  manualScore: number;
  totalScore: number;
  maxScore: number;
  status: 'submitted' | 'graded' | string;
  lecturerFeedback: string | null;
  gradedBy: string | null;
  submittedAt: string;
  gradedAt: string | null;
}

export interface DbDiscussion {
  id: number;
  courseId: number;
  userId: number | null;
  authorName: string;
  authorRole: string;
  message: string;
  parentId: number | null;
  createdAt: string;
}

export interface DbAnnouncement {
  id: number;
  courseId: number | null;
  title: string;
  body: string;
  authorName: string;
  createdAt: string;
}

export interface DbEnrollment {
  id: number;
  userId: number;
  courseId: number;
  status: string;
  lastTopicId: number | null;
  lastNoteId: number | null;
  lastScrollPercent: number;
}

export interface DbLessonProgress {
  id: number;
  userId: number;
  courseId: number;
  topicId: number;
  completed: boolean;
}

export interface DbAcademyPackage {
  id: number;
  code: string;
  name: string;
  durationMonths: number;
  monthlyFee: number;
  totalFee: number;
  popular: boolean;
  features: string[];
  description: string;
  learningMode: string;
  isAvailable: boolean;
}

export interface DbLiveClass {
  id: number;
  title: string;
  courseTitle: string;
  instructorName: string;
  date: string;
  startTime: string;
  endTime: string;
  provider: string;
  meetingUrl: string;
  status: string;
  requiresPaidEntitlement: boolean;
  packageId: string | null;
}

export interface DbPayment {
  id: number;
  referenceNumber: string;
  userId: number | null;
  userName: string;
  packageId: string;
  packageName: string;
  amount: number;
  status: string;
  paymentMethod: string;
  providerName: string;
  bankTransactionRef: string | null;
  auditLogJson: Array<{ status: string; actor: string; note: string; at: string }>;
  verifiedBy: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface DbEntitlement {
  id: number;
  userId: number | null;
  userEmail: string;
  packageId: string;
  status: string;
  grantedAt: string;
  expiresAt: string;
}

export interface DbRefundRequest {
  id: number;
  referenceNumber: string;
  userId: number | null;
  userName: string;
  packageId: string;
  packageName: string;
  amountPaid: number;
  learningOutcomesExplanation: string;
  practicalTasksCompletedSummary: string;
  status: string;
  adminDecisionNotes: string | null;
  historyJson: Array<{ status: string; timestamp: string; changedBy: string; note: string }>;
  submittedAt: string;
}

export interface DbCertificate {
  id: number;
  certificateCode: string;
  userId: number;
  recipientName: string;
  courseOrProgrammeTitle: string;
  issuedBy: string;
  status: string;
  noteText: string;
  issuedAt: string;
}

export interface DbNotification {
  id: number;
  userId: number | null;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface BootstrapPayload {
  educationLevels: DbEducationLevel[];
  institutions: DbInstitution[];
  programmes: DbProgramme[];
  courses: DbCourse[];
  topics: DbTopic[];
  notes: DbNoteResource[];
  academyPackages: DbAcademyPackage[];
  liveClasses: DbLiveClass[];
  announcements: DbAnnouncement[];
  assessments: DbAssessment[];
  settings: Array<{ id: number; key: string; valueJson: Record<string, unknown> }>;
  user: PlatformUser | null;
  enrollments: DbEnrollment[];
  lessonProgress: DbLessonProgress[];
  submissions: DbAssessmentSubmission[];
  payments: DbPayment[];
  entitlements: DbEntitlement[];
  refundRequests: DbRefundRequest[];
  certificates: DbCertificate[];
  notifications: DbNotification[];
}
