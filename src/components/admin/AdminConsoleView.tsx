import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  FilePlus2,
  FolderPlus,
  Layers,
  LayoutDashboard,
  Megaphone,
  ShieldAlert,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { formatTZS } from '../../utils/pricing.ts';
import { getCourseThumbUrl } from '../public/PublicHomeView.tsx';
import type {
  DbAcademyPackage,
  DbAssessment,
  DbAssessmentSubmission,
  DbCourse,
  DbEducationLevel,
  DbLiveClass,
  DbNoteResource,
  DbPayment,
  DbProgramme,
  DbRefundRequest,
  PlatformRole,
  PlatformUser,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';

interface AdminConsoleViewProps {
  user: PlatformUser | null;
  levels: DbEducationLevel[];
  programmes: DbProgramme[];
  courses: DbCourse[];
  notes: DbNoteResource[];
  assessments: DbAssessment[];
  submissions: DbAssessmentSubmission[];
  packages: DbAcademyPackage[];
  payments: DbPayment[];
  refundRequests: DbRefundRequest[];
  liveClasses: DbLiveClass[];
  onDataRefresh: () => void;
  onNavigate: (page: AppPage) => void;
  onEnterLectureRoom: (courseId: number) => void;
}

type AdminTab =
  | 'overview'
  | 'courses'
  | 'notes'
  | 'assessments'
  | 'payments'
  | 'live_certs'
  | 'users';

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  user,
  levels,
  programmes,
  courses,
  notes,
  assessments,
  submissions,
  packages,
  payments,
  refundRequests,
  liveClasses,
  onDataRefresh,
  onNavigate,
  onEnterLectureRoom,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<PlatformUser[]>([]);

  // Course creation state
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseProg, setCourseProg] = useState(programmes[0]?.name || '');
  const [courseLevel, setCourseLevel] = useState(levels[4]?.name || '');
  const [courseDesc, setCourseDesc] = useState('');

  // Programme creation state
  const [progName, setProgName] = useState('');
  const [progCode, setProgCode] = useState('');
  const [progLevelType, setProgLevelType] = useState('Diploma');

  // Notes Upload (multipart/form-data supporting PDF/DOCX/PPTX/TXT + Notes vs Summary)
  const initialCourse = courses[0];
  const [noteTitle, setNoteTitle] = useState('');
  const [noteResourceKind, setNoteResourceKind] = useState<'notes' | 'summary'>('notes');
  const [noteCourseId, setNoteCourseId] = useState(
    initialCourse ? String(initialCourse.id) : '',
  );
  const [noteSubject, setNoteSubject] = useState(
    initialCourse?.subject || 'Health Information Science',
  );
  const [noteLevel, setNoteLevel] = useState(
    initialCourse?.educationLevel || levels[5]?.name || 'Diploma (NTA Level 5)',
  );
  const [noteAcademicYear, setNoteAcademicYear] = useState(
    initialCourse?.academicYear || 'Year 1',
  );
  const [noteSemester, setNoteSemester] = useState(
    initialCourse?.semester || 'Semester 1',
  );
  const [noteTopic, setNoteTopic] = useState('');
  const [noteAccess, setNoteAccess] = useState<'public' | 'enrolled' | 'premium'>('public');
  const [noteContent, setNoteContent] = useState('');
  const [noteFile, setNoteFile] = useState<File | null>(null);
  const [uploadingNote, setUploadingNote] = useState(false);
  const [repoKindFilter, setRepoKindFilter] = useState<'all' | 'notes' | 'summary'>('all');

  // Topic creation state
  const [topicCourseId, setTopicCourseId] = useState(
    initialCourse ? String(initialCourse.id) : '',
  );
  const [topicChapterLabel, setTopicChapterLabel] = useState('Unit 1');
  const [topicTitle, setTopicTitle] = useState('');
  const [topicSummary, setTopicSummary] = useState('');

  // Assessment creation state
  const [assCourseId, setAssCourseId] = useState(
    initialCourse ? String(initialCourse.id) : '',
  );
  const [assTitle, setAssTitle] = useState('');
  const [assCategory, setAssCategory] = useState<'practice_quiz' | 'assignment' | 'official_exam'>('practice_quiz');
  const [assPrompt, setAssPrompt] = useState('');
  const [assCorrectOpt, setAssCorrectOpt] = useState('');
  const [assWrongOptA, setAssWrongOptA] = useState('');
  const [assWrongOptB, setAssWrongOptB] = useState('');

  // Live Class & Announcement & Certificate forms
  const [lcTitle, setLcTitle] = useState('');
  const [lcDate, setLcDate] = useState('');
  const [lcMeetUrl, setLcMeetUrl] = useState('https://meet.google.com/');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [certUserId, setCertUserId] = useState('');
  const [certCourse, setCertCourse] = useState('');

  // Grading input map
  const [gradeMap, setGradeMap] = useState<Record<number, { score: string; feedback: string }>>({});

  // Package monthly fee editing
  const [monthlyFeeInput, setMonthlyFeeInput] = useState('40000');

  const isPrimaryOwner = user?.email.toLowerCase() === 'drozenplatin@gmail.com';
  const isStaff = Boolean(
    user &&
      (['super_admin', 'admin', 'content_manager', 'lecturer'].includes(user.role) ||
        isPrimaryOwner),
  );
  const isAdmin = Boolean(
    user && (['super_admin', 'admin'].includes(user.role) || isPrimaryOwner),
  );

  useEffect(() => {
    if (isAdmin) {
      authFetch('/api/admin/users')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.users) setAllUsers(data.users);
        })
        .catch(() => {});
    }
  }, [isAdmin, activeTab]);

  if (!isStaff) {
    return (
      <div className="max-w-lg mx-auto my-16 px-4 text-center space-y-4">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Staff Authorization Required
          </h1>
          <p className="text-xs text-slate-500">
            Admin Console routes are protected by role verification (super_admin, admin, content_manager, or lecturer).
          </p>
          <button
            type="button"
            onClick={() => onNavigate(user ? 'dashboard' : 'login')}
            className="px-5 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
          >
            {user ? 'Return to Student Dashboard' : 'Sign In with Staff Account'}
          </button>
        </div>
      </div>
    );
  }

  const notify = (msg: string) => {
    setStatusMsg(msg);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/courses', {
      method: 'POST',
      body: JSON.stringify({
        code: courseCode,
        title: courseTitle,
        programmeName: courseProg,
        educationLevel: courseLevel,
        description: courseDesc || courseTitle,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Created course ${data.course.code} — ${data.course.title}.`);
      setCourseCode('');
      setCourseTitle('');
      setCourseDesc('');
      onDataRefresh();
    } else {
      notify(data.error || 'Could not create course.');
    }
  };

  const handleCreateProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/programmes', {
      method: 'POST',
      body: JSON.stringify({
        name: progName,
        code: progCode,
        levelType: progLevelType,
      }),
    });
    if (res.ok) {
      notify(`Created programme ${progName}.`);
      setProgName('');
      setProgCode('');
      onDataRefresh();
    }
  };

  const handleCourseSelectChange = (newCourseId: string) => {
    setNoteCourseId(newCourseId);
    const found = courses.find((c) => String(c.id) === newCourseId);
    if (found) {
      setNoteSubject(found.subject);
      setNoteLevel(found.educationLevel);
      setNoteAcademicYear(found.academicYear);
      setNoteSemester(found.semester);
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/topics', {
      method: 'POST',
      body: JSON.stringify({
        courseId: Number(topicCourseId),
        chapterLabel: topicChapterLabel,
        title: topicTitle,
        summary: topicSummary || topicTitle,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Added topic "${data.topic.title}" to course.`);
      setTopicTitle('');
      setTopicSummary('');
      onDataRefresh();
    } else {
      notify(data.error || 'Could not add topic.');
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    const questions =
      assCategory === 'assignment'
        ? [
            {
              id: `q-${Date.now()}`,
              type: 'written',
              prompt: assPrompt,
              points: 20,
            },
          ]
        : [
            {
              id: `q-${Date.now()}`,
              type: 'mcq',
              prompt: assPrompt,
              options: [assCorrectOpt, assWrongOptA, assWrongOptB].filter(Boolean),
              correctAnswer: assCorrectOpt,
              points: 10,
            },
          ];

    const res = await authFetch('/api/admin/assessments', {
      method: 'POST',
      body: JSON.stringify({
        courseId: Number(assCourseId),
        title: assTitle,
        category: assCategory,
        isTimed: assCategory === 'official_exam',
        durationMinutes: assCategory === 'official_exam' ? 45 : 20,
        questions,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Published ${assCategory.replace('_', ' ')}: ${data.assessment.title}`);
      setAssTitle('');
      setAssPrompt('');
      setAssCorrectOpt('');
      setAssWrongOptA('');
      setAssWrongOptB('');
      onDataRefresh();
    } else {
      notify(data.error || 'Could not publish assessment.');
    }
  };

  const handleUploadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingNote(true);
    try {
      const selectedCourse = courses.find((c) => String(c.id) === noteCourseId);
      const fd = new FormData();
      fd.append('title', noteTitle);
      fd.append('resourceKind', noteResourceKind);
      if (noteCourseId) fd.append('courseId', noteCourseId);
      fd.append('courseCode', selectedCourse?.code || 'GEN-101');
      fd.append('programmeName', selectedCourse?.programmeName || 'General Studies');
      fd.append('curriculum', selectedCourse?.curriculumAuthority || 'NACTVET');
      fd.append('educationLevel', noteLevel || selectedCourse?.educationLevel || 'Certificate & Diploma');
      fd.append('subject', noteSubject);
      fd.append('academicYear', noteAcademicYear || selectedCourse?.academicYear || 'Year 1');
      fd.append('semester', noteSemester || selectedCourse?.semester || 'Semester 1');
      fd.append('topic', noteTopic || (noteResourceKind === 'summary' ? 'Revision Summary' : 'Lecture Notes'));
      fd.append('accessLevel', noteAccess);
      fd.append('content', noteContent);
      if (noteFile) fd.append('file', noteFile);

      const res = await authFetch('/api/notes/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      const kindLabel = data.note.resourceKind === 'summary' ? 'Revision Summary' : 'Full Lecture Notes';
      notify(`Published ${kindLabel}: ${data.note.title} (${data.note.fileSizeDisplay}).`);
      setNoteTitle('');
      setNoteTopic('');
      setNoteContent('');
      setNoteFile(null);
      onDataRefresh();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Note upload failed.');
    } finally {
      setUploadingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: number, title: string) => {
    const res = await authFetch(`/api/admin/notes/${noteId}`, { method: 'DELETE' });
    if (res.ok) {
      notify(`Removed resource: ${title}`);
      onDataRefresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error || 'Could not remove document.');
    }
  };

  const handleVerifyPayment = async (payId: number) => {
    const res = await authFetch(`/api/payments/${payId}/verify`, { method: 'POST' });
    if (res.ok) {
      notify('Payment verified and Computer Training entitlement activated.');
      onDataRefresh();
    }
  };

  const handleRejectPayment = async (payId: number) => {
    const res = await authFetch(`/api/payments/${payId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'Reference not located on CRDB bank statement.' }),
    });
    if (res.ok) {
      notify('Payment marked as rejected.');
      onDataRefresh();
    }
  };

  const handleUpdatePackageFees = async () => {
    const fee = Number(monthlyFeeInput);
    if (!Number.isFinite(fee) || fee < 5000) return;
    for (const pkg of packages) {
      await authFetch(`/api/admin/academy-packages/${pkg.code}`, {
        method: 'PATCH',
        body: JSON.stringify({ monthlyFee: fee }),
      });
    }
    notify(`Updated monthly base fee to ${formatTZS(fee)} across all Computer Training packages.`);
    onDataRefresh();
  };

  const handleGradeSubmission = async (subId: number) => {
    const g = gradeMap[subId];
    if (!g) return;
    const res = await authFetch(`/api/assessments/submissions/${subId}/grade`, {
      method: 'POST',
      body: JSON.stringify({
        manualScore: Number(g.score) || 0,
        feedback: g.feedback || 'Marked by instructor.',
      }),
    });
    if (res.ok) {
      notify('Assessment submission marked and recorded.');
      onDataRefresh();
    }
  };

  const handleScheduleLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/live-classes', {
      method: 'POST',
      body: JSON.stringify({
        title: lcTitle,
        date: lcDate || 'This Friday',
        meetingUrl: lcMeetUrl,
        requiresPaidEntitlement: true,
      }),
    });
    if (res.ok) {
      notify(`Scheduled live Google Meet class: ${lcTitle}`);
      setLcTitle('');
      onDataRefresh();
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify({ title: annTitle, body: annBody }),
    });
    if (res.ok) {
      notify(`Published announcement: ${annTitle}`);
      setAnnTitle('');
      setAnnBody('');
      onDataRefresh();
    }
  };

  const handleIssueCert = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/certificates', {
      method: 'POST',
      body: JSON.stringify({
        userId: Number(certUserId),
        courseOrProgrammeTitle: certCourse,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Issued internal certificate ${data.certificate.certificateCode}.`);
      setCertCourse('');
      onDataRefresh();
    } else {
      notify(data.error || 'Could not issue certificate.');
    }
  };

  const handleRoleChange = async (targetUserId: number, nextRole: PlatformRole) => {
    const res = await authFetch(`/api/admin/users/${targetUserId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      notify('Updated user role.');
      setAllUsers((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, role: nextRole } : u)),
      );
    } else {
      const data = await res.json();
      notify(data.error || 'Only super_admin can modify roles.');
    }
  };

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Analytics Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses & Programmes', icon: BookOpen },
    { id: 'notes', label: 'Notes Upload & Docs', icon: FilePlus2 },
    { id: 'assessments', label: 'Exams & Marking', icon: CheckCircle2 },
    { id: 'payments', label: 'CRDB Payments & Refunds', icon: CreditCard },
    { id: 'live_certs', label: 'Live Meet & Certificates', icon: Award },
    { id: 'users', label: 'Users & RBAC', icon: Users },
  ];

  const pendingPayments = payments.filter((p) => p.status === 'pending_verification');

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-slate-50 dark:bg-slate-950">
      {/* Left Admin Sidebar matching Reference Image 3 */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D63ED]">
            Droz Campus Administration
          </p>
          <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
            {user?.fullName} ({user?.role})
          </p>
        </div>

        <nav className="space-y-1">
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            Switch to Student View
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-[#1D63ED] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
            <span>{statusMsg}</span>
            <button
              type="button"
              onClick={() => setStatusMsg(null)}
              className="underline ml-3"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                Platform Administration & Operations Overview
              </h1>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>Upload Notes & Summaries</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  Manage Courses & Topics
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Active Courses', val: courses.length },
                { label: 'Uploaded Notes & Summaries', val: notes.length },
                { label: 'Pending CRDB Verify', val: pendingPayments.length },
                { label: 'Registered Users', val: allUsers.length || '—' },
              ].map((kpi, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <p className="text-xs text-slate-500 font-semibold">
                    {kpi.label}
                  </p>
                  <p className="text-2xl font-black text-[#1D63ED] tabular-nums mt-1">
                    {kpi.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Pending CRDB Verifications ({pendingPayments.length})
              </h2>
              {pendingPayments.length === 0 ? (
                <p className="text-xs text-slate-500">All CRDB slips are currently cleared.</p>
              ) : (
                pendingPayments.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {p.userName} · {p.packageName} ({formatTZS(p.amount)})
                      </p>
                      <p className="text-slate-500 font-mono">
                        Ref: {p.referenceNumber} · Bank Ref: {p.bankTransactionRef || 'Pending'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyPayment(p.id)}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Verify & Unlock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectPayment(p.id)}
                        className="px-3.5 py-2 rounded-lg bg-rose-600 text-white font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* COURSES & PROGRAMMES MANAGER GRID (matching Reference Image 3) */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleCreateCourse}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <h2 className="text-base font-extrabold flex items-center gap-2">
                  <FolderPlus className="w-4 h-4 text-[#1D63ED]" />
                  <span>Create New Course & Virtual Lecture Room</span>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="Code (e.g. HIS 204)"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <input
                    required
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="Course Title"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {levels.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={courseProg}
                    onChange={(e) => setCourseProg(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {programmes.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="Course syllabus overview..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                >
                  Publish Course
                </button>
              </form>

              <form
                onSubmit={handleCreateProgramme}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <h2 className="text-base font-extrabold flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#1D63ED]" />
                  <span>Add College / University Programme</span>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={progCode}
                    onChange={(e) => setProgCode(e.target.value)}
                    placeholder="Code (e.g. NTA-4-LAB)"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <select
                    value={progLevelType}
                    onChange={(e) => setProgLevelType(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="Certificate">Certificate</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Bachelor">Bachelor Degree</option>
                    <option value="Master">Master</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <input
                  required
                  value={progName}
                  onChange={(e) => setProgName(e.target.value)}
                  placeholder="Programme Name (e.g. Medical Laboratory Sciences)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0B1E47] text-white text-xs font-bold"
                >
                  Save Programme
                </button>
              </form>
            </div>

            <form
              onSubmit={handleCreateTopic}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1D63ED]" />
                <span>Add Topic / Chapter to Existing Course</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={topicCourseId}
                  onChange={(e) => setTopicCourseId(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={topicChapterLabel}
                  onChange={(e) => setTopicChapterLabel(e.target.value)}
                  placeholder="Unit / Chapter (e.g. Unit 4)"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <input
                  required
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="Topic Title"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={topicSummary}
                onChange={(e) => setTopicSummary(e.target.value)}
                placeholder="Topic overview / key learning focus..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
              >
                Add Topic to Lecture Room
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={getCourseThumbUrl(c.thumbnailKey)}
                      alt={c.title}
                      className="w-full h-32 object-cover"
                    />
                    <div className="p-4 space-y-1">
                      <p className="text-[11px] font-bold text-[#1D63ED]">
                        {c.code} · {c.programmeName}
                      </p>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {c.title}
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      onClick={() => onEnterLectureRoom(c.id)}
                      className="w-full py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-400 text-xs font-bold"
                    >
                      Open Room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOTES & SUMMARIES UPLOAD + REPOSITORY MANAGEMENT */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <form
              onSubmit={handleUploadNote}
              className="max-w-4xl p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Upload Course Notes or Revision Summary (PDF, DOCX, PPTX, TXT — Zero Truncation)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Classify each upload clearly as Full Lecture Notes (Notes Kamili) or Revision Summary (Muhtasari) so learners find them right away.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Document Classification (Notes vs Summary)
                  </label>
                  <select
                    value={noteResourceKind}
                    onChange={(e) =>
                      setNoteResourceKind(e.target.value as 'notes' | 'summary')
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1D63ED]/40 bg-blue-50/40 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white"
                  >
                    <option value="notes">Full Lecture Notes (Notes Kamili)</option>
                    <option value="summary">Revision Summary (Muhtasari)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Target Course (Programme Module)
                  </label>
                  <select
                    value={noteCourseId}
                    onChange={(e) => handleCourseSelectChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.code} — {c.title} ({c.programmeName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={
                    noteResourceKind === 'summary'
                      ? 'Summary Title (e.g. HIS 201 Unit 1–3 Exam Revision Summary)'
                      : 'Notes Title (e.g. HIS 201 Medical Records & ICD-11 Complete Notes)'
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  placeholder="Subject (e.g. Health Information Systems)"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={noteLevel}
                  onChange={(e) => setNoteLevel(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {levels.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
                <input
                  value={noteAcademicYear}
                  onChange={(e) => setNoteAcademicYear(e.target.value)}
                  placeholder="Year / Form (e.g. Year 2)"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <input
                  value={noteSemester}
                  onChange={(e) => setNoteSemester(e.target.value)}
                  placeholder="Semester / Term (e.g. Semester 1)"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <select
                  value={noteAccess}
                  onChange={(e) =>
                    setNoteAccess(e.target.value as 'public' | 'enrolled' | 'premium')
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="public">Public (Free Download)</option>
                  <option value="enrolled">Enrolled Students Only</option>
                  <option value="premium">Premium (Verified Computer Academy)</option>
                </select>
              </div>

              <input
                value={noteTopic}
                onChange={(e) => setNoteTopic(e.target.value)}
                placeholder="Topic / Unit covered (e.g. Unit 1: Medical Record Life Cycle & ICD-11)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <div>
                <label className="block text-xs font-bold mb-1">
                  Attach File (up to 50 MB PDF / DOCX / PPTX / TXT)
                </label>
                <input
                  type="file"
                  accept=".pdf,.docx,.pptx,.txt"
                  onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>

              <textarea
                rows={4}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Full plain-text notes or summary text for instant in-browser reading and AI Tutor source citations..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <button
                type="submit"
                disabled={uploadingNote}
                className="px-6 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold"
              >
                {uploadingNote
                  ? 'Uploading...'
                  : noteResourceKind === 'summary'
                  ? 'Publish Revision Summary'
                  : 'Publish Full Lecture Notes'}
              </button>
            </form>

            {/* Manage Uploaded Notes & Summaries */}
            <div className="max-w-4xl p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Uploaded Notes & Summaries Repository ({notes.length})
                </h3>
                <div className="flex gap-1.5 text-xs">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'notes', label: 'Full Notes' },
                      { id: 'summary', label: 'Summaries' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRepoKindFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg font-bold ${
                        repoKindFilter === f.id
                          ? 'bg-[#1D63ED] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {notes.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No documents uploaded yet. Start by uploading your Health Information Science full notes and revision summaries above.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notes
                    .filter(
                      (n) =>
                        repoKindFilter === 'all' ||
                        (n.resourceKind === 'summary' ? 'summary' : 'notes') ===
                          repoKindFilter,
                    )
                    .map((n) => {
                      const isSummary = n.resourceKind === 'summary';
                      return (
                        <div
                          key={n.id}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                                  isSummary
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    : 'bg-blue-100 text-[#1D63ED] dark:bg-blue-950 dark:text-sky-300'
                                }`}
                              >
                                {isSummary ? 'Summary' : 'Full Notes'}
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white truncate">
                                {n.title}
                              </span>
                            </div>
                            <p className="text-slate-500">
                              {n.courseCode} · {n.programmeName} · {n.academicYear} · {n.semester} · {n.fileType} ({n.fileSizeDisplay})
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id, n.title)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold inline-flex items-center gap-1 shrink-0 self-start sm:self-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* EXAMS, QUIZ CREATOR & GRADING */}
        {activeTab === 'assessments' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateAssessment}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Publish Practice Quiz, Assignment, or Timed Exam
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={assCourseId}
                  onChange={(e) => setAssCourseId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={assCategory}
                  onChange={(e) =>
                    setAssCategory(
                      e.target.value as 'practice_quiz' | 'assignment' | 'official_exam',
                    )
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="practice_quiz">Practice Quiz</option>
                  <option value="assignment">Written Assignment</option>
                  <option value="official_exam">Timed Official Exam</option>
                </select>
                <input
                  required
                  value={assTitle}
                  onChange={(e) => setAssTitle(e.target.value)}
                  placeholder="Assessment Title"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <input
                required
                value={assPrompt}
                onChange={(e) => setAssPrompt(e.target.value)}
                placeholder="Question prompt..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              {assCategory !== 'assignment' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={assCorrectOpt}
                    onChange={(e) => setAssCorrectOpt(e.target.value)}
                    placeholder="Correct Answer Option"
                    className="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 dark:bg-slate-800 text-xs"
                  />
                  <input
                    required
                    value={assWrongOptA}
                    onChange={(e) => setAssWrongOptA(e.target.value)}
                    placeholder="Distractor Option B"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <input
                    value={assWrongOptB}
                    onChange={(e) => setAssWrongOptB(e.target.value)}
                    placeholder="Distractor Option C"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              )}
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
              >
                Publish Assessment
              </button>
            </form>

            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Written Submissions & Manual Lecturer Marking ({submissions.length})
            </h2>
            {submissions.length === 0 ? (
              <p className="text-xs text-slate-500">
                No assessment submissions recorded yet.
              </p>
            ) : (
              submissions.map((sub) => {
                const ass = assessments.find((a) => a.id === sub.assessmentId);
                return (
                  <div
                    key={sub.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm">
                        {ass?.title || `Assessment #${sub.assessmentId}`} (User #{sub.userId})
                      </span>
                      <span className="font-bold text-[#1D63ED] tabular-nums">
                        {sub.totalScore}/{sub.maxScore} · {sub.status}
                      </span>
                    </div>
                    <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 overflow-x-auto text-[11px]">
                      {JSON.stringify(sub.answersJson, null, 2)}
                    </pre>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="number"
                        placeholder="Written Score"
                        value={gradeMap[sub.id]?.score || ''}
                        onChange={(e) =>
                          setGradeMap({
                            ...gradeMap,
                            [sub.id]: {
                              score: e.target.value,
                              feedback: gradeMap[sub.id]?.feedback || '',
                            },
                          })
                        }
                        className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="Lecturer feedback"
                        value={gradeMap[sub.id]?.feedback || ''}
                        onChange={(e) =>
                          setGradeMap({
                            ...gradeMap,
                            [sub.id]: {
                              score: gradeMap[sub.id]?.score || '0',
                              feedback: e.target.value,
                            },
                          })
                        }
                        className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => handleGradeSubmission(sub.id)}
                        className="px-4 py-1.5 rounded-lg bg-[#1D63ED] text-white font-bold"
                      >
                        Save Grade
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* PAYMENTS, PACKAGE FEES & REFUNDS */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-base font-extrabold">
                Configure Computer Training Monthly Base Fee (Dynamic Total Calculation)
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  value={monthlyFeeInput}
                  onChange={(e) => setMonthlyFeeInput(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono w-44"
                />
                <button
                  type="button"
                  onClick={handleUpdatePackageFees}
                  className="px-5 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
                >
                  Apply to All 1/3/6-Month Packages
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-base font-extrabold">
                All CRDB Payment Records ({payments.length})
              </h2>
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {p.referenceNumber} · {p.userName} · {formatTZS(p.amount)}
                    </p>
                    <p className="text-slate-500">
                      Status: {p.status} · Bank Ref: {p.bankTransactionRef || '—'}
                    </p>
                  </div>
                  {p.status === 'pending_verification' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyPayment(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectPayment(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {refundRequests.length > 0 && (
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="text-base font-extrabold">
                  3-Month Guarantee Refund Review Queue ({refundRequests.length})
                </h2>
                {refundRequests.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2 text-xs"
                  >
                    <p className="font-bold">
                      {r.referenceNumber} · {r.userName} · Status: {r.status}
                    </p>
                    <p className="text-slate-500">{r.learningOutcomesExplanation}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/refunds/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              status: 'approved',
                              note: 'Approved under 3-Month Guarantee.',
                            }),
                          });
                          onDataRefresh();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/refunds/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              status: 'rejected',
                              note: 'Required practical tasks incomplete.',
                            }),
                          });
                          onDataRefresh();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* LIVE CLASSES, ANNOUNCEMENTS & CERTIFICATES */}
        {activeTab === 'live_certs' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleScheduleLiveClass}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <Video className="w-4 h-4 text-[#1D63ED]" />
                <span>Schedule Google Meet ({liveClasses.length})</span>
              </h2>
              <input
                required
                value={lcTitle}
                onChange={(e) => setLcTitle(e.target.value)}
                placeholder="Class Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                value={lcDate}
                onChange={(e) => setLcDate(e.target.value)}
                placeholder="Date & Time (e.g. Saturday 10:00 EAT)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                required
                value={lcMeetUrl}
                onChange={(e) => setLcMeetUrl(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
              >
                Publish Live Class
              </button>
            </form>

            <form
              onSubmit={handlePostAnnouncement}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#1D63ED]" />
                <span>Broadcast Announcement</span>
              </h2>
              <input
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement Headline"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <textarea
                required
                rows={3}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Message to students..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B1E47] text-white text-xs font-bold"
              >
                Send Announcement
              </button>
            </form>

            <form
              onSubmit={handleIssueCert}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <Award className="w-4 h-4 text-[#1D63ED]" />
                <span>Issue Internal Completion Certificate</span>
              </h2>
              <select
                required
                value={certUserId}
                onChange={(e) => setCertUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                <option value="">Select Student...</option>
                {allUsers.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.fullName} ({u.email})
                  </option>
                ))}
              </select>
              <input
                required
                value={certCourse}
                onChange={(e) => setCertCourse(e.target.value)}
                placeholder="Course or Training Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Issue Certificate Record
              </button>
            </form>
          </div>
        )}

        {/* USERS & RBAC */}
        {activeTab === 'users' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Registered Accounts & Role Assignment
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500">
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Email</th>
                    <th className="pb-2">Programme</th>
                    <th className="pb-2">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-3 font-bold">{u.fullName}</td>
                      <td className="py-3 pr-3 text-slate-500">{u.email}</td>
                      <td className="py-3 pr-3 text-slate-500">{u.programmeName}</td>
                      <td className="py-3">
                        <select
                          value={u.role}
                          disabled={user?.role !== 'super_admin'}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as PlatformRole)
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                        >
                          <option value="student">student</option>
                          <option value="lecturer">lecturer</option>
                          <option value="content_manager">content_manager</option>
                          <option value="admin">admin</option>
                          <option value="super_admin">super_admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
