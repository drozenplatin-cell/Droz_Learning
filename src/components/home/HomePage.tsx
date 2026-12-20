import React from 'react';
import {
  Download,
  Eye,
  ArrowRight,
  Video,
  CheckCircle2,
  Compass,
  TrendingUp,
  Laptop,
  Award,
  Bookmark
} from 'lucide-react';
import { LandingHero } from './LandingHero.tsx';
import { EducationLevelsGrid } from './EducationLevelsGrid.tsx';
import { EducationLevel, NoteResource } from '../../types/index.ts';
import { DEFAULT_ACADEMY_PACKAGES, formatTZS } from '../../utils/pricing.ts';

interface HomePageProps {
  levels: EducationLevel[];
  popularNotes: NoteResource[];
  bookmarkedNoteIds: string[];
  onToggleBookmark: (noteId: string) => void;
  onSelectLevel: (levelId: string) => void;
  onSelectNote: (note: NoteResource) => void;
  onDownloadNote: (note: NoteResource) => void;
  onNavigate: (tab: string) => void;
  onOpenCheckout: (packageId: string) => void;
  language: 'EN' | 'SW';
}

export const HomePage: React.FC<HomePageProps> = ({
  levels,
  popularNotes,
  bookmarkedNoteIds,
  onToggleBookmark,
  onSelectLevel,
  onSelectNote,
  onDownloadNote,
  onNavigate,
  onOpenCheckout,
  language
}) => {
  return (
    <div className="w-full flex flex-col">
      {/* 1. Hero Section */}
      <LandingHero
        onGetStarted={() => onNavigate('dashboard')}
        onExploreNotes={() => onNavigate('notes')}
        onOpenAcademy={() => onNavigate('academy')}
        language={language}
      />

      {/* 2. Education Levels Section */}
      <EducationLevelsGrid
        levels={levels}
        onSelectLevel={onSelectLevel}
        language={language}
      />

      {/* 3. Free Notes Spotlight Section */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950 bg-study-grid border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-9 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>100% Free Educational Downloads</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E47] dark:text-white tracking-tight">
                {language === 'SW' ? 'Noti Maarufu za Masomo' : 'Popular Study Resources'}
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                Complete un-truncated notes, worked examples, and study worksheets ready to read or download.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D63ED] dark:text-sky-400 hover:underline transition-colors self-start sm:self-auto"
            >
              <span>{language === 'SW' ? 'Maktaba Yote' : 'Browse All Notes'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularNotes.slice(0, 6).map(note => {
              const isBookmarked = bookmarkedNoteIds.includes(note.id);
              return (
                <div
                  key={note.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 dark:hover:border-sky-500/40 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                        {note.subject} · {note.level}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                          {note.fileType}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(note.id)}
                          aria-label={isBookmarked ? `Remove bookmark for ${note.title}` : `Bookmark ${note.title}`}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isBookmarked
                              ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/15'
                              : 'text-slate-400 hover:text-[#1D63ED] hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-[#0B1E47] dark:text-white text-base leading-snug line-clamp-2 mb-2">
                      {note.title}
                    </h3>

                    <p className="text-slate-600 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">
                      {note.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                    <div className="text-slate-500 dark:text-slate-400 font-medium tabular-nums truncate">
                      {note.fileSize} · {note.publishedDate}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectNote(note)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#1D63ED] dark:text-sky-400" />
                        <span>Read</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadNote(note)}
                        className="px-3 py-1.5 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Droz Computer Academy Packages */}
      <section className="py-16 bg-white dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1D63ED] dark:text-sky-400 mb-2">
              <Laptop className="w-4 h-4" />
              <span>Droz Computer Academy</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E47] dark:text-white tracking-tight text-balance">
              Practical Computer Skills for a Brighter Future
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 leading-relaxed">
              Learn Windows, MS Word, Excel spreadsheets, PowerPoint presentations, cyber safety, and email etiquette through hands-on practice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
            {DEFAULT_ACADEMY_PACKAGES.map(pkg => {
              const isFeatured = Boolean(pkg.popular);
              return (
                <div
                  key={pkg.id}
                  className={`p-6 sm:p-7 rounded-3xl flex flex-col justify-between transition-all duration-200 relative ${
                    isFeatured
                      ? 'bg-gradient-to-b from-[#0B1E47] to-[#13387D] text-white shadow-2xl border-2 border-[#FACC15] md:-translate-y-2'
                      : 'bg-slate-50/80 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm'
                  }`}
                >
                  <div>
                    {isFeatured && (
                      <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FACC15] mb-2">
                        Most Popular · 3-Month Guarantee
                      </div>
                    )}
                    <h3
                      className={`text-lg font-extrabold mb-1 ${
                        isFeatured ? 'text-white' : 'text-[#0B1E47] dark:text-white'
                      }`}
                    >
                      {pkg.name}
                    </h3>
                    <p
                      className={`text-xs mb-5 ${
                        isFeatured ? 'text-sky-100/80' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {pkg.description}
                    </p>

                    <div
                      className={`mb-5 pb-4 border-b ${
                        isFeatured ? 'border-white/15' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span
                        className={`text-3xl font-black block tabular-nums ${
                          isFeatured ? 'text-white' : 'text-[#0B1E47] dark:text-white'
                        }`}
                      >
                        {formatTZS(pkg.totalFee)}
                      </span>
                      <span
                        className={`text-xs tabular-nums ${
                          isFeatured ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        TZS {pkg.monthlyFee.toLocaleString()}/month rate · {pkg.durationMonths}{' '}
                        {pkg.durationMonths === 1 ? 'month' : 'months'}
                      </span>
                    </div>

                    <ul
                      className={`space-y-2.5 text-xs mb-6 ${
                        isFeatured ? 'text-sky-50' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {pkg.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isFeatured ? 'text-[#FACC15]' : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onOpenCheckout(pkg.id)}
                      className={`w-full py-3 rounded-xl font-bold text-sm transition-all shadow-sm ${
                        isFeatured
                          ? 'bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47]'
                          : 'bg-[#1D63ED] hover:bg-[#1650C5] text-white'
                      }`}
                    >
                      Enroll Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('academy')}
                      className={`w-full py-1.5 text-center text-xs font-semibold transition-colors ${
                        isFeatured
                          ? 'text-sky-200 hover:text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#1D63ED] dark:hover:text-white'
                      }`}
                    >
                      View 15-Module Curriculum
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. How Droz Learning Works */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E47] dark:text-white">
              How Droz Learning Works
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
              A clear, encouraging pathway from exploring free resources to practical mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: '01', title: 'Discover', desc: 'Browse free syllabus notes and computer modules.', icon: Compass },
              { step: '02', title: 'Choose Level', desc: 'Pick Chekechea, Primary, O-Level, A-Level, or Academy.', icon: Award },
              { step: '03', title: 'Study', desc: 'Read distraction-free, join Google Meet, watch lessons.', icon: Video },
              { step: '04', title: 'Practise', desc: 'Complete Word/Excel projects, quizzes, and flashcards.', icon: Laptop },
              { step: '05', title: 'Track Mastery', desc: 'Log study streaks, focus sprints, and assessments.', icon: TrendingUp }
            ].map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 transition-colors shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xl font-black text-slate-300 dark:text-slate-700 font-mono tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
