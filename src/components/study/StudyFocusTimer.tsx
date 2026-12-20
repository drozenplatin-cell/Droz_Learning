import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer, Coffee, Flame } from 'lucide-react';
import { playDrozChime } from '../../utils/audio.ts';

interface StudyFocusTimerProps {
  compact?: boolean;
  soundEnabled?: boolean;
  onSessionComplete?: (minutesAdded: number) => void;
}

export const StudyFocusTimer: React.FC<StudyFocusTimerProps> = ({
  compact = false,
  soundEnabled = true,
  onSessionComplete
}) => {
  const [preset, setPreset] = useState<'pomodoro' | 'deep'>('pomodoro');
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const focusSeconds = preset === 'pomodoro' ? 25 * 60 : 50 * 60;
  const breakSeconds = preset === 'pomodoro' ? 5 * 60 : 10 * 60;

  const [secondsLeft, setSecondsLeft] = useState<number>(focusSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSprints, setCompletedSprints] = useState(2);

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          if (soundEnabled) {
            playDrozChime(0.3);
          }
          if (phase === 'focus') {
            setCompletedSprints(c => c + 1);
            onSessionComplete?.(preset === 'pomodoro' ? 25 : 50);
            setPhase('break');
            setIsRunning(false);
            return breakSeconds;
          } else {
            setPhase('focus');
            setIsRunning(false);
            return focusSeconds;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRunning, phase, preset, soundEnabled, focusSeconds, breakSeconds, onSessionComplete]);

  const handleSelectPreset = (nextPreset: 'pomodoro' | 'deep') => {
    setPreset(nextPreset);
    setPhase('focus');
    setIsRunning(false);
    setSecondsLeft(nextPreset === 'pomodoro' ? 25 * 60 : 50 * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(phase === 'focus' ? focusSeconds : breakSeconds);
  };

  const togglePhase = (nextPhase: 'focus' | 'break') => {
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(nextPhase === 'focus' ? focusSeconds : breakSeconds);
  };

  const totalForPhase = phase === 'focus' ? focusSeconds : breakSeconds;
  const progress = Math.max(0, Math.min(100, ((totalForPhase - secondsLeft) / totalForPhase) * 100));

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center">
            {phase === 'focus' ? <Timer className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Study Focus Timer
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {phase === 'focus' ? 'Deep concentration sprint' : 'Hydrate & rest eyes'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
          <Flame className="w-3.5 h-3.5" />
          <span>{completedSprints} sprints</span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 mb-4 text-xs">
        <button
          type="button"
          onClick={() => handleSelectPreset('pomodoro')}
          className={`py-1.5 rounded-lg font-semibold transition-all ${
            preset === 'pomodoro'
              ? 'bg-white dark:bg-slate-700 text-[#0B1E47] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          25 / 5 Pomodoro
        </button>
        <button
          type="button"
          onClick={() => handleSelectPreset('deep')}
          className={`py-1.5 rounded-lg font-semibold transition-all ${
            preset === 'deep'
              ? 'bg-white dark:bg-slate-700 text-[#0B1E47] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          50 / 10 Deep Study
        </button>
      </div>

      {/* Timer Display & Ring */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 90 90">
            <circle
              cx="45"
              cy="45"
              r={radius}
              strokeWidth="6"
              fill="none"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="45"
              cy="45"
              r={radius}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-500 ${
                phase === 'focus'
                  ? 'stroke-[#1D63ED] dark:stroke-sky-400'
                  : 'stroke-emerald-500'
              }`}
            />
          </svg>
          <span className="absolute font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
            {formattedTime}
          </span>
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => togglePhase('focus')}
              className={`font-semibold transition-colors ${
                phase === 'focus'
                  ? 'text-[#1D63ED] dark:text-sky-400 underline underline-offset-4'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Focus
            </button>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <button
              type="button"
              onClick={() => togglePhase('break')}
              className={`font-semibold transition-colors ${
                phase === 'break'
                  ? 'text-emerald-600 dark:text-emerald-400 underline underline-offset-4'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Break
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning(r => !r)}
              className="flex-1 py-2 px-3 rounded-xl bg-[#1D63ED] hover:bg-[#1752C9] text-white font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm transition-colors"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5 shrink-0" /> : <Play className="w-3.5 h-3.5 shrink-0 fill-current" />}
              <span>{isRunning ? 'Pause' : compact ? 'Start' : 'Start Focus'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Reset focus timer"
              title="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
