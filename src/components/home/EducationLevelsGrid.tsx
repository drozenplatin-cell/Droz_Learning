import React from 'react';
import {
  Baby,
  Sparkles,
  GraduationCap,
  BookOpen,
  Award,
  TrendingUp,
  Wrench,
  Briefcase,
  Building2,
  Cpu,
  ArrowRight
} from 'lucide-react';
import { EducationLevel } from '../../types/index.ts';

interface EducationLevelsGridProps {
  levels: EducationLevel[];
  onSelectLevel: (levelId: string) => void;
  language: 'EN' | 'SW';
}

export const EducationLevelsGrid: React.FC<EducationLevelsGridProps> = ({
  levels,
  onSelectLevel,
  language
}) => {
  const getIconConfig = (iconName: string) => {
    switch (iconName) {
      case 'Baby':
        return {
          icon: <Baby className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
          bg: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200/70 dark:border-amber-500/20'
        };
      case 'Sparkles':
        return {
          icon: <Sparkles className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
          bg: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200/70 dark:border-emerald-500/20'
        };
      case 'GraduationCap':
        return {
          icon: <GraduationCap className="w-6 h-6 text-rose-600 dark:text-rose-400" />,
          bg: 'bg-rose-50 dark:bg-rose-500/15 border-rose-200/70 dark:border-rose-500/20'
        };
      case 'BookOpen':
        return {
          icon: <BookOpen className="w-6 h-6 text-[#1D63ED] dark:text-blue-400" />,
          bg: 'bg-blue-50 dark:bg-blue-500/15 border-blue-200/70 dark:border-blue-500/20'
        };
      case 'Award':
        return {
          icon: <Award className="w-6 h-6 text-sky-600 dark:text-sky-400" />,
          bg: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200/70 dark:border-sky-500/20'
        };
      case 'TrendingUp':
        return {
          icon: <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
          bg: 'bg-purple-50 dark:bg-purple-500/15 border-purple-200/70 dark:border-purple-500/20'
        };
      case 'Wrench':
        return {
          icon: <Wrench className="w-6 h-6 text-teal-600 dark:text-teal-400" />,
          bg: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200/70 dark:border-teal-500/20'
        };
      case 'Briefcase':
        return {
          icon: <Briefcase className="w-6 h-6 text-orange-600 dark:text-orange-400" />,
          bg: 'bg-orange-50 dark:bg-orange-500/15 border-orange-200/70 dark:border-orange-500/20'
        };
      case 'Building2':
        return {
          icon: <Building2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
          bg: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200/70 dark:border-indigo-500/20'
        };
      case 'Cpu':
      default:
        return {
          icon: <Cpu className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />,
          bg: 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-200/70 dark:border-cyan-500/20'
        };
    }
  };

  return (
    <section className="py-14 sm:py-16 bg-white dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-9 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E47] dark:text-white tracking-tight">
              {language === 'SW' ? 'Ngazi za Elimu' : 'Education Levels'}
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
              {language === 'SW'
                ? 'Chagua ngazi yako uanze kusoma leo'
                : 'Choose your stage from Chekechea to University and start studying today'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectLevel('all')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D63ED] dark:text-sky-400 hover:underline transition-colors group self-start sm:self-auto"
          >
            <span>{language === 'SW' ? 'Tazama Kozi Zote' : 'View All Courses'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {levels.map(level => {
            const { icon, bg } = getIconConfig(level.iconName);
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => onSelectLevel(level.id)}
                className="group text-left p-4 sm:p-5 rounded-2xl bg-slate-50/70 hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 dark:hover:border-sky-400/40 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md"
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform ${bg}`}
                  >
                    {icon}
                  </div>
                  <h3 className="font-extrabold text-[#0B1E47] dark:text-white text-sm sm:text-base group-hover:text-[#1D63ED] dark:group-hover:text-sky-400 transition-colors line-clamp-1">
                    {level.name}
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mt-0.5">
                    {level.agesOrForms}
                  </span>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#1D63ED] dark:text-sky-400 font-semibold truncate">
                    {level.tagline}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1D63ED] dark:group-hover:text-sky-400 shrink-0 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
