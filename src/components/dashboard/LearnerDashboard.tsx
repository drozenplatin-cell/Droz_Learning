import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Library,
  Laptop,
  Video,
  Wrench,
  Heart,
  Bell,
  User,
  Search,
  Calendar,
  Clock,
  Download,
  Eye,
  Play,
  ChevronRight,
  Award,
  Bookmark,
  Flame,
  Plus,
  Minus,
  Lock,
  ExternalLink
} from 'lucide-react';
import { DrozBear } from '../common/DrozBear.tsx';
import { StudyFocusTimer } from '../study/StudyFocusTimer.tsx';
import { Course, NoteResource, LiveClass, UserProfile } from '../../types/index.ts';

interface LearnerDashboardProps {
  user: UserProfile;
  courses: Course[];
  upcomingClasses: LiveClass[];
  recentNotes: NoteResource[];
  bookmarkedNoteIds: string[];
  onToggleBookmark: (noteId: string) => void;
  hasAcademyEntitlement: boolean;
  soundEnabled: boolean;
  unreadNotificationsCount: number;
  onNavigate: (tab: string) => void;
  onSelectCourse: (courseId: string) => void;
  onSelectNote: (note: NoteResource) => void;
  onDownloadNote: (note: NoteResource) => void;
  onOpenNotifications: () => void;
  onOpenLiveClass: (liveClass: LiveClass) => void;
  onOpenAuth: () => void;
  language: 'EN' | 'SW';
}

export const LearnerDashboard: React.FC<LearnerDashboardProps> = ({
  user,
  courses: _courses,
  upcomingClasses,
  recentNotes,
  bookmarkedNoteIds,
  onToggleBookmark,
  hasAcademyEntitlement,
  soundEnabled,
  unreadNotificationsCount,
  onNavigate,
  onSelectCourse,
  onSelectNote,
  onDownloadNote,
  onOpenNotifications,
  onOpenLiveClass,
  onOpenAuth,
  language
}) => {
  const [activeSidebarTab, setActiveSidebarTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(user.weeklyGoalHours || 5);
  const [studiedMinutes, setStudiedMinutes] = useState(Math.round((user.studiedHoursThisWeek || 3) * 60));
  const [notesViewMode, setNotesViewMode] = useState<'recent' | 'saved'>('recent');

  const studiedHours = Number((studiedMinutes / 60).toFixed(1));
  const goalPercentage = Math.min(100, Math.round((studiedHours / Math.max(1, weeklyGoalHours)) * 100));

  const sidebarLinks = [
    { id: 'dashboard', label: language === 'SW' ? 'Dashibodi' : 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: language === 'SW' ? 'Kozi Zangu' : 'My Courses', icon: BookOpen },
    { id: 'notes', label: language === 'SW' ? 'Maktaba ya Noti' : 'Notes Library', icon: Library },
    { id: 'academy', label: 'Computer Academy', icon: Laptop },
    { id: 'live', label: language === 'SW' ? 'Madarasa Live' : 'Live Classes', icon: Video },
    { id: 'player', label: language === 'SW' ? 'Zana za Kusomea' : 'Study Studio', icon: Wrench },
    { id: 'wellness', label: language === 'SW' ? 'Afya na Chakula' : 'Wellness', icon: Heart },
    {
      id: 'notifications',
      label: language === 'SW' ? 'Taarifa' : 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined
    },
    { id: 'profile', label: language === 'SW' ? 'Wasifu' : 'Profile', icon: User }
  ];

  const handleSidebarClick = (id: string) => {
    setActiveSidebarTab(id);
    if (id === 'notifications') {
      onOpenNotifications();
    } else if (id === 'profile') {
      onOpenAuth();
    } else if (['notes', 'academy', 'wellness', 'player'].includes(id)) {
      onNavigate(id);
    }
  };

  const continueCards = [
    {
      id: 'course-math-f1',
      subject: 'Mathematics',
      level: 'Standard 7 / Form 1',
      unit: 'Lesson 2: Linear Equations',
      progress: 60,
      accent: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
      bar: 'bg-[#1D63ED]'
    },
    {
      id: 'course-cs-academy',
      subject: 'Computer Basics',
      level: 'Computer Academy',
      unit: 'Module 2: Windows & Files',
      progress: 40,
      accent: 'bg-blue-50 text-[#1D63ED] dark:bg-blue-500/15 dark:text-sky-400',
      bar: 'bg-[#29B6F6]'
    },
    {
      id: 'course-bio-f3',
      subject: 'Biology',
      level: 'O-Level (Form 3)',
      unit: 'Cell Structure & Enzymes',
      progress: 25,
      accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
      bar: 'bg-emerald-500'
    }
  ];

  const filteredContinue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return continueCards;
    return continueCards.filter(
      c =>
        c.subject.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q) ||
        c.unit.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return upcomingClasses;
    return upcomingClasses.filter(
      c =>
        c.title.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.courseTitle.toLowerCase().includes(q)
    );
  }, [upcomingClasses, searchQuery]);

  const displayedNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let base = notesViewMode === 'saved'
      ? recentNotes.filter(n => bookmarkedNoteIds.includes(n.id))
      : recentNotes;
    if (q) {
      base = base.filter(
        n =>
          n.title.toLowerCase().includes(q) ||
          n.subject.toLowerCase().includes(q) ||
          n.level.toLowerCase().includes(q)
      );
    }
    return base.slice(0, 4);
  }, [recentNotes, bookmarkedNoteIds, notesViewMode, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* 1. Royal Navy Sidebar matching Showcase Panel 2 */}
      <aside className="w-full md:w-64 xl:w-72 bg-[#0B1E47] text-slate-200 border-r border-white/10 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#29B6F6] block">
                Study Workspace
              </span>
              <span className="text-sm font-extrabold text-white">Learner Portal</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-[11px] font-semibold text-sky-200 hover:text-white underline-offset-2 hover:underline"
            >
              Home
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {sidebarLinks.map(link => {
              const Icon = link.icon;
              const isActive = activeSidebarTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleSidebarClick(link.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1D63ED] text-white font-bold shadow-sm'
                      : 'text-sky-100/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#FACC15]' : 'text-sky-300/80'}`} />
                    <span>{link.label}</span>
                  </div>
                  {link.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white tabular-nums">
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Motivational Bear Study Companion Widget */}
        <div className="p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-white/8 border border-white/10 text-center">
            <div className="flex justify-center mb-1.5">
              <DrozBear size={54} withShirt={true} />
            </div>
            <h4 className="text-xs font-bold text-white">Keep Going, {user.name.split(' ')[0]}!</h4>
            <p className="text-[11px] text-sky-200/80 mt-0.5">
              Small consistent sprints lead to mastery.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full pt-3 border-t border-white/10 flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center font-extrabold text-[#0B1E47] text-xs shrink-0">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="font-bold text-white text-xs block truncate">{user.name}</span>
              <span className="text-[10px] text-sky-300 capitalize block">{user.educationLevel}</span>
            </div>
          </button>
        </div>
      </aside>

      {/* 2. Bright Airy Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Search & Profile Bar */}
        <div className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm sticky top-0 z-20">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search your courses, notes, or live classes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenNotifications}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors"
              aria-label="Dashboard notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center absolute -top-0.5 -right-0.5 tabular-nums">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-slate-800 text-left"
            >
              <div className="w-8 h-8 rounded-full bg-[#1D63ED] flex items-center justify-center font-bold text-white text-xs">
                {user.name.charAt(0)}
              </div>
              <div className="hidden sm:block text-xs">
                <span className="font-bold text-slate-900 dark:text-white block leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-[#1D63ED] dark:text-sky-400 font-semibold">
                  {user.educationLevel}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-7 max-w-7xl 2xl:max-w-[1800px] w-full mx-auto">
          {/* Welcome + Weekly Goal + Study Focus Timer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Welcome Card */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-gradient-to-br from-[#0B1E47] via-[#12306E] to-[#1D63ED] text-white relative overflow-hidden flex flex-col justify-between gap-4 shadow-lg">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#FACC15] uppercase tracking-wider block">
                    Welcome back, {user.name.split(' ')[0]}
                  </span>
                  <h1 className="text-2xl font-black text-white tracking-tight leading-snug">
                    Keep going, your future is bright!
                  </h1>
                  <p className="text-sky-100/85 text-xs leading-relaxed">
                    Continue your active lessons, review saved notes, or start a 25-minute focus sprint.
                  </p>
                </div>
                <div className="shrink-0 hidden sm:block">
                  <DrozBear size={86} withShirt={true} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('player')}
                  className="px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Continue Studies</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('notes')}
                  className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-colors"
                >
                  Browse Free Notes
                </button>
              </div>
            </div>

            {/* Interactive Weekly Goal & Streak Card */}
            <div className="lg:col-span-3 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <Calendar className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
                    <span>Weekly Study Goal</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setWeeklyGoalHours(h => Math.max(1, h - 1))}
                      className="p-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                      aria-label="Decrease weekly goal hours"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeeklyGoalHours(h => Math.min(40, h + 1))}
                      className="p-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                      aria-label="Increase weekly goal hours"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl font-black text-[#0B1E47] dark:text-white tabular-nums">
                    {studiedHours} / {weeklyGoalHours} hrs
                  </span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {goalPercentage}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#1D63ED] to-[#29B6F6] rounded-full transition-all duration-500"
                    style={{ width: `${goalPercentage}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                  <Flame className="w-4 h-4" />
                  <span>4-day study streak</span>
                </span>
                <button
                  type="button"
                  onClick={() => setStudiedMinutes(m => m + 30)}
                  className="font-bold text-[#1D63ED] dark:text-sky-400 hover:underline"
                >
                  +30m log
                </button>
              </div>
            </div>

            {/* Live Interactive Study Focus Timer */}
            <div className="lg:col-span-4">
              <StudyFocusTimer
                soundEnabled={soundEnabled}
                onSessionComplete={mins => setStudiedMinutes(m => m + mins)}
              />
            </div>
          </div>

          {/* Continue Learning Cards */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                Continue Learning
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('player')}
                className="text-xs font-bold text-[#1D63ED] dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                <span>Open Study Studio</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredContinue.map(item => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${item.accent}`}>
                      {item.subject}
                    </div>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                      {item.progress}%
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.level}</p>
                    <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm mt-0.5">
                      {item.unit}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.bar}`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(item.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#0B1E47] hover:bg-[#14306B] dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs transition-colors shrink-0"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Google Meet Live Classes & Recent/Saved Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Live Classes */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
                  <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm">
                    Upcoming Live Classes (Google Meet)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('academy')}
                  className="text-xs font-bold text-[#1D63ED] dark:text-sky-400 hover:underline"
                >
                  Schedule
                </button>
              </div>

              <div className="space-y-3">
                {filteredClasses.map(cls => {
                  const locked = cls.requiresPaidEntitlement && !hasAcademyEntitlement;
                  return (
                    <div
                      key={cls.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs leading-snug line-clamp-1">
                            {cls.title}
                          </h4>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                            {cls.date}, {cls.startTime} – {cls.endTime} · {cls.instructor}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenLiveClass(cls)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1 transition-colors ${
                          locked
                            ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300'
                            : 'bg-[#1D63ED] hover:bg-[#1650C5] text-white'
                        }`}
                      >
                        {locked ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Enroll</span>
                          </>
                        ) : (
                          <>
                            <span>Join Meet</span>
                            <ExternalLink className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent & Bookmarked Notes */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  <Library className="w-4 h-4 text-amber-500" />
                  <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm">Study Notes</h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setNotesViewMode('recent')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        notesViewMode === 'recent'
                          ? 'bg-white dark:bg-slate-700 text-[#0B1E47] dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Recent
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotesViewMode('saved')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        notesViewMode === 'saved'
                          ? 'bg-white dark:bg-slate-700 text-[#0B1E47] dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Saved ({bookmarkedNoteIds.length})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('notes')}
                    className="text-xs font-bold text-[#1D63ED] dark:text-sky-400 hover:underline"
                  >
                    All Notes
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {displayedNotes.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400">
                    {notesViewMode === 'saved'
                      ? 'Bookmark notes in the Notes Library to keep quick-revision shortcuts here.'
                      : 'No matching notes found.'}
                  </div>
                ) : (
                  displayedNotes.map(note => {
                    const isBookmarked = bookmarkedNoteIds.includes(note.id);
                    return (
                      <div
                        key={note.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold text-[11px]">
                            {note.fileType}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs leading-snug truncate">
                              {note.title}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                              {note.subject} · {note.fileSize} · {note.publishedDate}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(note.id)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isBookmarked
                                ? 'text-amber-500 bg-amber-100 dark:bg-amber-500/20'
                                : 'text-slate-400 hover:text-[#1D63ED] hover:bg-slate-200/60 dark:hover:bg-slate-700'
                            }`}
                            aria-label={isBookmarked ? `Remove bookmark for ${note.title}` : `Bookmark ${note.title}`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectNote(note)}
                            className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:text-[#1D63ED]"
                            title="Read note"
                            aria-label={`Read ${note.title}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadNote(note)}
                            className="p-1.5 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] text-white"
                            title="Download note"
                            aria-label={`Download ${note.title}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Trust Banner */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-around gap-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold">
              <Video className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
              <span>Live Online Classes (Google Meet)</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>100% Free Un-truncated Notes</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Verified Certificate of Completion</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
