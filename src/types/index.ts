export type UserRole = 'learner' | 'instructor' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  educationLevel: string;
  enrolledCourses: string[];
  avatarUrl?: string;
  weeklyGoalHours: number;
  studiedHoursThisWeek: number;
  joinedAt: string;
}

export interface EducationLevel {
  id: string;
  name: string;
  agesOrForms: string;
  tagline: string;
  iconName: string;
  category: 'early' | 'primary' | 'secondary' | 'advanced' | 'higher' | 'professional';
  color: string;
  description: string;
}

export interface ProgrammeCategory {
  id: string;
  name: string;
  level: 'Diploma' | 'Degree' | 'Certificate';
  department: string;
  description: string;
  unitsCount: number;
}

export interface SubjectItem {
  id: string;
  name: string;
  level: string;
  icon: string;
  color: string;
  notesCount: number;
}

export interface NoteResource {
  id: string;
  title: string;
  subject: string;
  level: string;
  fileType: 'PDF' | 'DOCX' | 'PPTX' | 'TXT';
  fileSize: string;
  publishedDate: string;
  author: string;
  downloadsCount: number;
  isFree: boolean;
  content: string; // Full un-truncated text for reading preview and download
  description: string;
  tags: string[];
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  level: string;
  totalLessons: number;
  completedLessons: number;
  thumbnail: string;
  instructor: string;
  progressPercent: number;
}

export interface LiveClass {
  id: string;
  title: string;
  courseTitle: string;
  instructor: string;
  date: string;
  startTime: string;
  endTime: string;
  provider: 'Google Meet' | 'Zoom';
  meetingUrl: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  requiresPaidEntitlement: boolean;
  packageId?: string;
}

export interface PracticalTask {
  id: string;
  title: string;
  moduleName: string;
  description: string;
  requirements: string[];
  submitted?: boolean;
  feedback?: string;
  score?: number;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  category: 'Login & Accounts' | 'Notes Access' | 'Computer Academy' | 'Live Classes' | 'Payments' | 'Refunds' | 'Other';
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Waiting for User' | 'Resolved' | 'Closed';
  createdAt: string;
  replies: Array<{
    sender: string;
    message: string;
    timestamp: string;
    isAdmin: boolean;
  }>;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'notes' | 'payment' | 'live_class' | 'system' | 'reminder';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface WellnessArticle {
  id: string;
  title: string;
  category: 'Nutrition' | 'Breakfast Ideas' | 'Hydration' | 'Study Habits' | 'Sleep & Rest';
  preparationTime?: string;
  budget: 'Affordable / Low-Cost' | 'Moderate';
  ingredients?: string[];
  steps?: string[];
  summary: string;
  content: string;
}
