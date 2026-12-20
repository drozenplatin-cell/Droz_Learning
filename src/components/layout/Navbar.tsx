import React, { useState } from 'react';
import {
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  LogIn,
  LayoutDashboard,
  Shield,
  Sparkles,
} from 'lucide-react';
import { DrozLogo } from '../common/DrozLogo.tsx';
import type { PlatformUser } from '../../types/platform.ts';

export type AppPage =
  | 'home'
  | 'levels'
  | 'catalogue'
  | 'course_details'
  | 'lecture_room'
  | 'notes'
  | 'note_viewer'
  | 'login'
  | 'register'
  | 'forgot_password'
  | 'dashboard'
  | 'my_courses'
  | 'my_notes'
  | 'assignments'
  | 'examinations'
  | 'ai_assistant'
  | 'computer_training'
  | 'early_learning'
  | 'wellness'
  | 'profile_settings'
  | 'notifications'
  | 'admin_dashboard'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  user: PlatformUser | null;
  unreadNotificationsCount: number;
  language: 'EN' | 'SW';
  onToggleLanguage: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  user,
  unreadNotificationsCount,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: Array<{ page: AppPage; label: string }> = [
    { page: 'home', label: language === 'SW' ? 'Nyumbani' : 'Home' },
    { page: 'catalogue', label: language === 'SW' ? 'Kozi' : 'Courses' },
    { page: 'notes', label: language === 'SW' ? 'Noti' : 'Notes' },
    { page: 'computer_training', label: 'Computer Training' },
    { page: 'ai_assistant', label: 'AI Tutor' },
  ];

  const isStaff =
    user &&
    (['super_admin', 'admin', 'content_manager', 'lecturer'].includes(user.role) ||
      user.email.toLowerCase() === 'drozenplatin@gmail.com');

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark & Official Logo */}
        <DrozLogo
          size="sm"
          theme="auto"
          showTagline={false}
          onClick={() => {
            onNavigate('home');
            setMobileMenuOpen(false);
          }}
        />

        {/* Zone 2: Clean Single-Line Typography Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active =
              currentPage === link.page ||
              (link.page === 'catalogue' &&
                (currentPage === 'levels' ||
                  currentPage === 'course_details' ||
                  currentPage === 'lecture_room'));
            return (
              <button
                key={link.page}
                type="button"
                onClick={() => onNavigate(link.page)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  active
                    ? 'text-[#1D63ED] dark:text-sky-400 border-[#1D63ED] dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0B1E47] dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Utility & Single Primary CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            title="Switch English / Kiswahili"
          >
            {language}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Toggle Light/Dark theme"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[#0B1E47]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {isStaff && (
            <button
              type="button"
              onClick={() => onNavigate('admin_dashboard')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0B1E47] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#1D63ED]" />
              <span>Admin</span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>{language === 'SW' ? 'Dashibodi' : 'Dashboard'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{language === 'SW' ? 'Ingia / Jisajili' : 'Sign In'}</span>
            </button>
          )}
        </div>

        {/* Mobile triggers */}
        <div className="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('ai_assistant')}
            className="p-2 rounded-lg text-[#1D63ED] dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open AI Tutor"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
            >
              Language: {language}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.page}
                type="button"
                onClick={() => {
                  onNavigate(link.page);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold ${
                  currentPage === link.page
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-400'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  onNavigate('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#1D63ED] text-white font-bold text-sm"
              >
                Open Student Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#1D63ED] text-white font-bold text-sm"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold"
                >
                  Register Account
                </button>
              </>
            )}
            {isStaff && (
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin_dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1E47] text-white font-bold text-sm"
              >
                Admin Console
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
