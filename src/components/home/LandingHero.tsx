import React from 'react';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Clock,
  Award,
  ShieldCheck,
  CheckCircle2,
  Laptop
} from 'lucide-react';
import { DrozBear } from '../common/DrozBear.tsx';

interface LandingHeroProps {
  onGetStarted: () => void;
  onExploreNotes: () => void;
  onOpenAcademy: () => void;
  language: 'EN' | 'SW';
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onGetStarted,
  onExploreNotes,
  onOpenAcademy,
  language
}) => {
  return (
    <section className="relative overflow-hidden py-12 lg:py-20 bg-gradient-to-br from-[#071430] via-[#0F275C] to-[#133A82] text-white">
      {/* Subtle geometric blueprint overlay */}
      <div className="absolute inset-0 bg-navy-blueprint opacity-70 pointer-events-none" />
      <div className="absolute -top-24 right-1/4 w-[34rem] h-[34rem] bg-[#29B6F6]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/5 w-[28rem] h-[28rem] bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headlines & Actions */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-sky-300">
              <span className="w-6 h-0.5 bg-[#29B6F6] rounded-full" />
              <span>Study with Droz • Chekechea to University</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black text-white tracking-tight leading-[1.08] text-balance">
              Learn Anytime, Anywhere{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FACC15] via-amber-300 to-[#29B6F6]">
                With Droz Learning
              </span>
            </h1>

            <p className="text-sky-100/85 text-base sm:text-lg leading-relaxed max-w-2xl">
              {language === 'SW'
                ? 'Jukwaa lako kamili la elimu kuanzia chekechea hadi chuo kikuu na mafunzo ya vitendo ya kompyuta. Pata noti za bure, video, majaribio, na madarasa ya moja kwa moja.'
                : 'Your complete learning companion from chekechea to university and career skills. Access unabridged notes, guided lessons, practical computer training, and live classes in one clean space.'}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onGetStarted}
                className="px-7 py-3.5 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] text-sm sm:text-base font-extrabold shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 transition-all flex items-center gap-2"
              >
                <span>{language === 'SW' ? 'Anza Kusoma' : 'Get Started'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onExploreNotes}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm sm:text-base font-semibold backdrop-blur-sm transition-all flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5 text-[#29B6F6]" />
                <span>{language === 'SW' ? 'Maktaba ya Noti' : 'Explore Free Notes'}</span>
              </button>
            </div>

            {/* Clean Value Propositions */}
            <div className="pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-sky-100">
                <GraduationCap className="w-4 h-4 text-[#FACC15] shrink-0" />
                <span>All 10 Education Levels</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-sky-100">
                <Award className="w-4 h-4 text-[#29B6F6] shrink-0" />
                <span>100% Free Full Notes</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-sky-100">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Study at Your Pace</span>
              </div>
            </div>
          </div>

          {/* Right Column: Study Companion Showcase Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-3xl bg-white/98 text-slate-900 p-6 sm:p-7 shadow-2xl border border-white/40 relative">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1D63ED] uppercase tracking-wider">
                  <Laptop className="w-4 h-4" />
                  <span>Droz Computer Academy</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  3-Month Guarantee
                </span>
              </div>

              <div className="flex items-center gap-5 py-5">
                <div className="shrink-0 bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl p-2 border border-sky-100">
                  <DrozBear size={112} withShirt={true} withGradCap={true} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-extrabold text-[#0B1E47] leading-snug">
                    Practical Computer Training
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Master Windows, MS Word, Excel Formulas, PowerPoint, Email & Cyber Safety in 15 guided modules.
                  </p>
                </div>
              </div>

              <div className="space-y-2 py-3 px-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Live Google Meet & Recorded Lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1D63ED] shrink-0" />
                  <span>Verified CRDB Enrollment & Completion Review</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    3-Month Comprehensive
                  </span>
                  <span className="text-xl font-black text-[#0B1E47] tabular-nums">
                    TZS 120,000
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAcademy}
                  className="px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <span>Explore Academy</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
