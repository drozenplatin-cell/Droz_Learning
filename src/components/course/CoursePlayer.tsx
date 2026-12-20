import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  Lock,
  ChevronRight,
  ChevronLeft,
  Download,
  FileText,
  HelpCircle,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { evaluateQuizSubmission, QuizQuestion } from '../../utils/courseProgress.ts';
import { StudyFocusTimer } from '../study/StudyFocusTimer.tsx';

interface CoursePlayerProps {
  onBackToCourses: () => void;
  onDownloadNoteById: (noteId: string) => void;
  language: 'EN' | 'SW';
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({
  onBackToCourses,
  onDownloadNoteById,
  language: _language
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentProgressSec, setCurrentProgressSec] = useState(95);
  const totalDurationSec = 12 * 60 + 45;
  const [activeTab, setActiveTab] = useState<'objectives' | 'instructorNotes'>('objectives');

  const [lessons, setLessons] = useState([
    {
      id: 'l1',
      title: '1. Introduction to Algebra',
      formula: 'a + b = b + a  (Commutative Property)',
      example: '3x + 5x = 8x',
      summary: 'Combining like terms and understanding variables as placeholders.',
      completed: true,
      locked: false
    },
    {
      id: 'l2',
      title: '2. Linear Equations',
      formula: 'ax + b = 0  ⟹  x = -b / a',
      example: '2x + 4 = 0  ⟹  2x = -4  ⟹  x = -2',
      summary: 'Balancing equations step by step using inverse operations.',
      completed: false,
      locked: false
    },
    {
      id: 'l3',
      title: '3. Quadratic Equations',
      formula: 'ax² + bx + c = 0',
      example: 'x² - 5x + 6 = (x - 2)(x - 3) = 0',
      summary: 'Factoring trinomials and solving quadratic roots.',
      completed: false,
      locked: true
    },
    {
      id: 'l4',
      title: '4. Inequalities',
      formula: 'ax + b < c  (Reverse sign when dividing by negative)',
      example: '-2x < 6  ⟹  x > -3',
      summary: 'Number-line intervals and solving linear inequalities.',
      completed: false,
      locked: true
    },
    {
      id: 'l5',
      title: '5. Functions',
      formula: 'f(x) = mx + c',
      example: 'If f(x) = 2x + 1, then f(3) = 7',
      summary: 'Domain, range, and linear mappings.',
      completed: false,
      locked: true
    },
    {
      id: 'l6',
      title: '6. Revision & Practice',
      formula: 'Mixed Algebraic Review',
      example: '3(x - 2) = 2x + 4  ⟹  x = 10',
      summary: 'Guided mixed past-paper problems.',
      completed: false,
      locked: true
    },
    {
      id: 'l7',
      title: '7. Mock Test',
      formula: 'Timed Diagnostic Checkpoint',
      example: '20 Questions • 30 Minutes',
      summary: 'Self-graded algebra readiness check.',
      completed: false,
      locked: true
    },
    {
      id: 'l8',
      title: '8. Final Assessment',
      formula: 'Unit Mastery Certificate Review',
      example: 'Passing Score: 70%+',
      summary: 'Complete course verification.',
      completed: false,
      locked: true
    }
  ]);

  const [activeLessonId, setActiveLessonId] = useState('l2');
  const activeLesson = lessons.find(l => l.id === activeLessonId) || lessons[1];

  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setCurrentProgressSec(prev => {
        if (prev >= totalDurationSec) {
          setIsPlaying(false);
          return totalDurationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, totalDurationSec]);

  const sampleQuizQuestions: QuizQuestion[] = [
    {
      id: 'q1',
      question: 'What is the solution to the linear equation 2x + 4 = 0?',
      options: ['x = 2', 'x = -2', 'x = 4', 'x = 0'],
      correctOptionIndex: 1,
      explanation: 'Subtract 4 from both sides: 2x = -4, then divide by 2 to get x = -2.'
    },
    {
      id: 'q2',
      question: 'In the equation 5y - 7 = 8, what is the value of y?',
      options: ['y = 1', 'y = 2', 'y = 3', 'y = 4'],
      correctOptionIndex: 2,
      explanation: 'Add 7 to both sides: 5y = 15. Divide by 5: y = 3.'
    }
  ];

  const sampleFlashcards = [
    {
      term: 'Linear Equation',
      definition:
        'An algebraic equation where the highest exponent of the unknown variable is 1, forming a straight line (ax + b = c).'
    },
    {
      term: 'Coefficient',
      definition:
        'A numerical factor multiplying a variable in an algebraic term (e.g., in 7x, 7 is the coefficient).'
    },
    {
      term: 'Isolating the Variable',
      definition:
        'Applying inverse operations (+/-, ×/÷) equally to both sides of an equation so the unknown stands alone.'
    }
  ];

  const completedCount = lessons.filter(l => l.completed).length;
  const progressPercentage = Math.round((completedCount / lessons.length) * 100);

  const handleMarkAsComplete = () => {
    setLessons(prev => {
      const updated = prev.map(l => (l.id === activeLessonId ? { ...l, completed: true } : { ...l }));
      const currentIndex = updated.findIndex(l => l.id === activeLessonId);
      if (currentIndex !== -1 && currentIndex + 1 < updated.length) {
        updated[currentIndex + 1].locked = false;
      }
      return updated;
    });
  };

  const handleSelectLesson = (lessonId: string) => {
    const target = lessons.find(l => l.id === lessonId);
    if (!target || target.locked) return;
    setActiveLessonId(lessonId);
    setCurrentProgressSec(0);
    setIsPlaying(false);
  };

  const handleNextLesson = () => {
    const currentIndex = lessons.findIndex(l => l.id === activeLessonId);
    if (currentIndex !== -1 && currentIndex + 1 < lessons.length) {
      const next = lessons[currentIndex + 1];
      if (!next.locked) {
        setActiveLessonId(next.id);
        setCurrentProgressSec(0);
        setIsPlaying(false);
      }
    }
  };

  const handlePrevLesson = () => {
    const currentIndex = lessons.findIndex(l => l.id === activeLessonId);
    if (currentIndex > 0) {
      setActiveLessonId(lessons[currentIndex - 1].id);
      setCurrentProgressSec(0);
      setIsPlaying(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const quizResult = quizSubmitted
    ? evaluateQuizSubmission(quizAnswers, sampleQuizQuestions, 70)
    : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-6 sm:py-8">
      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-5">
          <button
            type="button"
            onClick={onBackToCourses}
            className="font-semibold hover:text-[#1D63ED] dark:hover:text-sky-400"
          >
            Dashboard
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Mathematics · Form 1</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#1D63ED] dark:text-sky-400 font-bold">{activeLesson.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Curriculum Sidebar */}
          <div className="lg:col-span-3 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 order-2 lg:order-1">
            <div>
              <h2 className="font-extrabold text-[#0B1E47] dark:text-white text-base">
                Mathematics - Form 1
              </h2>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  {completedCount}/{lessons.length} completed
                </span>
                <span className="font-bold text-[#1D63ED] dark:text-sky-400">
                  {progressPercentage}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#1D63ED] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
              {lessons.map(lesson => {
                const isActive = lesson.id === activeLessonId;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    disabled={lesson.locked}
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-300 font-bold'
                        : lesson.locked
                        ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {lesson.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : lesson.locked ? (
                        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-[#1D63ED] dark:text-sky-400 shrink-0 fill-current" />
                      )}
                      <span className="truncate">{lesson.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Main Lecture Studio */}
          <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
            <h1 className="text-xl sm:text-2xl font-black text-[#0B1E47] dark:text-white">
              {activeLesson.title}
            </h1>

            <div className="relative aspect-video rounded-3xl bg-[#0B1E47] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl flex flex-col justify-between">
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-navy-blueprint relative">
                <div className="space-y-2.5 max-w-lg">
                  <span className="text-sky-300 text-xs font-bold uppercase tracking-widest block">
                    Interactive Concept Board
                  </span>
                  <div className="text-lg sm:text-2xl font-mono font-bold text-[#FACC15]">
                    {activeLesson.formula}
                  </div>
                  <div className="text-xs sm:text-base font-mono text-emerald-300 font-semibold pt-1">
                    {activeLesson.example}
                  </div>
                  <p className="text-xs text-sky-100/80 pt-1">{activeLesson.summary}</p>
                </div>

                {!isPlaying && (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    className="mt-4 w-14 h-14 rounded-full bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                    aria-label="Play lecture"
                  >
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </button>
                )}
              </div>

              {/* Control Bar */}
              <div className="p-4 bg-gradient-to-t from-slate-950/90 to-slate-950/60 flex flex-col gap-2">
                <div
                  className="w-full h-1.5 rounded-full bg-white/20 cursor-pointer overflow-hidden"
                  onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    setCurrentProgressSec(Math.round(ratio * totalDurationSec));
                  }}
                >
                  <div
                    className="h-full bg-[#FACC15] rounded-full transition-all"
                    style={{ width: `${(currentProgressSec / totalDurationSec) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-white tabular-nums">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(p => !p)}
                      className="hover:text-[#FACC15]"
                      aria-label={isPlaying ? 'Pause lecture' : 'Play lecture'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>
                    <span>
                      {formatTime(currentProgressSec)} / {formatTime(totalDurationSec)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className="hover:text-[#FACC15]"
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Learning Objectives & Instructor Notes */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-5 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab('objectives')}
                  className={`pb-1.5 border-b-2 transition-colors ${
                    activeTab === 'objectives'
                      ? 'text-[#1D63ED] dark:text-sky-400 border-[#1D63ED] dark:border-sky-400'
                      : 'text-slate-500 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Learning Objectives
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('instructorNotes')}
                  className={`pb-1.5 border-b-2 transition-colors ${
                    activeTab === 'instructorNotes'
                      ? 'text-[#1D63ED] dark:text-sky-400 border-[#1D63ED] dark:border-sky-400'
                      : 'text-slate-500 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Instructor Notes
                </button>
              </div>

              {activeTab === 'objectives' ? (
                <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Define a linear equation in one unknown variable with real coefficients.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Apply addition, subtraction, multiplication, and division equality rules.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Verify solutions by substituting values back into original equations.</span>
                  </li>
                </ul>
              ) : (
                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-2 leading-relaxed">
                  <p>
                    Teacher Note: Pay close attention to signs when moving terms across the equals sign (+ becomes -, × becomes ÷).
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Work through exercises 1–5 in the Lesson Notes PDF before attempting the Interactive Quiz.
                  </p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevLesson}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-xs font-bold text-white flex items-center gap-1"
                >
                  <span>Next Lesson</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Lesson Resources & Study Timer Sidebar */}
          <div className="lg:col-span-3 space-y-5 order-3">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5">
              <h3 className="font-extrabold text-[#0B1E47] dark:text-white text-sm">
                Lesson Resources
              </h3>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-rose-500" />
                  <div>
                    <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs">Lesson Notes</h4>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">PDF · 1.2 MB</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDownloadNoteById('note-math-f1')}
                  className="p-1.5 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] text-white"
                  aria-label="Download lesson notes"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
                  <div>
                    <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs">Interactive Quiz</h4>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">2 Questions</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                    setQuizModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] text-white text-xs font-bold"
                >
                  Take Quiz
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <div>
                    <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs">Flashcards</h4>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">3 Key Terms</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardIndex(0);
                    setFlashcardFlipped(false);
                    setFlashcardsOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold"
                >
                  Study
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleMarkAsComplete}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark as Complete</span>
                </button>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center mt-1.5">
                  Completing this lesson unlocks the next unit in sequence.
                </p>
              </div>
            </div>

            <StudyFocusTimer compact={true} />
          </div>
        </div>

        {/* Quiz Modal */}
        {quizModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#1D63ED] dark:text-sky-400" />
                  <h3 className="font-bold text-sm">Linear Equations Quiz</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuizModalOpen(false)}
                  className="text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  aria-label="Close quiz"
                >
                  ✕
                </button>
              </div>

              {!quizSubmitted ? (
                <div className="space-y-4">
                  {sampleQuizQuestions.map(q => (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs font-bold">{q.question}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, i) => (
                          <label
                            key={i}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs cursor-pointer border transition-colors ${
                              quizAnswers[q.id] === i
                                ? 'bg-[#1D63ED]/10 border-[#1D63ED] text-[#1D63ED] dark:text-sky-300 font-semibold'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={quizAnswers[q.id] === i}
                              onChange={() => setQuizAnswers(prev => ({ ...prev, [q.id]: i }))}
                              className="text-[#1D63ED] focus:ring-0"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    disabled={Object.keys(quizAnswers).length < sampleQuizQuestions.length}
                    onClick={() => setQuizSubmitted(true)}
                    className="w-full py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] disabled:opacity-50 text-white font-bold text-xs"
                  >
                    Submit Quiz
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <div
                    className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-lg font-black tabular-nums ${
                      quizResult?.passed
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
                    }`}
                  >
                    {quizResult?.percentage}%
                  </div>
                  <h4 className="text-sm font-bold">
                    {quizResult?.passed ? 'Passed! Excellent work.' : 'Review needed. Try again!'}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    You scored {quizResult?.score} out of {quizResult?.total} correctly.
                  </p>
                  <div className="text-left space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                    {quizResult?.breakdown.map((item, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80">
                        <span
                          className={
                            item.isCorrect
                              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                              : 'text-rose-600 dark:text-rose-400 font-bold'
                          }
                        >
                          {item.isCorrect ? '✓ Correct' : '✗ Incorrect'}:
                        </span>{' '}
                        <span>{item.explanation}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuizModalOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-[#0B1E47] text-white text-xs font-bold"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Flashcards Modal */}
        {flashcardsOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 tabular-nums">
                  Card {flashcardIndex + 1} of {sampleFlashcards.length}
                </span>
                <button
                  type="button"
                  onClick={() => setFlashcardsOpen(false)}
                  className="text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  aria-label="Close flashcards"
                >
                  ✕
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                className="w-full h-48 rounded-2xl bg-gradient-to-br from-[#0B1E47] to-[#1D63ED] text-white p-6 flex flex-col items-center justify-center text-center cursor-pointer shadow-lg"
              >
                {!flashcardFlipped ? (
                  <div>
                    <span className="text-[10px] text-[#FACC15] uppercase tracking-wider font-bold block mb-2">
                      Term (Tap to Flip)
                    </span>
                    <h3 className="text-lg font-black">{sampleFlashcards[flashcardIndex].term}</h3>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-sky-300 uppercase tracking-wider font-bold block mb-2">
                      Definition
                    </span>
                    <p className="text-xs sm:text-sm text-sky-50 leading-relaxed">
                      {sampleFlashcards[flashcardIndex].definition}
                    </p>
                  </div>
                )}
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={flashcardIndex === 0}
                  onClick={() => {
                    setFlashcardIndex(prev => prev - 1);
                    setFlashcardFlipped(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-semibold"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                  className="text-xs text-[#1D63ED] dark:text-sky-400 font-bold"
                >
                  Flip Card
                </button>
                <button
                  type="button"
                  disabled={flashcardIndex === sampleFlashcards.length - 1}
                  onClick={() => {
                    setFlashcardIndex(prev => prev + 1);
                    setFlashcardFlipped(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 disabled:opacity-40 text-xs font-bold text-white"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
