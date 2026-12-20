import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Headphones,
  Link as LinkIcon,
  Lock,
  Megaphone,
  MessageSquare,
  Pause,
  Play,
  Send,
  Sparkles,
  Video,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { playDrozChime } from '../../utils/audio.ts';
import { getCourseThumbUrl } from '../public/PublicHomeView.tsx';
import { DrozSplashLoader } from '../common/DrozSplashLoader.tsx';
import { StudyFocusTimer } from '../study/StudyFocusTimer.tsx';
import type {
  DbAnnouncement,
  DbAssessment,
  DbAssessmentSubmission,
  DbCourse,
  DbDiscussion,
  DbEnrollment,
  DbLessonProgress,
  DbNoteResource,
  DbTopic,
  PlatformUser,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';

interface LectureRoomViewProps {
  courseId: number;
  user: PlatformUser | null;
  hasAcademyEntitlement: boolean;
  onBack: () => void;
  onNavigate: (page: AppPage) => void;
  onOpenNoteViewer: (note: DbNoteResource) => void;
  onAskAiAboutCourse: (courseTitle: string, noteId?: number) => void;
  onOpenCheckout: (pkgCode: string) => void;
  onProgressSynced: () => void;
}

type RoomTab =
  | 'overview'
  | 'materials'
  | 'topics'
  | 'video'
  | 'audio'
  | 'assignments'
  | 'assessments'
  | 'announcements'
  | 'resources';

export const LectureRoomView: React.FC<LectureRoomViewProps> = ({
  courseId,
  user,
  hasAcademyEntitlement,
  onBack,
  onNavigate,
  onOpenNoteViewer,
  onAskAiAboutCourse,
  onOpenCheckout,
  onProgressSynced,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [course, setCourse] = useState<DbCourse | null>(null);
  const [topics, setTopics] = useState<DbTopic[]>([]);
  const [notes, setNotes] = useState<DbNoteResource[]>([]);
  const [assessments, setAssessments] = useState<DbAssessment[]>([]);
  const [discussions, setDiscussions] = useState<DbDiscussion[]>([]);
  const [announcements, setAnnouncements] = useState<DbAnnouncement[]>([]);
  const [enrollment, setEnrollment] = useState<DbEnrollment | null>(null);
  const [lessonProgress, setLessonProgress] = useState<DbLessonProgress[]>([]);
  const [submissions, setSubmissions] = useState<DbAssessmentSubmission[]>([]);

  const [activeTopicId, setActiveTopicId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<RoomTab>('overview');
  const [materialKindFilter, setMaterialKindFilter] = useState<'all' | 'notes' | 'summary'>('all');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [postingChat, setPostingChat] = useState(false);

  // Interactive assessment runner state
  const [activeAssessment, setActiveAssessment] = useState<DbAssessment | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittingExam, setSubmittingExam] = useState(false);
  const [examTimerSec, setExamTimerSec] = useState<number>(0);
  const [examFeedbackMsg, setExamFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    authFetch(`/api/courses/${courseId}/room`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load lecture room.');
        if (cancelled) return;
        setCourse(data.course);
        setTopics(data.topics || []);
        setNotes(data.notes || []);
        setAssessments(data.assessments || []);
        setDiscussions(data.discussions || []);
        setAnnouncements(data.announcements || []);
        setEnrollment(data.enrollment || null);
        setLessonProgress(data.lessonProgress || []);
        setSubmissions(data.submissions || []);

        const resumeTopicId =
          data.enrollment?.lastTopicId ||
          (data.topics && data.topics[0] ? data.topics[0].id : null);
        setActiveTopicId(resumeTopicId);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load lecture room.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  // Countdown clock when timed official exam is active
  useEffect(() => {
    if (!activeAssessment || !activeAssessment.isTimed || examTimerSec <= 0) return;
    const id = window.setInterval(() => {
      setExamTimerSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeAssessment, examTimerSec]);

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeTopicId) || topics[0] || null,
    [topics, activeTopicId],
  );

  const completedTopicIds = useMemo(
    () => new Set(lessonProgress.filter((p) => p.completed).map((p) => p.topicId)),
    [lessonProgress],
  );

  const completionPct = topics.length
    ? Math.round((completedTopicIds.size / topics.length) * 100)
    : 0;

  const isLockedCourse = Boolean(
    course?.isPremium &&
      !hasAcademyEntitlement &&
      !['super_admin', 'admin', 'content_manager', 'lecturer'].includes(user?.role || ''),
  );

  const handleSelectTopic = async (topicId: number) => {
    setActiveTopicId(topicId);
    setVideoPlaying(false);
    setAudioPlaying(false);
    if (!user || isLockedCourse) return;
    try {
      await authFetch(`/api/courses/${courseId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ topicId }),
      });
    } catch {
      // silent background resume save
    }
  };

  const handleToggleTopicDone = async (topicId: number) => {
    if (!user) {
      onNavigate('login');
      return;
    }
    const nextCompleted = !completedTopicIds.has(topicId);
    const res = await authFetch(`/api/courses/${courseId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ topicId, completed: nextCompleted }),
    });
    if (res.ok) {
      const data = await res.json();
      setLessonProgress(data.lessonProgress || []);
      if (nextCompleted) playDrozChime(0.25);
      onProgressSynced();
    }
  };

  const handlePostDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('login');
      return;
    }
    if (!chatInput.trim()) return;
    setPostingChat(true);
    try {
      const res = await authFetch(`/api/courses/${courseId}/discussions`, {
        method: 'POST',
        body: JSON.stringify({ message: chatInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.discussion) {
        setDiscussions((prev) => [...prev, data.discussion]);
        setChatInput('');
      }
    } finally {
      setPostingChat(false);
    }
  };

  const handleStartAssessment = (a: DbAssessment) => {
    setActiveAssessment(a);
    setAnswers({});
    setExamFeedbackMsg(null);
    setExamTimerSec(a.isTimed ? a.durationMinutes * 60 : 0);
  };

  const handleSubmitAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssessment) return;
    if (!user) {
      onNavigate('login');
      return;
    }
    setSubmittingExam(true);
    setExamFeedbackMsg(null);
    try {
      const res = await authFetch(`/api/assessments/${activeAssessment.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed.');
      setSubmissions((prev) => [data.submission, ...prev]);
      setExamFeedbackMsg(
        `Submitted! Score recorded: ${data.submission.totalScore}/${data.submission.maxScore} (${data.submission.status}).`,
      );
      playDrozChime(0.3);
      onProgressSynced();
    } catch (err: unknown) {
      setExamFeedbackMsg(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmittingExam(false);
    }
  };

  if (loading) {
    return <DrozSplashLoader compact label="Entering Virtual Lecture Room..." />;
  }

  if (error || !course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-sm font-bold text-rose-600">{error || 'Course not found.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
        >
          Back to Catalogue
        </button>
      </div>
    );
  }

  const assignmentsList = assessments.filter((a) => a.category === 'assignment');
  const examsList = assessments.filter((a) => a.category !== 'assignment');

  const tabs: Array<{ id: RoomTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Course Overview', icon: BookOpen },
    { id: 'materials', label: `Lecture Materials (${notes.length})`, icon: FileText },
    { id: 'topics', label: `Topics (${topics.length})`, icon: CheckCircle2 },
    { id: 'video', label: 'Video Lessons', icon: Video },
    { id: 'audio', label: 'Audio Lessons', icon: Headphones },
    { id: 'assignments', label: `Assignments (${assignmentsList.length})`, icon: FileText },
    { id: 'assessments', label: `Quizzes & Exams (${examsList.length})`, icon: Award },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'resources', label: 'Resources', icon: LinkIcon },
  ];

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top Classroom Breadcrumb Bar */}
      <div className="bg-[#0B1E47] text-white border-b border-blue-900/50">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white shrink-0"
              aria-label="Exit Lecture Room"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-sky-300 font-semibold truncate">
                {course.code} · {course.programmeName} · {course.academicYear} · {course.semester}
              </p>
              <h1 className="text-base sm:text-lg font-extrabold truncate">
                {course.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-sky-100">
              <span className="tabular-nums font-bold">{completionPct}% Completed</span>
              <div className="w-24 h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-sky-400 rounded-full transition-all"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => onAskAiAboutCourse(course.title, notes[0]?.id)}
              className="px-3.5 py-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Classroom (matching Reference Image 4) */}
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left/Center Main Stage + 10 Classroom Sections */}
        <div className="xl:col-span-8 space-y-6">
          {/* Interactive Lecture Stage */}
          <div className="rounded-3xl bg-[#091838] text-white overflow-hidden shadow-lg border border-blue-900/40">
            <div className="relative aspect-video bg-slate-950 flex items-center justify-center overflow-hidden">
              <img
                src={getCourseThumbUrl(course.thumbnailKey)}
                alt={activeTopic?.title || course.title}
                className={`w-full h-full object-cover transition-opacity ${
                  videoPlaying ? 'opacity-30' : 'opacity-55'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081530] via-[#081530]/40 to-transparent p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-3 py-1 rounded-full bg-white/15 font-bold">
                    {activeTopic?.chapterLabel || 'Module 1'} · Virtual Lecture Hall
                  </span>
                  {enrollment?.lastTopicId === activeTopic?.id && (
                    <span className="text-sky-300 font-semibold">
                      Resumed Last Position
                    </span>
                  )}
                </div>

                {isLockedCourse ? (
                  <div className="max-w-md mx-auto text-center space-y-3 bg-[#091A3E]/95 p-6 rounded-2xl border border-white/15">
                    <Lock className="w-8 h-8 text-sky-300 mx-auto" />
                    <h2 className="text-lg font-extrabold">
                      CRDB Verification Required for Computer Training
                    </h2>
                    <p className="text-xs text-sky-100/85">
                      Enroll in 1, 3, or 6 Months Computer Training via CRDB Account 0152955268300 to unlock full practical modules and live Google Meet rooms.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenCheckout(course.packageId || 'pkg-3-month')}
                      className="px-5 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                    >
                      Unlock Training Package
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-sky-300">
                        Lecturer: {course.instructorName}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-black">
                        {activeTopic?.title || course.title}
                      </h2>
                      <p className="text-xs text-sky-100/85 max-w-2xl line-clamp-2">
                        {activeTopic?.summary || course.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setVideoPlaying((p) => !p)}
                        className="px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        <span>
                          {videoPlaying
                            ? 'Pause Lecture'
                            : `Watch (${activeTopic?.videoDuration || '15:00'})`}
                        </span>
                      </button>

                      {activeTopic && (
                        <button
                          type="button"
                          onClick={() => handleToggleTopicDone(activeTopic.id)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                            completedTopicIds.has(activeTopic.id)
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white/15 hover:bg-white/25 text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {completedTopicIds.has(activeTopic.id)
                              ? 'Completed'
                              : 'Mark Complete'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {videoPlaying && activeTopic && !isLockedCourse && (
              <div className="p-5 bg-[#0C204C] border-t border-white/10 text-xs text-sky-100 space-y-2">
                <p className="font-bold text-white">
                  Active Lecture Briefing: {activeTopic.videoTitle || activeTopic.title}
                </p>
                <p className="leading-relaxed">{activeTopic.summary}</p>
                {activeTopic.practicalGuide && (
                  <p className="text-sky-200">
                    <strong>Practical Focus:</strong> {activeTopic.practicalGuide}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 9-Tab Lecture Room Navigation */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-[#1D63ED] text-[#1D63ED] dark:text-sky-400 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Course Overview & Learning Outcomes
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {course.description}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
                    <p className="text-xs font-bold text-[#1D63ED] uppercase">
                      Target Outcomes
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {course.learningOutcomes.map((o, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
                    <p className="text-xs font-bold text-[#1D63ED] uppercase">
                      Active Topic Objectives
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {(activeTopic?.objectives || []).map((obj, idx) => (
                        <li key={idx}>• {obj}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'materials' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Full Lecture Notes & Revision Summaries
                    </h3>
                    <p className="text-xs text-slate-500">
                      Filter directly between complete course notes and quick revision summaries.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('notes')}
                    className="text-xs font-bold text-[#1D63ED] hover:underline"
                  >
                    Open Notes Library →
                  </button>
                </div>

                {notes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'all', label: `All (${notes.length})` },
                        {
                          id: 'notes',
                          label: `Full Notes (${notes.filter((n) => n.resourceKind !== 'summary').length})`,
                        },
                        {
                          id: 'summary',
                          label: `Summaries (${notes.filter((n) => n.resourceKind === 'summary').length})`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setMaterialKindFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          materialKindFilter === f.id
                            ? 'bg-[#1D63ED] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {notes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No attached files uploaded yet. Authorized staff can upload full PDF/DOCX/PPTX notes and course summaries from Admin Console.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notes
                      .filter(
                        (n) =>
                          materialKindFilter === 'all' ||
                          (n.resourceKind === 'summary' ? 'summary' : 'notes') ===
                            materialKindFilter,
                      )
                      .map((n) => {
                        const isSummary = n.resourceKind === 'summary';
                        return (
                          <div
                            key={n.id}
                            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-semibold">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                    isSummary
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                                      : 'bg-blue-100 text-[#1D63ED] dark:bg-blue-950/70 dark:text-sky-300'
                                  }`}
                                >
                                  {isSummary ? 'Revision Summary' : 'Full Notes'}
                                </span>
                                <span>
                                  {n.fileType} · {n.fileSizeDisplay} · {n.pageCount} pages · {n.semester}
                                </span>
                              </div>
                              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                {n.title}
                              </h4>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenNoteViewer(n)}
                                className="px-3.5 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                              >
                                Open Full Reader
                              </button>
                              <a
                                href={`/api/notes/${n.id}/file?mode=attachment`}
                                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'topics' && (
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Topics & Chapters ({topics.length})
                </h3>
                {topics.map((t) => {
                  const done = completedTopicIds.has(t.id);
                  const selected = activeTopic?.id === t.id;
                  return (
                    <div
                      key={t.id}
                      className={`p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        selected
                          ? 'border-[#1D63ED] bg-blue-50/50 dark:bg-blue-950/30'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(t.id)}
                        className="text-left space-y-1 flex-1"
                      >
                        <p className="text-xs font-bold text-[#1D63ED]">
                          {t.chapterLabel} · {t.videoDuration || '15m'}
                        </p>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {t.title}
                        </h4>
                        <p className="text-xs text-slate-500">{t.summary}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleTopicDone(t.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {done ? 'Completed ✓' : 'Mark Done'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'video' && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Structured Video Lessons
                </h3>
                {topics.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        {t.chapterLabel} · {t.videoDuration || '15:00'}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.videoTitle || t.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectTopic(t.id);
                        setVideoPlaying(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Load Video</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'audio' && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Audio Revision Summaries (Mobile-Friendly Low Data)
                </h3>
                {topics.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        {t.chapterLabel} · {t.audioDuration || '08:00'}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.audioTitle || `${t.title} — Audio Recap`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTopicId(t.id);
                        setAudioPlaying((p) => !p);
                        playDrozChime(0.2);
                      }}
                      className="px-4 py-2 rounded-xl border border-[#1D63ED] text-[#1D63ED] dark:text-sky-400 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      <span>
                        {audioPlaying && activeTopicId === t.id
                          ? 'Playing Recap...'
                          : 'Listen Recap'}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {(activeTab === 'assignments' || activeTab === 'assessments') && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeTab === 'assignments'
                      ? 'Course Assignments & Practical Tasks'
                      : 'Practice Quizzes & Timed Official Examinations'}
                  </h3>
                </div>

                {activeAssessment ? (
                  <form
                    onSubmit={handleSubmitAssessment}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-blue-200 dark:border-blue-900 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                      <div>
                        <p className="text-xs font-bold text-[#1D63ED] uppercase">
                          {activeAssessment.category.replace('_', ' ')} · Pass Mark {activeAssessment.passMark}%
                        </p>
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {activeAssessment.title}
                        </h4>
                      </div>
                      {activeAssessment.isTimed && (
                        <div className="px-3 py-1.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-black flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{examTimerSec > 0 ? formatClock(examTimerSec) : 'Time Expired'}</span>
                        </div>
                      )}
                    </div>

                    {activeAssessment.isTimed && examTimerSec === 0 && (
                      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                        Exam countdown finished — please submit your answers now to record your score.
                      </div>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {activeAssessment.instructions}
                    </p>

                    {activeAssessment.questionsJson.map((q, idx) => (
                      <div key={q.id} className="space-y-2 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Q{idx + 1}. {q.prompt}{' '}
                          <span className="text-xs text-slate-400 font-normal">
                            ({q.points} pts)
                          </span>
                        </p>

                        {(q.type === 'mcq' || q.type === 'true_false') && q.options ? (
                          <div className="space-y-1.5 pt-1">
                            {q.options.map((opt, optIdx) => (
                              <label
                                key={optIdx}
                                className="flex items-center gap-2.5 text-xs sm:text-sm p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name={`q-${q.id}`}
                                  value={opt}
                                  checked={answers[q.id] === opt}
                                  onChange={() =>
                                    setAnswers({ ...answers, [q.id]: opt })
                                  }
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <textarea
                            rows={3}
                            required
                            value={answers[q.id] || ''}
                            onChange={(e) =>
                              setAnswers({ ...answers, [q.id]: e.target.value })
                            }
                            placeholder="Write your clear, well-structured answer..."
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                          />
                        )}
                      </div>
                    ))}

                    {examFeedbackMsg && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {examFeedbackMsg}
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={submittingExam}
                        className="px-5 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                      >
                        {submittingExam ? 'Submitting...' : 'Submit Answers'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAssessment(null)}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                      >
                        Close Assessment
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    {(activeTab === 'assignments' ? assignmentsList : examsList).map(
                      (a) => {
                        const latestSub = submissions.find(
                          (s) => s.assessmentId === a.id,
                        );
                        return (
                          <div
                            key={a.id}
                            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-[#1D63ED] uppercase">
                                {a.category.replace('_', ' ')} · {a.durationMinutes} mins
                                {a.isTimed ? ' · Timed Exam' : ' · Instant Review'}
                              </p>
                              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                {a.title}
                              </h4>
                              {latestSub && (
                                <p className="text-xs font-semibold text-emerald-600 tabular-nums">
                                  Recorded Score: {latestSub.totalScore}/{latestSub.maxScore} ({latestSub.status})
                                  {latestSub.lecturerFeedback ? ` — ${latestSub.lecturerFeedback}` : ''}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleStartAssessment(a)}
                              className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold whitespace-nowrap"
                            >
                              {latestSub ? 'Retake / Open' : 'Attempt Now'}
                            </button>
                          </div>
                        );
                      },
                    )}
                    {(activeTab === 'assignments' ? assignmentsList : examsList)
                      .length === 0 && (
                      <p className="text-xs text-slate-500">
                        No assessments published in this category yet.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'announcements' && (
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Lecturer & Course Announcements
                </h3>
                {announcements.length === 0 ? (
                  <p className="text-xs text-slate-500">No announcements for this module yet.</p>
                ) : (
                  announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 space-y-1"
                    >
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {ann.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {ann.body}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Posted by {ann.authorName}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Additional Study Resources & AI Revision
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Use the AI Study Tutor directly with your stored course notes for step-by-step explanations, source-cited summaries, or revision flashcards.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onAskAiAboutCourse(course.title, notes[0]?.id)}
                    className="px-4 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Launch AI Tutor for {course.code}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('notes')}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                  >
                    Browse All {course.programmeName} Notes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Classroom Discussion & Compact Study Timer */}
        <div className="xl:col-span-4 space-y-5 sticky top-20 self-start">
          <aside className="rounded-2xl bg-[#0D1B38] text-white border border-blue-900/50 flex flex-col h-[460px] overflow-hidden shadow-lg">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-extrabold">Classroom Discussion</h2>
              </div>
              <span className="text-[11px] text-sky-300 tabular-nums">
                {discussions.length} messages
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {discussions.length === 0 ? (
                <p className="text-xs text-sky-200/70 text-center py-8">
                  Start the academic discussion for {course.code}. Ask a question or share a key formula.
                </p>
              ) : (
                discussions.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-white/8 border border-white/10 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-sky-300">
                        {msg.authorName}
                      </span>
                      <span className="text-white/50 uppercase">{msg.authorRole}</span>
                    </div>
                    <p className="text-xs text-white/90 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handlePostDiscussion}
              className="p-3.5 border-t border-white/10 bg-[#081329] flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  user ? 'Ask a question or reply to classmates...' : 'Sign in to join discussion...'
                }
                className="flex-1 px-3.5 py-2 rounded-xl bg-white/10 text-white placeholder:text-white/45 text-xs focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
              <button
                type="submit"
                disabled={postingChat}
                className="p-2.5 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>

          <StudyFocusTimer
            compact={true}
            onSessionComplete={async (minutes) => {
              if (!user) return;
              try {
                await authFetch('/api/auth/me', {
                  method: 'PATCH',
                  body: JSON.stringify({
                    studiedMinutesThisWeek: user.studiedMinutesThisWeek + minutes,
                  }),
                });
                onProgressSynced();
              } catch {
                // silent background sync
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};
