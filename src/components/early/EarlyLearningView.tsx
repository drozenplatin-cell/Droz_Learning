import React, { useState } from 'react';
import { Baby, Star, CheckCircle2, Volume2 } from 'lucide-react';
import { DrozBear } from '../common/DrozBear.tsx';
import { playDrozChime } from '../../utils/audio.ts';

interface EarlyLearningViewProps {
  onBackToDashboard: () => void;
  language: 'EN' | 'SW';
}

export const EarlyLearningView: React.FC<EarlyLearningViewProps> = ({
  onBackToDashboard,
  language: _language
}) => {
  const [activeStage, setActiveStage] = useState<'baby' | 'middle' | 'junior'>('baby');
  const [stars, setStars] = useState(3);
  const [selectedLetter, setSelectedLetter] = useState({
    letter: 'A',
    word: 'Apple',
    swWord: 'Tofaa',
    emoji: '🍎'
  });

  const speakWord = (text: string) => {
    playDrozChime(0.2);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
    }
  };

  const alphabetCards = [
    { letter: 'A', word: 'Apple', swWord: 'Tofaa', emoji: '🍎' },
    { letter: 'B', word: 'Ball', swWord: 'Mpira', emoji: '⚽' },
    { letter: 'C', word: 'Cat', swWord: 'Paka', emoji: '🐱' },
    { letter: 'D', word: 'Droz Bear', swWord: 'Dubu Droz', emoji: '🐻' },
    { letter: 'E', word: 'Elephant', swWord: 'Tembo', emoji: '🐘' },
    { letter: 'F', word: 'Fish', swWord: 'Samaki', emoji: '🐟' }
  ];

  const numbersCards = [
    { num: 1, count: '⭐', label: 'One / Moja' },
    { num: 2, count: '⭐⭐', label: 'Two / Mbili' },
    { num: 3, count: '⭐⭐⭐', label: 'Three / Tatu' },
    { num: 4, count: '⭐⭐⭐⭐', label: 'Four / Nne' },
    { num: 5, count: '⭐⭐⭐⭐⭐', label: 'Five / Tano' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-study-grid text-slate-900 dark:text-slate-100 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Baby className="w-4 h-4" />
              <span>Droz Chekechea &amp; Early Learning</span>
            </div>
            <h1 className="text-3xl font-black text-[#0B1E47] dark:text-white">
              Playful Learning for Kids
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
              Alphabet, counting, shapes, and bilingual Kiswahili &amp; English words with Droz Bear.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-300 font-black text-xs tabular-nums">
              <Star className="w-4 h-4 fill-current text-amber-500" />
              <span>{stars} Stars Earned!</span>
            </div>
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-[#1D63ED] dark:text-sky-400"
            >
              ← Home
            </button>
          </div>
        </div>

        {/* 3 Stages Selector */}
        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
          {[
            { id: 'baby', label: 'Baby Class', ages: 'Ages 2–3' },
            { id: 'middle', label: 'Middle Class', ages: 'Ages 4–5' },
            { id: 'junior', label: 'Junior / Pre-Primary', ages: 'Ages 5–6' }
          ].map(stage => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveStage(stage.id as typeof activeStage)}
              className={`p-3 rounded-2xl text-center transition-all border ${
                activeStage === stage.id
                  ? 'bg-[#0B1E47] dark:bg-[#1D63ED] text-white border-[#0B1E47] font-extrabold shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span className="block text-xs font-extrabold">{stage.label}</span>
              <span className="text-[10px] opacity-80">{stage.ages}</span>
            </button>
          ))}
        </div>

        {/* Alphabet Discovery */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#0B1E47] dark:text-white">
              Alphabet &amp; Bilingual Vocabulary
            </h2>
            <span className="text-xs text-[#1D63ED] dark:text-sky-400 font-bold">
              Tap any card below
            </span>
          </div>

          <div className="p-7 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50 dark:from-slate-800 dark:to-slate-900 border-2 border-amber-300/70 dark:border-amber-400/30 text-center space-y-3 max-w-md mx-auto shadow-md">
            <div className="flex items-center justify-center gap-4">
              <DrozBear size={76} withShirt={true} />
              <div className="text-6xl">{selectedLetter.emoji}</div>
            </div>
            <div>
              <span className="text-4xl font-black text-[#1D63ED] dark:text-amber-400 block">
                {selectedLetter.letter}
              </span>
              <span className="text-xl font-extrabold text-[#0B1E47] dark:text-white block mt-1">
                {selectedLetter.word}
              </span>
              <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 block">
                Kiswahili: {selectedLetter.swWord}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => speakWord(`${selectedLetter.letter} is for ${selectedLetter.word}`)}
                className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playDrozChime(0.3);
                  setStars(prev => prev + 1);
                }}
                className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Claim Star ⭐</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {alphabetCards.map(item => (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  setSelectedLetter(item);
                  speakWord(`${item.letter}, ${item.word}`);
                }}
                className={`p-4 rounded-2xl text-center border transition-all ${
                  selectedLetter.letter === item.letter
                    ? 'bg-[#0B1E47] text-white border-[#0B1E47] shadow-md scale-105'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-[#1D63ED]'
                }`}
              >
                <span className="text-2xl block mb-1">{item.emoji}</span>
                <span className="text-lg font-black block">{item.letter}</span>
                <span className="text-[10px] block opacity-80 truncate">{item.word}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Numbers & Counting */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
          <h3 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
            Numbers &amp; Counting (1 to 5)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {numbersCards.map(n => (
              <div
                key={n.num}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center space-y-1"
              >
                <span className="text-3xl font-black text-[#1D63ED] dark:text-amber-400 block tabular-nums">
                  {n.num}
                </span>
                <span className="text-xs block tracking-widest">{n.count}</span>
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block pt-1">
                  {n.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
