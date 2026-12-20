import React, { useState } from 'react';
import {
  Award,
  Baby,
  Bell,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Heart,
  Laptop,
  LayoutDashboard,
  Library,
  LogOut,
  PlayCircle,
  Search,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';
import { DrozLogo } from '../common/DrozLogo.tsx';
import { DrozBear } from '../common/DrozBear.tsx';
import { StudyFocusTimer } from '../study/StudyFocusTimer.tsx';
import { WellnessSection } from '../wellness/WellnessSection.tsx';
import { authFetch } from '../../lib/firebase.ts';
import type {
  DbAssessment,
  DbAssessmentSubmission,
  DbCertificate,
  DbCourse,
  DbEducationLevel,
  DbEnrollment,
  DbLessonProgress,
  DbLiveClass,
  DbNoteResource,
  DbNotification,
  DbProgramme,
  DbTopic,
  PlatformUser,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';
import { getCourseThumbUrl } from '../public/PublicHomeView.tsx';

interface StudentWorkspaceProps {
  activeSubPage:
    | 'dashboard'
    | 'my_courses'
    | 'my_notes'
    | 'assignments'
    | 'examinations'
    | 'wellness'
    | 'profile_settings'
    | 'notifications';
  user: PlatformUser | null;
  levels: DbEducationLevel[];
  programmes: DbProgramme[];
  courses: DbCourse[];
  topics: DbTopic[];
  notes: DbNoteResource[];
  enrollments: DbEnrollment[];
  lessonProgress: DbLessonProgress[];
  assessments: DbAssessment[];
  submissions: DbAssessmentSubmission[];
  liveClasses: DbLiveClass[];
  certificates: DbCertificate[];
  notifications: DbNotification[];
  bookmarkedNoteIds: number[];
  recentNoteIds: number[];
  hasAcademyEntitlement: boolean;
  onNavigate: (page: AppPage) => void;
  onEnterLectureRoom: (courseId: number) => void;
  onOpenNoteViewer: (note: DbNoteResource) => void;
  onUserUpdated: (user: PlatformUser) => void;
  onLogout: () => void;
  onNotificationsCleared: () => void;
}

export const StudentWorkspace: React.FC<StudentWorkspaceProps> = ({
  activeSubPage,
  user,
  levels,
  programmes,
  courses,
  topics,
  notes,
  enrollments,
  lessonProgress,
  assessments,
  submissions,
  liveClasses,
  certificates,
  notifications,
  bookmarkedNoteIds,
  recentNoteIds,
  hasAcademyEntitlement,
  onNavigate,
  onEnterLectureRoom,
  onOpenNoteViewer,
  onUserUpdated,
  onLogout,
  onNotificationsCleared,
}) => {
  const [search, setSearch] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [editFullName, setEditFullName] = useState(user?.fullName || '');
  const [editLevel, setEditLevel] = useState(
    user?.educationLevel || levels[0]?.name || '',
  );
  const [editProgramme, setEditProgramme] = useState(
    user?.programmeName || programmes[0]?.name || '',
  );
  const [editInstitution, setEditInstitution] = useState(
    user?.institutionName || '',
  );
  const [editYear, setEditYear] = useState(user?.academicYear || 'Year 1');
  const [editLang, setEditLang] = useState(user?.preferredLanguage || 'EN');
  const [editGoal, setEditGoal] = useState(user?.weeklyGoalHours || 5);
  const [reminders, setReminders] = useState(
    user?.reminderPreferences || {
      notes: true,
      deadlines: true,
      liveClasses: true,
      dailyStudy: true,
      preferredTime: '19:00',
    },
  );

  // If visitor opens student-only pages before logging in, show clean sign-in prompt
  if (!user) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center space-y-5">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
          <GraduationCap className="w-12 h-12 text-[#1D63ED] mx-auto" />
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Sign In to Access Your Student Workspace
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track courses, resume virtual lecture rooms where you left off, save notes, and view assignments & examination results in PostgreSQL.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-6 py-2.5 rounded-xl bg-[#1D63ED] text-white text-sm font-bold"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-6 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold"
            >
              Register Free
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdminStaff =
    ['super_admin', 'admin', 'content_manager', 'lecturer'].includes(user.role) ||
    user.email.toLowerCase() === 'drozenplatin@gmail.com';

  const sidebarItems: Array<{ page: AppPage; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    ...(isAdminStaff
      ? [{ page: 'admin_dashboard' as AppPage, label: 'Admin Console', icon: Shield }]
      : []),
    { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { page: 'my_courses', label: 'My Courses', icon: BookOpen },
    { page: 'my_notes', label: 'My Notes & Library', icon: Library },
    { page: 'assignments', label: 'Assignments', icon: FileText },
    { page: 'examinations', label: 'Examinations', icon: Award },
    { page: 'ai_assistant', label: 'AI Study Tutor', icon: Sparkles },
    { page: 'computer_training', label: 'Computer Training', icon: Laptop },
    { page: 'wellness', label: 'Wellness & Focus', icon: Heart },
    { page: 'early_learning', label: 'Early Learning Studio', icon: Baby },
    { page: 'notifications', label: 'Notifications', icon: Bell },
    { page: 'profile_settings', label: 'Profile & Settings', icon: Settings },
  ];

  const enrolledIds = enrollments.map((e) => e.courseId);
  const myCourses =
    enrolledIds.length > 0
      ? courses.filter((c) => enrolledIds.includes(c.id))
      : courses.slice(0, 3);

  const completedTopicsCount = lessonProgress.filter((p) => p.completed).length;
  const studiedHours = Math.round((user.studiedMinutesThisWeek / 60) * 10) / 10;
  const goalPct = Math.min(
    100,
    Math.round((studiedHours / Math.max(1, user.weeklyGoalHours)) * 100),
  );

  const bookmarkedNotes = notes.filter((n) => bookmarkedNoteIds.includes(n.id));
  const recentNotes = notes.filter((n) => recentNoteIds.includes(n.id));

  const assignmentList = assessments.filter((a) => a.category === 'assignment');
  const examList = assessments.filter((a) =>
    ['official_exam', 'practice_quiz', 'past_paper'].includes(a.category),
  );

  const handleLogStudyMinutes = async (minutes: number) => {
    try {
      const res = await authFetch('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          studiedMinutesThisWeek: user.studiedMinutesThisWeek + minutes,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onUserUpdated(data.user);
      }
    } catch {
      // ignore network glitches
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await authFetch('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editFullName,
          educationLevel: editLevel,
          programmeName: editProgramme,
          institutionName: editInstitution,
          academicYear: editYear,
          preferredLanguage: editLang,
          weeklyGoalHours: Number(editGoal) || 5,
          reminderPreferences: reminders,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update profile.');
      onUserUpdated(data.user);
      setProfileMsg('Profile and study preferences saved.');
    } catch (err: unknown) {
      setProfileMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleVerifyEmail = async () => {
    const res = await authFetch('/api/auth/verify-email', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      onUserUpdated(data.user);
    }
  };

  // June/Current calendar helper
  const todayDate = new Date().getDate();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-slate-50 dark:bg-slate-950">
      {/* Left Royal Cobalt Sidebar matching Reference Image 2 */}
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 bg-gradient-to-b from-[#155EEF] to-[#0E3EB0] text-white p-5">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/15">
            <DrozLogo
              size="sm"
              theme="dark"
              showTagline={true}
              onClick={() => onNavigate('home')}
            />
          </div>

          <nav className="space-y-1" aria-label="Student sidebar">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeSubPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white/20 text-white shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/15">
          <div className="p-3.5 rounded-2xl bg-white text-slate-900 space-y-2">
            <div className="flex items-center gap-2.5">
              <DrozBear size={46} withShirt={true} withGradCap={true} className="shrink-0" />
              <div>
                <p className="text-xs font-extrabold text-[#0B2256]">
                  {hasAcademyEntitlement
                    ? 'Academy Active'
                    : 'Droz Study Buddy'}
                </p>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {hasAcademyEntitlement
                    ? 'Live Google Meet & practice files unlocked.'
                    : 'Small daily steps build real mastery.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('computer_training')}
              className="w-full py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-xs font-bold transition-colors"
            >
              {hasAcademyEntitlement ? 'Open Academy' : 'Explore Computer Packages'}
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-sky-100 hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Utility Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your courses, lecture rooms, or notes..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63ED]"
            />
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="text-right">
              <p className="font-extrabold text-slate-900 dark:text-white">
                {user.fullName}
              </p>
              <p className="text-slate-500">
                {user.programmeName} · {user.academicYear}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile_settings')}
              className="w-9 h-9 rounded-full bg-[#1D63ED] text-white font-bold flex items-center justify-center shrink-0"
              title="Profile & Settings"
            >
              {user.fullName.slice(0, 2).toUpperCase()}
            </button>
          </div>
        </div>

        {/* Mobile Quick Tabs */}
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
          {sidebarItems.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => onNavigate(item.page)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                activeSubPage === item.page
                  ? 'bg-[#1D63ED] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ==================== SUB-PAGE: DASHBOARD ==================== */}
        {activeSubPage === 'dashboard' && (
          <div className="space-y-6">
            {/* Top Split: Welcome Hero Banner + 4-Metric KPI Box (matches Reference Image 2) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-8 rounded-3xl bg-gradient-to-br from-[#0A1838] via-[#0E2457] to-[#133A8A] text-white p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl droz-hero-mesh">
                <div className="space-y-3 relative z-10">
                  <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                    {user.educationLevel} · {user.institutionName}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                    Welcome back, {user.fullName.split(' ')[0]}
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/85 max-w-md">
                    You have reached {goalPct}% of your weekly study goal ({studiedHours} / {user.weeklyGoalHours} hrs). Keep going!
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {isAdminStaff && (
                      <button
                        type="button"
                        onClick={() => onNavigate('admin_dashboard')}
                        className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-xs font-extrabold shadow-md transition-colors flex items-center gap-1.5"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#091838]" />
                        <span>Open Admin Dashboard (Upload Notes)</span>
                      </button>
                    )}
                    {myCourses[0] && (
                      <button
                        type="button"
                        onClick={() => onEnterLectureRoom(myCourses[0].id)}
                        className="px-5 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition-colors"
                      >
                        Resume Lecture Room
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleLogStudyMinutes(30)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
                    >
                      +30m Log Study
                    </button>
                  </div>
                </div>

                {/* Circular Progress Metrics */}
                <div className="flex items-center gap-4 shrink-0 relative z-10">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full border-4 border-amber-400 bg-white/5 flex items-center justify-center text-base font-black tabular-nums">
                      {user.streakDays}
                    </div>
                    <span className="text-[11px] text-amber-200 font-semibold block mt-1">
                      Day Streak
                    </span>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full border-4 border-sky-400 bg-white/5 flex items-center justify-center text-base font-black tabular-nums">
                      {completedTopicsCount}
                    </div>
                    <span className="text-[11px] text-sky-200 font-semibold block mt-1">
                      Topics Done
                    </span>
                  </div>
                </div>
              </div>

              {/* 4-Card Stats Box */}
              <div className="xl:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-2 gap-3 shadow-sm">
                {[
                  { label: 'My Courses', val: String(myCourses.length), accent: 'text-[#1D63ED]' },
                  { label: 'Saved Notes', val: String(bookmarkedNotes.length), accent: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Study Hours', val: `${studiedHours} hrs`, accent: 'text-teal-600 dark:text-teal-400' },
                  { label: 'Certificates', val: String(certificates.length), accent: 'text-indigo-600 dark:text-indigo-400' },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 flex flex-col justify-between droz-card-lift border border-slate-100 dark:border-slate-800"
                  >
                    <span className={`text-xs font-bold ${stat.accent}`}>
                      {stat.label}
                    </span>
                    <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-1">
                      {stat.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Middle Split: Continue Learning + Study Calendar */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Continue Learning
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalogue')}
                    className="text-xs font-bold text-[#1D63ED] hover:underline"
                  >
                    Browse All Courses
                  </button>
                </div>

                <div className="space-y-3">
                  {myCourses
                    .filter(
                      (c) =>
                        !search ||
                        c.title.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((course) => {
                      const cTopics = topics.filter(
                        (t) => t.courseId === course.id,
                      );
                      const doneCount = lessonProgress.filter(
                        (p) => p.courseId === course.id && p.completed,
                      ).length;
                      const pct = cTopics.length
                        ? Math.round((doneCount / cTopics.length) * 100)
                        : 0;
                      return (
                        <div
                          key={course.id}
                          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 droz-card-lift"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={getCourseThumbUrl(course.thumbnailKey)}
                              alt={course.title}
                              className="w-16 h-14 rounded-xl object-cover shrink-0"
                            />
                            <div className="space-y-1">
                              <p className="text-xs text-slate-500 font-medium">
                                {course.code} · {course.programmeName}
                              </p>
                              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                {course.title}
                              </h3>
                              <div className="flex items-center gap-3">
                                <div className="w-36 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full bg-[#1D63ED] rounded-full"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs text-slate-500 tabular-nums">
                                  {doneCount}/{cTopics.length} Topics ({pct}%)
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onEnterLectureRoom(course.id)}
                            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-[#1D63ED] hover:text-white hover:border-[#1D63ED] text-xs font-bold whitespace-nowrap transition-colors self-start sm:self-center"
                          >
                            Resume Lesson
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Study Calendar Card */}
              <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 droz-card-lift">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-[#1D63ED]" />
                    <span>Study Calendar</span>
                  </h2>
                  <span className="text-xs text-slate-500">December 2026</span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                    const isToday = day === todayDate;
                    const hasClass = [2, 5, 10, 14, 17, 22, 28].includes(day);
                    return (
                      <div
                        key={day}
                        className={`py-1.5 rounded-lg font-semibold ${
                          isToday
                            ? 'bg-[#1D63ED] text-white'
                            : hasClass
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    Daily Reminder: {user.reminderPreferences?.preferredTime || '19:00'}
                  </p>
                  <p>Blue dates mark upcoming live workshops & deadlines.</p>
                </div>
              </div>
            </div>

            {/* Study Focus Timer & Quick Wellness Strip */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
              <div className="xl:col-span-5">
                <StudyFocusTimer
                  onSessionComplete={(mins) => handleLogStudyMinutes(mins)}
                />
              </div>
              <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4 droz-card-lift">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" />
                      <span>Student Wellness & Healthy Study</span>
                    </p>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Keep Your Mind Sharp & Body Energized
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                      Completing a Focus Sprint automatically logs your study minutes to PostgreSQL. Pair deep focus with affordable Tanzanian student nutrition, hydration breaks, and the 50/10 eye-rest rule.
                    </p>
                  </div>
                  <DrozBear size={62} withShirt={true} className="hidden sm:block shrink-0" />
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('wellness')}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
                  >
                    Open Wellness & Food Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('early_learning')}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors"
                  >
                    Early Learning Studio
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Split: Upcoming Live Classes + Recent/Saved Notes */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 droz-card-lift">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#1D63ED]" />
                  <span>Upcoming Live Classes</span>
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500">
                        <th className="pb-2 font-semibold">Class</th>
                        <th className="pb-2 font-semibold">Lecturer</th>
                        <th className="pb-2 font-semibold">Schedule</th>
                        <th className="pb-2 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {liveClasses.map((cls) => {
                        const locked =
                          cls.requiresPaidEntitlement && !hasAcademyEntitlement;
                        return (
                          <tr key={cls.id}>
                            <td className="py-3 pr-3 font-bold text-slate-900 dark:text-white">
                              {cls.title}
                            </td>
                            <td className="py-3 pr-3 text-slate-500">
                              {cls.instructorName}
                            </td>
                            <td className="py-3 pr-3 text-slate-500 whitespace-nowrap">
                              {cls.date} · {cls.startTime}
                            </td>
                            <td className="py-3 text-right">
                              {locked ? (
                                <button
                                  type="button"
                                  onClick={() => onNavigate('computer_training')}
                                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold whitespace-nowrap"
                                >
                                  Unlock
                                </button>
                              ) : (
                                <a
                                  href={cls.meetingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block px-3 py-1.5 rounded-lg bg-[#1D63ED] text-white font-bold whitespace-nowrap"
                                >
                                  Join Meet
                                </a>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 droz-card-lift">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Bookmarked & Recent Notes
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('my_notes')}
                    className="text-xs font-bold text-[#1D63ED]"
                  >
                    Open Library
                  </button>
                </div>

                <div className="space-y-2.5">
                  {bookmarkedNotes.length === 0 &&
                  recentNotes.length === 0 &&
                  notes.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 space-y-2">
                      <p>No notes or summaries uploaded yet.</p>
                      {isAdminStaff && (
                        <button
                          type="button"
                          onClick={() => onNavigate('admin_dashboard')}
                          className="text-xs font-bold text-[#1D63ED] hover:underline"
                        >
                          Upload Notes & Summaries →
                        </button>
                      )}
                    </div>
                  ) : (
                    (bookmarkedNotes.length > 0
                      ? bookmarkedNotes
                      : recentNotes.length > 0
                      ? recentNotes
                      : notes
                    )
                      .slice(0, 4)
                      .map((n) => (
                        <div
                          key={n.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {n.resourceKind === 'summary' ? 'SUMMARY' : 'NOTES'} · {n.courseCode} · {n.fileType} · {n.fileSizeDisplay}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenNoteViewer(n)}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold shrink-0"
                          >
                            Read
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SUB-PAGE: MY COURSES ==================== */}
        {activeSubPage === 'my_courses' && (
          <div className="space-y-5">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              My Enrolled Courses & Lecture Rooms
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myCourses.map((course) => (
                <div
                  key={course.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    {course.code} · {course.semester}
                  </p>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500">{course.instructorName}</p>
                  <button
                    type="button"
                    onClick={() => onEnterLectureRoom(course.id)}
                    className="w-full py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Enter Lecture Room</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== SUB-PAGE: MY NOTES & SAVED ==================== */}
        {activeSubPage === 'my_notes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                My Notes, Bookmarks & Recently Viewed
              </h1>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
              >
                Explore Full Library
              </button>
            </div>
            {bookmarkedNotes.length === 0 && notes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No lecture notes or summaries uploaded yet.
                </p>
                {isAdminStaff && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin_dashboard')}
                    className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                  >
                    Upload First Notes & Summary
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(bookmarkedNotes.length > 0 ? bookmarkedNotes : notes).map((n) => (
                  <div
                    key={n.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        <span className="font-bold text-[#1D63ED]">
                          {n.resourceKind === 'summary' ? 'SUMMARY' : 'FULL NOTES'}
                        </span>{' '}
                        · {n.educationLevel} · {n.courseCode} · {n.fileType}
                      </p>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {n.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenNoteViewer(n)}
                      className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#1D63ED] dark:text-sky-400 text-xs font-bold shrink-0"
                    >
                      Open Reader
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== SUB-PAGE: ASSIGNMENTS & EXAMINATIONS ==================== */}
        {(activeSubPage === 'assignments' || activeSubPage === 'examinations') && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                {activeSubPage === 'assignments'
                  ? 'Assignments & Practical Submissions'
                  : 'Examinations & Practice Quizzes'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Practice quizzes provide instant revision feedback; official examinations are marked and recorded with timestamps.
              </p>
            </div>

            <div className="space-y-3">
              {(activeSubPage === 'assignments' ? assignmentList : examList).map(
                (a) => {
                  const sub = submissions.find((s) => s.assessmentId === a.id);
                  const course = courses.find((c) => c.id === a.courseId);
                  return (
                    <div
                      key={a.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500">
                          {course?.code || 'COURSE'} ·{' '}
                          {a.category === 'official_exam'
                            ? 'OFFICIAL TIMED EXAMINATION'
                            : a.category === 'assignment'
                            ? 'PRACTICAL ASSIGNMENT'
                            : 'PRACTICE ASSESSMENT'}{' '}
                          · {a.durationMinutes} mins
                          {a.dueDate ? ` · Due ${a.dueDate}` : ''}
                        </p>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {a.title}
                        </h3>
                        {sub && (
                          <p className="text-xs font-semibold text-emerald-600">
                            Latest Score: {sub.totalScore}/{sub.maxScore} ({sub.status})
                          </p>
                        )}
                      </div>
                      {course && (
                        <button
                          type="button"
                          onClick={() => onEnterLectureRoom(course.id)}
                          className="px-4 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold whitespace-nowrap"
                        >
                          Open in Lecture Room
                        </button>
                      )}
                    </div>
                  );
                },
              )}
            </div>
          </div>
        )}

        {/* ==================== SUB-PAGE: WELLNESS & FOCUS ==================== */}
        {activeSubPage === 'wellness' && (
          <WellnessSection
            onBackToDashboard={() => onNavigate('dashboard')}
            language={user.preferredLanguage === 'SW' ? 'SW' : 'EN'}
          />
        )}

        {/* ==================== SUB-PAGE: NOTIFICATIONS ==================== */}
        {activeSubPage === 'notifications' && (
          <div className="space-y-5 max-w-3xl">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                Notification Center
              </h1>
              <button
                type="button"
                onClick={async () => {
                  await authFetch('/api/notifications/mark-all-read', {
                    method: 'POST',
                  });
                  onNotificationsCleared();
                }}
                className="text-xs font-bold text-[#1D63ED] hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border ${
                    n.isRead
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== SUB-PAGE: PROFILE & SETTINGS ==================== */}
        {activeSubPage === 'profile_settings' && (
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                Student Profile, Academic Track & Study Reminders
              </h1>
              {!user.emailVerified && (
                <button
                  type="button"
                  onClick={handleVerifyEmail}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Verify Email Now
                </button>
              )}
            </div>

            {profileMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {profileMsg}
              </div>
            )}

            <form
              onSubmit={handleSaveProfile}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Full Name</label>
                  <input
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Email Status</label>
                  <div className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 text-sm flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#1D63ED]" />
                    <span>
                      {user.email} ({user.emailVerified ? 'Verified' : 'Unverified'})
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Education Level</label>
                  <select
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {levels.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Programme / Track</label>
                  <select
                    value={editProgramme}
                    onChange={(e) => setEditProgramme(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {programmes.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Institution</label>
                  <input
                    value={editInstitution}
                    onChange={(e) => setEditInstitution(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Academic Year / Form</label>
                  <input
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Language</label>
                  <select
                    value={editLang}
                    onChange={(e) => setEditLang(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="EN">English</option>
                    <option value="SW">Kiswahili</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#1D63ED]" />
                  <span>Study Goal & Notification Preferences</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Weekly Study Target (hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={editGoal}
                      onChange={(e) => setEditGoal(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Daily Study Reminder Time
                    </label>
                    <input
                      type="time"
                      value={reminders.preferredTime}
                      onChange={(e) =>
                        setReminders({ ...reminders, preferredTime: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-xs pt-1">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={reminders.notes}
                      onChange={(e) =>
                        setReminders({ ...reminders, notes: e.target.checked })
                      }
                    />
                    <span>New Notes Alerts</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={reminders.deadlines}
                      onChange={(e) =>
                        setReminders({ ...reminders, deadlines: e.target.checked })
                      }
                    />
                    <span>Assignment & Exam Deadlines</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={reminders.liveClasses}
                      onChange={(e) =>
                        setReminders({ ...reminders, liveClasses: e.target.checked })
                      }
                    />
                    <span>Live Lesson Reminders</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-2.5 rounded-xl bg-[#1D63ED] text-white text-sm font-bold"
              >
                {profileSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
