import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Eye,
  FileText,
  X,
  Bookmark,
  CheckCircle2
} from 'lucide-react';
import { NoteResource, EducationLevel } from '../../types/index.ts';

interface NotesLibraryProps {
  notes: NoteResource[];
  levels: EducationLevel[];
  bookmarkedNoteIds: string[];
  onToggleBookmark: (noteId: string) => void;
  onSelectNote: (note: NoteResource) => void;
  onDownloadNote: (note: NoteResource) => void;
  language: 'EN' | 'SW';
}

export const NotesLibrary: React.FC<NotesLibraryProps> = ({
  notes,
  levels,
  bookmarkedNoteIds,
  onToggleBookmark,
  onSelectNote,
  onDownloadNote,
  language
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedFileTypes, setSelectedFileTypes] = useState<string[]>(['PDF', 'DOCX', 'PPTX', 'TXT']);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'title' | 'downloads'>('newest');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 9;

  const availableSubjects = useMemo(() => {
    const subs = new Set(notes.map(n => n.subject));
    return Array.from(subs);
  }, [notes]);

  const toggleFileType = (type: string) => {
    setSelectedFileTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedLevel('all');
    setSelectedSubject('all');
    setSelectedFileTypes(['PDF', 'DOCX', 'PPTX', 'TXT']);
    setSavedOnly(false);
    setSortBy('newest');
    setCurrentPage(1);
  };

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        const matchesSearch =
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.level.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesLevel =
          selectedLevel === 'all' ||
          note.level.toLowerCase().includes(selectedLevel.toLowerCase());

        const matchesSubject =
          selectedSubject === 'all' || note.subject === selectedSubject;

        const matchesFileType =
          selectedFileTypes.length === 0 || selectedFileTypes.includes(note.fileType);

        const matchesSaved = !savedOnly || bookmarkedNoteIds.includes(note.id);

        return matchesSearch && matchesLevel && matchesSubject && matchesFileType && matchesSaved;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'downloads') return b.downloadsCount - a.downloadsCount;
        return 0;
      });
  }, [notes, searchQuery, selectedLevel, selectedSubject, selectedFileTypes, savedOnly, bookmarkedNoteIds, sortBy]);

  const totalPages = Math.ceil(filteredNotes.length / itemsPerPage) || 1;
  const paginatedNotes = filteredNotes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getSubjectAccent = (subject: string) => {
    const s = subject.toLowerCase();
    if (s.includes('math')) return 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400';
    if (s.includes('chem')) return 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400';
    if (s.includes('bio')) return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400';
    if (s.includes('phys')) return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400';
    if (s.includes('computer')) return 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400';
    return 'bg-blue-50 text-[#1D63ED] dark:bg-blue-500/15 dark:text-blue-400';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-study-grid text-slate-900 dark:text-slate-100 py-10">
      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Free & Un-Truncated Academic Archive</span>
            </div>
            <h1 className="text-3xl font-black text-[#0B1E47] dark:text-white tracking-tight">
              {language === 'SW' ? 'Maktaba ya Noti' : 'Notes Library'}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
              Find, bookmark, read in comfort mode, and download complete syllabus notes for your studies.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notes by title, subject..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#1D63ED] shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Layout: Filter Sidebar & Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 font-bold text-sm text-[#0B1E47] dark:text-white">
                <Filter className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-semibold text-[#1D63ED] dark:text-sky-400 hover:underline"
              >
                Clear All
              </button>
            </div>

            {/* Bookmarked Toggle */}
            <button
              type="button"
              onClick={() => {
                setSavedOnly(s => !s);
                setCurrentPage(1);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                savedOnly
                  ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Bookmark className={`w-4 h-4 ${savedOnly ? 'fill-current text-amber-500' : ''}`} />
                <span>Saved Bookmarks</span>
              </span>
              <span className="tabular-nums">{bookmarkedNoteIds.length}</span>
            </button>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Education Level
              </label>
              <select
                value={selectedLevel}
                onChange={e => {
                  setSelectedLevel(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1D63ED]"
              >
                <option value="all">All Levels</option>
                {levels.map(lvl => (
                  <option key={lvl.id} value={lvl.name}>
                    {lvl.name} ({lvl.agesOrForms})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={e => {
                  setSelectedSubject(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1D63ED]"
              >
                <option value="all">All Subjects</option>
                {availableSubjects.map(sub => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                File Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['PDF', 'DOCX', 'PPTX', 'TXT'].map(type => (
                  <label
                    key={type}
                    className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFileTypes.includes(type)}
                      onChange={() => toggleFileType(type)}
                      className="rounded border-slate-300 dark:border-slate-700 text-[#1D63ED] focus:ring-0 w-3.5 h-3.5"
                    />
                    <span className="font-mono font-semibold">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'newest' | 'title' | 'downloads')}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1D63ED]"
              >
                <option value="newest">Newest First</option>
                <option value="title">Title (A–Z)</option>
                <option value="downloads">Most Downloaded</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="w-full py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs transition-colors shadow-xs"
            >
              Apply Filters
            </button>
          </aside>

          {/* Notes Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="font-medium tabular-nums">
                Showing {filteredNotes.length} educational note{filteredNotes.length === 1 ? '' : 's'}
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                Free to read & download
              </span>
            </div>

            {paginatedNotes.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="font-bold text-[#0B1E47] dark:text-white text-base">No notes match your filters</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Try clearing filters or switching off Saved Bookmarks to browse the full archive.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedNotes.map(note => {
                  const isBookmarked = bookmarkedNoteIds.includes(note.id);
                  return (
                    <div
                      key={note.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 dark:hover:border-sky-500/40 transition-all flex flex-col justify-between group shadow-xs hover:shadow-lg"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${getSubjectAccent(
                                note.subject
                              )}`}
                            >
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#0B1E47] dark:text-white block truncate">
                                {note.subject}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                                {note.level}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleBookmark(note.id)}
                            aria-label={isBookmarked ? `Remove bookmark for ${note.title}` : `Bookmark ${note.title}`}
                            className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                              isBookmarked
                                ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/15'
                                : 'text-slate-400 hover:text-[#1D63ED] hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-[#1D63ED] dark:group-hover:text-sky-400 transition-colors mb-2">
                          {note.title}
                        </h3>

                        <p className="text-slate-600 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">
                          {note.description}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                        <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {note.fileType}
                          </span>{' '}
                          · {note.fileSize}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSelectNote(note)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#1D63ED] dark:text-sky-400" />
                            <span>Preview</span>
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
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                        currentPage === pageNum
                          ? 'bg-[#1D63ED] text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
