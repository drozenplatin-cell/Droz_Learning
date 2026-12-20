import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  FileSearch,
  HelpCircle,
  Layers,
  Send,
  Sparkles,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { DbCourse, DbNoteResource } from '../../types/platform.ts';

interface AiAssistantViewProps {
  courses: DbCourse[];
  notes: DbNoteResource[];
  initialNoteId?: number | null;
  initialCourseTitle?: string;
  language: 'EN' | 'SW';
}

type AiMode = 'explain' | 'document_qa' | 'summarize' | 'flashcards' | 'study_plan';

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  courses,
  notes,
  initialNoteId = null,
  initialCourseTitle = '',
  language,
}) => {
  const [mode, setMode] = useState<AiMode>(initialNoteId ? 'document_qa' : 'explain');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(
    initialNoteId ? String(initialNoteId) : notes[0] ? String(notes[0].id) : '',
  );
  const [selectedCourse, setSelectedCourse] = useState<string>(
    initialCourseTitle || courses[0]?.title || 'General Studies',
  );
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<
    Array<{ id: string; mode: AiMode; question: string; answer: string; sourceUsed: string | null }>
  >([]);

  useEffect(() => {
    if (initialNoteId) {
      setSelectedNoteId(String(initialNoteId));
      setMode('document_qa');
    }
  }, [initialNoteId]);

  useEffect(() => {
    if (initialCourseTitle) {
      setSelectedCourse(initialCourseTitle);
    }
  }, [initialCourseTitle]);

  const modes: Array<{ id: AiMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'explain', label: 'Step-by-Step Topic Help', icon: HelpCircle },
    { id: 'document_qa', label: 'Document Q&A (Cited)', icon: FileSearch },
    { id: 'summarize', label: 'Summarize Stored Note', icon: BookOpen },
    { id: 'flashcards', label: 'Revision Questions', icon: Layers },
    { id: 'study_plan', label: '7-Day Study Plan', icon: CalendarCheck },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await authFetch('/api/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          question:
            question.trim() ||
            (mode === 'summarize'
              ? 'Summarize key points and definitions cleanly.'
              : 'Generate 5 revision flashcards.'),
          noteId: selectedNoteId ? Number(selectedNoteId) : undefined,
          courseTitle: selectedCourse,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI Assistant error.');
      setHistory((prev) => [
        {
          id: String(Date.now()),
          mode,
          question: question.trim() || `[${mode.toUpperCase()}]`,
          answer: data.answer,
          sourceUsed: data.sourceUsed,
        },
        ...prev,
      ]);
      setQuestion('');
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach AI Learning Assistant.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#071A4A] via-[#1342A3] to-[#1D63ED] text-white p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 droz-hero-mesh shadow-xl">
        <div className="space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Server-Side Academic AI Tutor</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Droz AI Learning Assistant
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/85 max-w-2xl">
            Ask subject questions, query full uploaded PDF/DOCX notes with source chunk citations, generate revision flashcards, or build a balanced weekly study plan.
          </p>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                active
                  ? 'bg-[#1D63ED] text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input Panel */}
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">
              Course Context
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Reference Study Document (Retrieved in Chunks)
            </label>
            <select
              value={selectedNoteId}
              onChange={(e) => setSelectedNoteId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">General Academic Context (No Document)</option>
              {notes.map((n) => (
                <option key={n.id} value={String(n.id)}>
                  {n.courseCode} — {n.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">
            Your Study Question or Topic Request
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required={mode !== 'summarize' && mode !== 'flashcards'}
              placeholder={
                mode === 'document_qa'
                  ? 'e.g. What does our HIS 201 note say about DHIS2 indicators and data completeness?'
                  : mode === 'study_plan'
                  ? 'e.g. Preparing for Form 2 Algebra & Clinical Data midterm in 7 days'
                  : 'Ask a clear academic question...'
              }
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63ED]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Analyzing...' : 'Ask Tutor'}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 font-medium">
            {errorMsg}
          </div>
        )}
      </form>

      {/* AI Responses Feed */}
      <div className="space-y-4">
        {history.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
              <span className="font-extrabold text-[#1D63ED] uppercase">
                {item.mode.replace('_', ' ')}
              </span>
              {item.sourceUsed && (
                <span className="text-slate-500 font-semibold">
                  Retrieved From: {item.sourceUsed}
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {item.question}
            </p>
            <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {item.answer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
