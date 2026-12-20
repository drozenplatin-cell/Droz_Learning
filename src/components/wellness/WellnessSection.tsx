import React, { useState } from 'react';
import { Heart, Clock, Apple, AlertCircle } from 'lucide-react';
import { INITIAL_WELLNESS_ARTICLES } from '../../data/initialData.ts';
import { WellnessArticle } from '../../types/index.ts';

interface WellnessSectionProps {
  onBackToDashboard: () => void;
  language: 'EN' | 'SW';
}

export const WellnessSection: React.FC<WellnessSectionProps> = ({
  onBackToDashboard,
  language: _language
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeArticle, setActiveArticle] = useState<WellnessArticle | null>(
    INITIAL_WELLNESS_ARTICLES[0]
  );

  const categories = [
    { id: 'all', label: 'All Guides' },
    { id: 'Nutrition', label: 'Affordable Nutrition' },
    { id: 'Breakfast Ideas', label: 'Student Breakfast' },
    { id: 'Study Habits', label: 'Study & Hydration' }
  ];

  const filtered = INITIAL_WELLNESS_ARTICLES.filter(
    a => selectedCategory === 'all' || a.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10">
      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Heart className="w-4 h-4" />
              <span>Droz Wellness &amp; Food Guide</span>
            </div>
            <h1 className="text-3xl font-black text-[#0B1E47] dark:text-white">
              Student Health, Food &amp; Study Habits
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
              Practical nutrition using affordable Tanzanian staples, hydration routines, and healthy rest intervals.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED] text-xs font-bold text-[#1D63ED] dark:text-sky-400 shadow-xs"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                selectedCategory === c.id
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            {filtered.map(article => (
              <button
                key={article.id}
                type="button"
                onClick={() => setActiveArticle(article)}
                className={`w-full text-left p-5 rounded-2xl border transition-all ${
                  activeArticle?.id === article.id
                    ? 'bg-white dark:bg-slate-900 border-rose-500 shadow-md ring-1 ring-rose-500/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    {article.category}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
                    {article.budget}
                  </span>
                </div>
                <h3 className="font-bold text-[#0B1E47] dark:text-white text-base leading-snug mb-1">
                  {article.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {article.summary}
                </p>
              </button>
            ))}

            <div className="p-5 rounded-2xl bg-[#0B1E47] text-white space-y-2 shadow-sm">
              <div className="flex items-center gap-2 text-[#FACC15] font-bold text-xs">
                <Clock className="w-4 h-4" />
                <span>The 50/10 Rule for Long Study Sessions</span>
              </div>
              <p className="text-xs text-sky-100/85 leading-relaxed">
                Take a 10-minute break every 50 minutes of deep study. Drink water, rest your eyes away from screens, and stretch your neck.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
            {activeArticle && (
              <>
                <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                    {activeArticle.category}
                  </span>
                  <h2 className="text-2xl font-black text-[#0B1E47] dark:text-white">
                    {activeArticle.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeArticle.summary}
                  </p>
                </div>

                {activeArticle.ingredients && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 space-y-2">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300 block">
                      Affordable Local Ingredients
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-200">
                      {activeArticle.ingredients.map((ing, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <Apple className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeArticle.content}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px] text-slate-500">
                  <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    Educational wellness guidance only — not medical diagnosis or individual clinical care.
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
