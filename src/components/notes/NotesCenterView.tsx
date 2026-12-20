import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Download,
  FileText,
  Lock,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  DbEducationLevel,
  DbNoteResource,
  DbProgramme,
  PlatformUser,
} from '../../types/platform.ts';

interface NotesCenterViewProps {
  mode: 'library' | 'viewer';
  notes: DbNoteResource[];
  levels: DbEducationLevel[];
  programmes: DbProgramme[];
  selectedNote: DbNoteResource | null;
  bookmarkedNoteIds: number[];
  recentNoteIds: number[];
  user: PlatformUser | null;
  hasAcademyEntitlement: boolean;
  onSelectNote: (note: DbNoteResource) => void;
  onCloseViewer: () => void;
  onToggleBookmark: (noteId: number) => void;
  onAskAiAboutNote: (note: DbNoteResource) => void;
  onRequireLogin: () => void;
  onOpenCheckout: () => void;
  onOpenAdminUpload?: () => void;
}

export const NotesCenterView: React.FC<NotesCenterViewProps> = ({
  mode,
  notes,
  levels,
  programmes,
  selectedNote,
  bookmarkedNoteIds,
  recentNoteIds,
  user,
  hasAcademyEntitlement,
  onSelectNote,
  onCloseViewer,
  onToggleBookmark,
  onAskAiAboutNote,
  onRequireLogin,
  onOpenCheckout,
  onOpenAdminUpload,
}) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [programmeFilter, setProgrammeFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'notes' | 'summary'>('all');
  const [readerTheme, setReaderTheme] = useState<'day' | 'sepia' | 'night'>('day');
  const [fontScale, setFontScale] = useState(15);

  const isStaff = Boolean(
    user &&
      (['super_admin', 'admin', 'content_manager', 'lecturer'].includes(user.role) ||
        user.email.toLowerCase() === 'drozenplatin@gmail.com'),
  );

  const canAccessNote = (note: DbNoteResource): boolean => {
    if (isStaff) return true;
    if (note.accessLevel === 'public') return true;
    if (note.accessLevel === 'enrolled') return Boolean(user);
    if (note.accessLevel === 'premium') return Boolean(user && hasAcademyEntitlement);
    return true;
  };

  const fullNotesCount = useMemo(
    () => notes.filter((n) => (n.resourceKind || 'notes') !== 'summary').length,
    [notes],
  );
  const summariesCount = useMemo(
    () => notes.filter((n) => n.resourceKind === 'summary').length,
    [notes],
  );

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      const kind = n.resourceKind === 'summary' ? 'summary' : 'notes';
      const kindWords =
        kind === 'summary' ? 'summary muhtasari revision brief' : 'notes noti full lecture';
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.courseCode.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.programmeName.toLowerCase().includes(q) ||
        n.topic.toLowerCase().includes(q) ||
        kindWords.includes(q);
      const matchesLevel =
        levelFilter === 'all' ||
        n.educationLevel.toLowerCase().includes(levelFilter.toLowerCase());
      const matchesProg =
        programmeFilter === 'all' || n.programmeName === programmeFilter;
      const matchesType =
        typeFilter === 'all' || n.fileType.toUpperCase() === typeFilter;
      const matchesKind = kindFilter === 'all' || kind === kindFilter;
      return matchesSearch && matchesLevel && matchesProg && matchesType && matchesKind;
    });
  }, [notes, search, levelFilter, programmeFilter, typeFilter, kindFilter]);

  const recentNotes = notes.filter((n) => recentNoteIds.includes(n.id));

  // ==================== FULL UN-TRUNCATED DOCUMENT & PDF VIEWER ====================
  if (mode === 'viewer' && selectedNote) {
    const allowed = canAccessNote(selectedNote);
    const isPdfBinary =
      Boolean(selectedNote.storedFilePath) &&
      selectedNote.fileType.toUpperCase() === 'PDF';
    const bookmarked = bookmarkedNoteIds.includes(selectedNote.id);

    const readerBg =
      readerTheme === 'night'
        ? 'bg-slate-900 text-slate-100 border-slate-800'
        : readerTheme === 'sepia'
        ? 'bg-[#F8F1E3] text-[#3B2F23] border-[#E6DAC1]'
        : 'bg-white text-slate-900 border-slate-200';

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCloseViewer}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1D63ED] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Notes Library</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!isPdfBinary && (
              <>
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-bold">
                  {(['day', 'sepia', 'night'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setReaderTheme(t)}
                      className={`px-3 py-1.5 capitalize ${
                        readerTheme === t
                          ? 'bg-[#1D63ED] text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.max(12, s - 1))}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  aria-label="Decrease text size"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.min(22, s + 1))}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  aria-label="Increase text size"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onToggleBookmark(selectedNote.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                bookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAskAiAboutNote(selectedNote)}
              className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#1D63ED] dark:text-sky-400 text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI Tutor</span>
            </button>

            {allowed && (
              <a
                href={`/api/notes/${selectedNote.id}/file?mode=attachment`}
                className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Full {selectedNote.fileType}</span>
              </a>
            )}
          </div>
        </div>

        {/* Document Header */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider ${
                selectedNote.resourceKind === 'summary'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                  : 'bg-blue-100 text-[#1D63ED] dark:bg-blue-950/70 dark:text-sky-300'
              }`}
            >
              {selectedNote.resourceKind === 'summary'
                ? 'Revision Summary'
                : 'Full Lecture Notes'}
            </span>
            <p className="text-xs font-semibold text-[#1D63ED]">
              {selectedNote.educationLevel} &gt; {selectedNote.curriculum} &gt;{' '}
              {selectedNote.programmeName} &gt; {selectedNote.courseCode} ({selectedNote.academicYear} · {selectedNote.semester})
            </p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {selectedNote.title}
          </h1>
          <p className="text-xs text-slate-500">
            Topic: {selectedNote.topic} · Author: {selectedNote.authorName} ·{' '}
            {selectedNote.fileSizeDisplay} · {selectedNote.pageCount} pages
          </p>
        </div>

        {!allowed ? (
          <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <Lock className="w-10 h-10 text-[#1D63ED] mx-auto" />
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {selectedNote.accessLevel === 'premium'
                ? 'Computer Academy Verification Required'
                : 'Sign In Required for Enrolled Course Material'}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {selectedNote.accessLevel === 'premium'
                ? 'Complete CRDB Bank transfer (Account 0152955268300) and verification before accessing premium training files.'
                : 'Create a free student account or sign in to read and download enrolled course documents.'}
            </p>
            <button
              type="button"
              onClick={
                selectedNote.accessLevel === 'premium'
                  ? onOpenCheckout
                  : onRequireLogin
              }
              className="px-6 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
            >
              {selectedNote.accessLevel === 'premium'
                ? 'Go to CRDB Enrollment'
                : 'Sign In Free'}
            </button>
          </div>
        ) : isPdfBinary ? (
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white">
            <iframe
              title={selectedNote.title}
              src={`/api/notes/${selectedNote.id}/file?mode=inline`}
              className="w-full h-[78vh]"
            />
          </div>
        ) : (
          <article
            className={`rounded-3xl border p-6 sm:p-10 leading-relaxed whitespace-pre-wrap shadow-sm ${readerBg}`}
            style={{ fontSize: `${fontScale}px` }}
          >
            {selectedNote.content}
          </article>
        )}
      </div>
    );
  }

  // ==================== FULL NOTES LIBRARY PAGE ====================
  return (
    <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#1D63ED] uppercase tracking-wider">
            Full-Document Repository
          </p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            Notes & Study Materials Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Organized by Education Level, Curriculum, Institution, Programme, Course Code & Semester — preserved complete without truncation.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 tabular-nums">
          {filteredNotes.length} resources available
        </div>
      </div>

      {/* Notes vs Summary Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All Materials (${notes.length})` },
            { id: 'notes', label: `Full Lecture Notes (${fullNotesCount})` },
            { id: 'summary', label: `Revision Summaries (${summariesCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setKindFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
              kindFilter === tab.id
                ? 'bg-[#1D63ED] text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#1D63ED]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Recently Viewed Shelf */}
      {recentNotes.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentNotes.slice(0, 3).map((rn) => (
              <button
                key={rn.id}
                type="button"
                onClick={() => onSelectNote(rn)}
                className="text-left p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 hover:border-[#1D63ED] transition-colors"
              >
                <p className="text-[11px] font-bold text-[#1D63ED]">
                  {rn.courseCode} · {rn.resourceKind === 'summary' ? 'SUMMARY' : 'NOTES'} · {rn.fileType}
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {rn.title}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Hierarchical Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, summaries, HIS 201, programme..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            <option value="all">All Education Levels</option>
            {levels.map((l) => (
              <option key={l.id} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={programmeFilter}
            onChange={(e) => setProgrammeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            <option value="all">All Programmes</option>
            {programmes.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            <option value="all">All File Types</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="PPTX">PPTX</option>
            <option value="TXT">TXT</option>
          </select>
        </div>
      </div>

      {/* Notes Cards Grid */}
      {filteredNotes.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
            {notes.length === 0
              ? 'Notes & Summaries Library Is Ready for Real Uploads'
              : 'No matching notes or summaries found for these filters'}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {notes.length === 0
              ? 'Every Diploma, Health Information Science, University, and School document uploaded by the administrator appears here clearly organized as Full Notes or Revision Summary.'
              : 'Try clearing search filters or switching between Full Lecture Notes and Revision Summaries.'}
          </p>
          {isStaff && onOpenAdminUpload && (
            <button
              type="button"
              onClick={onOpenAdminUpload}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-xs font-bold inline-flex items-center gap-2"
            >
              <span>Upload Notes or Summary in Admin Console</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map((note) => {
            const bookmarked = bookmarkedNoteIds.includes(note.id);
            const allowed = canAccessNote(note);
            const isSummary = note.resourceKind === 'summary';
            return (
              <div
                key={note.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between droz-card-lift"
              >
                <div
                  className={`h-1.5 w-full ${
                    isSummary
                      ? 'bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400'
                      : 'bg-gradient-to-r from-[#1D63ED] via-sky-500 to-blue-600'
                  }`}
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[11px] font-black uppercase tracking-wider ${
                            isSummary
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-[#1D63ED] dark:text-sky-400'
                          }`}
                        >
                          {isSummary ? 'Summary' : 'Full Notes'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {note.courseCode} · {note.fileType} ({note.fileSizeDisplay})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(note.id)}
                        className={`p-1.5 rounded-lg ${
                          bookmarked
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                        aria-label="Bookmark note"
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                      {note.title}
                    </h3>

                    <p className="text-xs text-slate-500">
                      {note.educationLevel} · {note.programmeName} · {note.academicYear} · {note.semester}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {note.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectNote(note)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{allowed ? 'Preview Full Doc' : `Access (${note.accessLevel})`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAskAiAboutNote(note)}
                      className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#1D63ED] dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                      title="Ask AI Tutor about this document"
                    >
                      AI Tutor
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
