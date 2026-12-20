import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  Calendar,
  User,
  Tag,
  CheckCircle2,
  Bookmark,
  Sun,
  Coffee,
  Moon,
  Printer
} from 'lucide-react';
import { NoteResource } from '../../types/index.ts';

interface NotePreviewModalProps {
  note: NoteResource | null;
  isBookmarked?: boolean;
  onToggleBookmark?: (noteId: string) => void;
  onClose: () => void;
  onDownload: (note: NoteResource) => void;
}

export const NotePreviewModal: React.FC<NotePreviewModalProps> = ({
  note,
  isBookmarked = false,
  onToggleBookmark,
  onClose,
  onDownload
}) => {
  const [paperMode, setPaperMode] = useState<'paper' | 'sepia' | 'night'>('paper');
  const [fontScale, setFontScale] = useState<'sm' | 'base' | 'lg'>('base');
  const [readPercent, setReadPercent] = useState(12);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (!note) return null;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadPercent(100);
      return;
    }
    const pct = Math.min(100, Math.max(10, Math.round((el.scrollTop / maxScroll) * 100)));
    setReadPercent(pct);
  };

  const containerTheme =
    paperMode === 'paper'
      ? 'bg-white text-slate-900 border-slate-200'
      : paperMode === 'sepia'
      ? 'bg-[#FBF6EA] text-[#3A2E21] border-[#E6DAC1]'
      : 'bg-slate-900 text-slate-100 border-slate-800';

  const headerTheme =
    paperMode === 'paper'
      ? 'bg-slate-50 border-slate-200'
      : paperMode === 'sepia'
      ? 'bg-[#F3EAD3] border-[#E6DAC1]'
      : 'bg-slate-950 border-slate-800';

  const mutedText =
    paperMode === 'paper'
      ? 'text-slate-600'
      : paperMode === 'sepia'
      ? 'text-[#6D5B47]'
      : 'text-slate-400';

  const fontClass =
    fontScale === 'sm' ? 'text-xs sm:text-sm' : fontScale === 'base' ? 'text-sm sm:text-base' : 'text-base sm:text-lg';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      <div
        className={`max-w-4xl w-full border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors ${containerTheme}`}
      >
        {/* Reading Progress Bar */}
        <div className="w-full h-1 bg-slate-200/50 dark:bg-slate-800 shrink-0">
          <div
            className="h-full bg-[#1D63ED] transition-all duration-150"
            style={{ width: `${readPercent}%` }}
          />
        </div>

        {/* Modal Header */}
        <div className={`p-4 sm:p-6 border-b flex flex-col sm:flex-row sm:items-start justify-between gap-4 shrink-0 ${headerTheme}`}>
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="text-[#1D63ED] dark:text-sky-400">
                {note.subject} · {note.level}
              </span>
              <span className={mutedText}>·</span>
              <span className={`font-mono ${mutedText}`}>
                {note.fileType} ({note.fileSize})
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Free Complete Copy</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black leading-tight">{note.title}</h2>

            <div className={`flex flex-wrap items-center gap-3 text-xs pt-0.5 ${mutedText}`}>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                <span>{note.author}</span>
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Published: {note.publishedDate}</span>
              </span>
              <span>·</span>
              <span className="tabular-nums">{note.downloadsCount.toLocaleString()} downloads</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={() => onToggleBookmark(note.id)}
                className={`p-2 rounded-xl border transition-colors ${
                  isBookmarked
                    ? 'bg-amber-50 border-amber-300 text-amber-600'
                    : 'border-slate-300/60 dark:border-slate-700 hover:bg-slate-200/40'
                }`}
                aria-label="Bookmark note"
                title="Save bookmark"
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 rounded-xl border border-slate-300/60 dark:border-slate-700 hover:bg-slate-200/40 hidden sm:flex"
              aria-label="Print note"
              title="Print note"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDownload(note)}
              className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reading Comfort Toolbar */}
        <div className={`px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 ${headerTheme}`}>
          <div className="flex items-center gap-1.5">
            <span className={`font-semibold mr-1 ${mutedText}`}>Paper:</span>
            <button
              type="button"
              onClick={() => setPaperMode('paper')}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 ${
                paperMode === 'paper' ? 'bg-[#1D63ED] text-white' : `${mutedText} hover:opacity-80`
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Day</span>
            </button>
            <button
              type="button"
              onClick={() => setPaperMode('sepia')}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 ${
                paperMode === 'sepia' ? 'bg-[#8C6239] text-white' : `${mutedText} hover:opacity-80`
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Warm Paper</span>
            </button>
            <button
              type="button"
              onClick={() => setPaperMode('night')}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 ${
                paperMode === 'night' ? 'bg-slate-700 text-white' : `${mutedText} hover:opacity-80`
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Night</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className={`font-semibold ${mutedText}`}>Text Size:</span>
            {(['sm', 'base', 'lg'] as const).map(sz => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                className={`px-2 py-0.5 rounded font-bold ${
                  fontScale === sz
                    ? 'bg-[#1D63ED] text-white'
                    : `${mutedText} border border-slate-300/50 dark:border-slate-700`
                }`}
              >
                {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
              </button>
            ))}
          </div>
        </div>

        {/* Un-truncated Reading Canvas */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="p-6 sm:p-10 overflow-y-auto space-y-6"
        >
          <div
            className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              paperMode === 'night'
                ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                : paperMode === 'sepia'
                ? 'bg-[#F3EAD3]/70 border-[#DFD1B2] text-[#4A3B2B]'
                : 'bg-blue-50/60 border-blue-100 text-slate-700'
            }`}
          >
            <span className="font-bold text-[#1D63ED] dark:text-sky-400 block mb-0.5">
              Topic Summary
            </span>
            {note.description}
          </div>

          <div className={`max-w-3xl font-sans leading-relaxed whitespace-pre-line ${fontClass}`}>
            {note.content}
          </div>

          {note.tags && note.tags.length > 0 && (
            <div className="pt-6 border-t border-slate-200/60 dark:border-slate-800 flex items-center gap-2 flex-wrap">
              <Tag className={`w-3.5 h-3.5 ${mutedText}`} />
              {note.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className={`text-[11px] font-semibold ${mutedText}`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`px-5 py-3.5 border-t flex items-center justify-between text-xs shrink-0 ${headerTheme} ${mutedText}`}>
          <span className="tabular-nums">Reading progress: {readPercent}%</span>
          <button
            type="button"
            onClick={() => onDownload(note)}
            className="text-[#1D63ED] dark:text-sky-400 font-bold hover:underline flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Full {note.fileType} Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};
