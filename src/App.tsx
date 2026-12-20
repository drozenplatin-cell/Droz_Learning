/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { BookOpen, Home, Laptop, Library, Sparkles } from 'lucide-react';
import { auth, authFetch, logOutAll } from './lib/firebase.ts';
import { Navbar, type AppPage } from './components/layout/Navbar.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { DrozSplashLoader } from './components/common/DrozSplashLoader.tsx';
import { PublicHomeView } from './components/public/PublicHomeView.tsx';
import { DiscoveryAndInfoPages } from './components/public/DiscoveryAndInfoPages.tsx';
import { AuthPages } from './components/auth/AuthPages.tsx';
import { StudentWorkspace } from './components/dashboard/StudentWorkspace.tsx';
import { LectureRoomView } from './components/lecture/LectureRoomView.tsx';
import { NotesCenterView } from './components/notes/NotesCenterView.tsx';
import { AiAssistantView } from './components/ai/AiAssistantView.tsx';
import { ComputerTrainingView } from './components/academy/ComputerTrainingView.tsx';
import { AdminConsoleView } from './components/admin/AdminConsoleView.tsx';
import { EarlyLearningView } from './components/early/EarlyLearningView.tsx';
import { WellnessSection } from './components/wellness/WellnessSection.tsx';
import type {
  BootstrapPayload,
  DbNoteResource,
  DbProgramme,
  PlatformUser,
} from './types/platform.ts';

function pageFromPathname(pathname: string): AppPage {
  switch (pathname) {
    case '/levels':
      return 'levels';
    case '/courses':
      return 'catalogue';
    case '/notes':
      return 'notes';
    case '/computer-training':
      return 'computer_training';
    case '/early-learning':
      return 'early_learning';
    case '/wellness':
      return 'wellness';
    case '/ai-assistant':
      return 'ai_assistant';
    case '/login':
      return 'login';
    case '/register':
      return 'register';
    case '/forgot-password':
      return 'forgot_password';
    case '/dashboard':
      return 'dashboard';
    case '/my-courses':
      return 'my_courses';
    case '/my-notes':
      return 'my_notes';
    case '/assignments':
      return 'assignments';
    case '/examinations':
      return 'examinations';
    case '/notifications':
      return 'notifications';
    case '/settings':
      return 'profile_settings';
    case '/admin':
      return 'admin_dashboard';
    case '/about':
      return 'about';
    case '/contact':
      return 'contact';
    case '/privacy':
      return 'privacy';
    case '/terms':
      return 'terms';
    default:
      return 'home';
  }
}

function pathnameFromPage(page: AppPage): string {
  const map: Partial<Record<AppPage, string>> = {
    home: '/',
    levels: '/levels',
    catalogue: '/courses',
    notes: '/notes',
    computer_training: '/computer-training',
    early_learning: '/early-learning',
    wellness: '/wellness',
    ai_assistant: '/ai-assistant',
    login: '/login',
    register: '/register',
    forgot_password: '/forgot-password',
    dashboard: '/dashboard',
    my_courses: '/my-courses',
    my_notes: '/my-notes',
    assignments: '/assignments',
    examinations: '/examinations',
    notifications: '/notifications',
    profile_settings: '/settings',
    admin_dashboard: '/admin',
    about: '/about',
    contact: '/contact',
    privacy: '/privacy',
    terms: '/terms',
  };
  return map[page] || '/';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    typeof window !== 'undefined'
      ? pageFromPathname(window.location.pathname)
      : 'home',
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('droz_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });
  const [language, setLanguage] = useState<'EN' | 'SW'>('EN');

  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapPayload | null>(null);

  // Navigation context selections
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedNote, setSelectedNote] = useState<DbNoteResource | null>(null);
  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [catalogueLevelFilter, setCatalogueLevelFilter] = useState('all');
  const [catalogueProgrammeFilter, setCatalogueProgrammeFilter] = useState('all');
  const [aiInitialNoteId, setAiInitialNoteId] = useState<number | null>(null);
  const [aiInitialCourseTitle, setAiInitialCourseTitle] = useState('');
  const [pendingCheckoutPkg, setPendingCheckoutPkg] = useState<string | null>(null);

  const [bookmarkedNoteIds, setBookmarkedNoteIds] = useState<number[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('droz_note_bookmarks_v2');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore storage errors
      }
    }
    return [];
  });

  const [recentNoteIds, setRecentNoteIds] = useState<number[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('droz_recent_notes_v2');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore storage errors
      }
    }
    return [];
  });

  // Sync Tailwind dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('droz_theme', theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(
      'droz_note_bookmarks_v2',
      JSON.stringify(bookmarkedNoteIds),
    );
  }, [bookmarkedNoteIds]);

  useEffect(() => {
    window.localStorage.setItem(
      'droz_recent_notes_v2',
      JSON.stringify(recentNoteIds),
    );
  }, [recentNoteIds]);

  const loadBootstrap = useCallback(async (showSplash = false) => {
    if (showSplash) setBootLoading(true);
    setBootError(null);
    try {
      const res = await authFetch('/api/bootstrap');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load platform.');
      setData(json);
      if (json.user?.preferredLanguage === 'SW') {
        setLanguage('SW');
      }
    } catch (err: unknown) {
      setBootError(
        err instanceof Error ? err.message : 'Unable to connect to Droz Learning.',
      );
    } finally {
      setBootLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap(true);
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        loadBootstrap(false);
      }
    });
    return () => unsub();
  }, [loadBootstrap]);

  useEffect(() => {
    const onPop = () => {
      setCurrentPage(pageFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateTo = (page: AppPage) => {
    setCurrentPage(page);
    const path = pathnameFromPage(page);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterLectureRoom = async (courseId: number) => {
    setSelectedCourseId(courseId);
    if (data?.user) {
      authFetch(`/api/courses/${courseId}/enroll`, { method: 'POST' }).catch(
        () => {},
      );
    }
    navigateTo('lecture_room');
  };

  const handleEnrollCourse = async (courseId: number) => {
    if (!data?.user) {
      navigateTo('login');
      return;
    }
    const res = await authFetch(`/api/courses/${courseId}/enroll`, {
      method: 'POST',
    });
    if (res.status === 402) {
      const json = await res.json();
      setPendingCheckoutPkg(json.packageId || 'pkg-3-month');
      navigateTo('computer_training');
      return;
    }
    if (res.ok) {
      await loadBootstrap(false);
    }
  };

  const handleOpenNoteViewer = (note: DbNoteResource) => {
    setSelectedNote(note);
    setRecentNoteIds((prev) => [
      note.id,
      ...prev.filter((id) => id !== note.id),
    ].slice(0, 6));
    navigateTo('note_viewer');
  };

  const handleToggleBookmark = (noteId: number) => {
    setBookmarkedNoteIds((prev) =>
      prev.includes(noteId)
        ? prev.filter((id) => id !== noteId)
        : [noteId, ...prev],
    );
  };

  const handleAuthenticated = async (_user: PlatformUser) => {
    await loadBootstrap(false);
  };

  const handleLogout = async () => {
    await logOutAll();
    await loadBootstrap(false);
    navigateTo('home');
  };

  if (bootLoading && !data) {
    return <DrozSplashLoader label="Loading courses, lecture rooms & library..." />;
  }

  if (bootError && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Connection Interrupted
          </h1>
          <p className="text-xs text-slate-500">{bootError}</p>
          <button
            type="button"
            onClick={() => loadBootstrap(true)}
            className="px-6 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const state = data!;
  const user = state.user;
  const unreadNotifs = state.notifications.filter((n) => !n.isRead).length;
  const enrolledIds = state.enrollments.map((e) => e.courseId);
  const nowIso = new Date().toISOString();
  const hasAcademyEntitlement = state.entitlements.some(
    (e) => e.status === 'active' && String(e.expiresAt) > nowIso,
  );

  const isWorkspaceShell =
    [
      'dashboard',
      'my_courses',
      'my_notes',
      'assignments',
      'examinations',
      'profile_settings',
      'notifications',
      'wellness',
      'admin_dashboard',
    ].includes(currentPage) && Boolean(user);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        user={user}
        unreadNotificationsCount={unreadNotifs}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'EN' ? 'SW' : 'EN'))}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      <div className="flex-1">
        {currentPage === 'home' && (
          <PublicHomeView
            levels={state.educationLevels}
            programmes={state.programmes}
            courses={state.courses}
            packages={state.academyPackages}
            notesCount={state.notes.length}
            language={language}
            onSearchCourses={(q) => {
              setCatalogueSearch(q);
              setCatalogueLevelFilter('all');
              setCatalogueProgrammeFilter('all');
            }}
            onSelectLevel={(slug) => {
              setCatalogueLevelFilter(slug);
              setCatalogueProgrammeFilter('all');
            }}
            onOpenCourseDetails={(id) => {
              setSelectedCourseId(id);
              navigateTo('course_details');
            }}
            onEnterLectureRoom={handleEnterLectureRoom}
            onSelectProgramme={(prog: DbProgramme) => {
              setCatalogueProgrammeFilter(prog.name);
              setCatalogueLevelFilter('all');
            }}
            onNavigate={navigateTo}
            onOpenCheckout={(code) => {
              setPendingCheckoutPkg(code);
              navigateTo('computer_training');
            }}
          />
        )}

        {(currentPage === 'levels' ||
          currentPage === 'catalogue' ||
          currentPage === 'course_details' ||
          currentPage === 'about' ||
          currentPage === 'contact' ||
          currentPage === 'privacy' ||
          currentPage === 'terms') && (
          <DiscoveryAndInfoPages
            page={currentPage}
            levels={state.educationLevels}
            programmes={state.programmes}
            courses={state.courses}
            topics={state.topics}
            notes={state.notes}
            selectedCourseId={selectedCourseId}
            initialSearch={catalogueSearch}
            initialLevelFilter={catalogueLevelFilter}
            initialProgrammeFilter={catalogueProgrammeFilter}
            enrolledCourseIds={enrolledIds}
            hasAcademyEntitlement={hasAcademyEntitlement}
            onSelectCourseDetails={(id) => {
              setSelectedCourseId(id);
              navigateTo('course_details');
            }}
            onEnterLectureRoom={handleEnterLectureRoom}
            onEnrollCourse={handleEnrollCourse}
            onOpenCheckout={(code) => {
              setPendingCheckoutPkg(code);
              navigateTo('computer_training');
            }}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'lecture_room' && (
          <LectureRoomView
            courseId={selectedCourseId || state.courses[0]?.id || 1}
            user={user}
            hasAcademyEntitlement={hasAcademyEntitlement}
            onBack={() => navigateTo('catalogue')}
            onNavigate={navigateTo}
            onOpenNoteViewer={handleOpenNoteViewer}
            onAskAiAboutCourse={(courseTitle, noteId) => {
              setAiInitialCourseTitle(courseTitle);
              setAiInitialNoteId(noteId || null);
              navigateTo('ai_assistant');
            }}
            onOpenCheckout={(code) => {
              setPendingCheckoutPkg(code);
              navigateTo('computer_training');
            }}
            onProgressSynced={() => loadBootstrap(false)}
          />
        )}

        {(currentPage === 'notes' || currentPage === 'note_viewer') && (
          <NotesCenterView
            mode={currentPage === 'note_viewer' ? 'viewer' : 'library'}
            notes={state.notes}
            levels={state.educationLevels}
            programmes={state.programmes}
            selectedNote={selectedNote}
            bookmarkedNoteIds={bookmarkedNoteIds}
            recentNoteIds={recentNoteIds}
            user={user}
            hasAcademyEntitlement={hasAcademyEntitlement}
            onSelectNote={handleOpenNoteViewer}
            onCloseViewer={() => navigateTo('notes')}
            onToggleBookmark={handleToggleBookmark}
            onAskAiAboutNote={(note) => {
              setAiInitialNoteId(note.id);
              setAiInitialCourseTitle(note.programmeName);
              navigateTo('ai_assistant');
            }}
            onRequireLogin={() => navigateTo('login')}
            onOpenCheckout={() => navigateTo('computer_training')}
            onOpenAdminUpload={() => navigateTo('admin_dashboard')}
          />
        )}

        {(currentPage === 'login' ||
          currentPage === 'register' ||
          currentPage === 'forgot_password') && (
          <AuthPages
            mode={currentPage}
            levels={state.educationLevels}
            institutions={state.institutions}
            programmes={state.programmes}
            onNavigate={navigateTo}
            onAuthenticated={handleAuthenticated}
          />
        )}

        {(currentPage === 'dashboard' ||
          currentPage === 'my_courses' ||
          currentPage === 'my_notes' ||
          currentPage === 'assignments' ||
          currentPage === 'examinations' ||
          currentPage === 'profile_settings' ||
          currentPage === 'notifications' ||
          (currentPage === 'wellness' && Boolean(user))) && (
          <StudentWorkspace
            activeSubPage={currentPage}
            user={user}
            levels={state.educationLevels}
            programmes={state.programmes}
            courses={state.courses}
            topics={state.topics}
            notes={state.notes}
            enrollments={state.enrollments}
            lessonProgress={state.lessonProgress}
            assessments={state.assessments}
            submissions={state.submissions}
            liveClasses={state.liveClasses}
            certificates={state.certificates}
            notifications={state.notifications}
            bookmarkedNoteIds={bookmarkedNoteIds}
            recentNoteIds={recentNoteIds}
            hasAcademyEntitlement={hasAcademyEntitlement}
            onNavigate={navigateTo}
            onEnterLectureRoom={handleEnterLectureRoom}
            onOpenNoteViewer={handleOpenNoteViewer}
            onUserUpdated={(updatedUser) =>
              setData((prev) => (prev ? { ...prev, user: updatedUser } : prev))
            }
            onLogout={handleLogout}
            onNotificationsCleared={() => loadBootstrap(false)}
          />
        )}

        {currentPage === 'ai_assistant' && (
          <AiAssistantView
            courses={state.courses}
            notes={state.notes}
            initialNoteId={aiInitialNoteId}
            initialCourseTitle={aiInitialCourseTitle}
            language={language}
          />
        )}

        {currentPage === 'computer_training' && (
          <ComputerTrainingView
            user={user}
            packages={state.academyPackages}
            courses={state.courses}
            liveClasses={state.liveClasses}
            payments={state.payments}
            refundRequests={state.refundRequests}
            hasEntitlement={hasAcademyEntitlement}
            initialCheckoutCode={pendingCheckoutPkg}
            onClearCheckoutCode={() => setPendingCheckoutPkg(null)}
            onNavigate={navigateTo}
            onEnterLectureRoom={handleEnterLectureRoom}
            onDataRefresh={() => loadBootstrap(false)}
          />
        )}

        {currentPage === 'early_learning' && (
          <EarlyLearningView
            onBackToDashboard={() => navigateTo(user ? 'dashboard' : 'home')}
            language={language}
          />
        )}

        {currentPage === 'wellness' && !user && (
          <WellnessSection
            onBackToDashboard={() => navigateTo('home')}
            language={language}
          />
        )}

        {currentPage === 'admin_dashboard' && (
          <AdminConsoleView
            user={user}
            levels={state.educationLevels}
            programmes={state.programmes}
            courses={state.courses}
            notes={state.notes}
            assessments={state.assessments}
            submissions={state.submissions}
            packages={state.academyPackages}
            payments={state.payments}
            refundRequests={state.refundRequests}
            liveClasses={state.liveClasses}
            onDataRefresh={() => loadBootstrap(false)}
            onNavigate={navigateTo}
            onEnterLectureRoom={handleEnterLectureRoom}
          />
        )}
      </div>

      {!isWorkspaceShell && currentPage !== 'lecture_room' && (
        <Footer onNavigate={navigateTo} language={language} />
      )}

      {/* Compact Mobile Bottom Navigation */}
      <nav
        className="md:hidden sticky bottom-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-2 flex items-center justify-around"
        aria-label="Mobile quick navigation"
      >
        {[
          { page: 'home' as AppPage, label: 'Home', icon: Home },
          { page: 'catalogue' as AppPage, label: 'Courses', icon: BookOpen },
          { page: 'notes' as AppPage, label: 'Notes', icon: Library },
          { page: 'computer_training' as AppPage, label: 'Academy', icon: Laptop },
          { page: 'ai_assistant' as AppPage, label: 'AI Tutor', icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.page;
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => navigateTo(item.page)}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 ${
                active
                  ? 'text-[#1D63ED] dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
