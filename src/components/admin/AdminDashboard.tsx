import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Layers,
  BookOpen,
  FileText,
  Video,
  CreditCard,
  RotateCcw,
  Plus,
  CheckCircle2,
  XCircle,
  Upload
} from 'lucide-react';
import { PaymentTransaction } from '../../utils/paymentWorkflow.ts';
import { RefundRequest } from '../../utils/refundPolicy.ts';
import { NoteResource, ProgrammeCategory, LiveClass } from '../../types/index.ts';
import { formatTZS } from '../../utils/pricing.ts';

interface AdminDashboardProps {
  payments: PaymentTransaction[];
  onVerifyPayment: (txId: string) => void;
  onRejectPayment: (txId: string, reason: string) => void;
  refundRequests: RefundRequest[];
  onUpdateRefundStatus: (reqId: string, status: RefundRequest['status'], note: string) => void;
  notes: NoteResource[];
  onAddNote: (newNote: NoteResource) => void;
  programmes: ProgrammeCategory[];
  liveClasses: LiveClass[];
  onAddLiveClass: (cls: LiveClass) => void;
  onBackToApp: () => void;
  language: 'EN' | 'SW';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  payments,
  onVerifyPayment,
  onRejectPayment,
  refundRequests,
  onUpdateRefundStatus,
  notes,
  onAddNote,
  programmes,
  liveClasses,
  onAddLiveClass,
  onBackToApp,
  language: _language
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'payments' | 'notes_upload' | 'refunds' | 'programmes' | 'live_classes'
  >('overview');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteSubject, setNewNoteSubject] = useState('Mathematics');
  const [newNoteLevel, setNewNoteLevel] = useState('Form 1');
  const [newNoteFileType, setNewNoteFileType] = useState<'PDF' | 'DOCX' | 'PPTX' | 'TXT'>('PDF');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteDesc, setNewNoteDesc] = useState('');

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classTitle, setClassTitle] = useState('');
  const [classInstructor, setClassInstructor] = useState('Ivan John Mwalongo');
  const [classDate, setClassDate] = useState('Tomorrow');
  const [classTime, setClassTime] = useState('10:00 AM - 12:00 PM');
  const [classUrl, setClassUrl] = useState('https://meet.google.com/dro-zaca-live');

  const [rejectModalTxId, setRejectModalTxId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const pendingPayments = payments.filter(p => p.status === 'pending_verification');

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;

    const created: NoteResource = {
      id: `note-admin-${Date.now()}`,
      title: newNoteTitle.trim(),
      subject: newNoteSubject,
      level: newNoteLevel,
      fileType: newNoteFileType,
      fileSize: '1.4 MB',
      publishedDate: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }),
      author: 'Ivan John Mwalongo (Admin)',
      downloadsCount: 0,
      isFree: true,
      description: newNoteDesc || `Complete syllabus notes for ${newNoteSubject} (${newNoteLevel}).`,
      content:
        newNoteContent ||
        `# ${newNoteTitle}\nPublished via Droz Administrative Studio.\n\n## 1. Overview\nDetailed course content preserved unabridged without truncation.`,
      tags: [newNoteSubject, newNoteLevel, 'Published Notes']
    };

    onAddNote(created);
    setUploadModalOpen(false);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteDesc('');
  };

  const handleCreateLiveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classTitle.trim()) return;

    const created: LiveClass = {
      id: `live-${Date.now()}`,
      title: classTitle.trim(),
      courseTitle: 'Droz Computer Academy',
      instructor: classInstructor,
      date: classDate,
      startTime: classTime.split('-')[0]?.trim() || '10:00 AM',
      endTime: classTime.split('-')[1]?.trim() || '12:00 PM',
      provider: 'Google Meet',
      meetingUrl: classUrl,
      status: 'scheduled',
      requiresPaidEntitlement: true,
      packageId: 'pkg-3-month'
    };

    onAddLiveClass(created);
    setClassModalOpen(false);
    setClassTitle('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Royal Navy Admin Sidebar matching Showcase Panel 7 */}
      <aside className="w-full md:w-64 bg-[#0B1E47] text-slate-200 border-r border-white/10 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15] block">
                Management
              </span>
              <span className="text-sm font-extrabold text-white">Admin Console</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
              Admin
            </span>
          </div>

          <nav className="p-3 space-y-1 text-xs">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'payments', label: 'Payment Verification', icon: CreditCard, count: pendingPayments.length },
              { id: 'notes_upload', label: 'Notes & Archive', icon: FileText, count: notes.length },
              { id: 'refunds', label: 'Refund Requests', icon: RotateCcw, count: refundRequests.length },
              { id: 'programmes', label: '20 Programmes', icon: Layers },
              { id: 'live_classes', label: 'Google Meet Live', icon: Video }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#1D63ED] text-white font-bold shadow-xs'
                      : 'text-sky-100/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#FACC15]' : 'text-sky-300/80'}`} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-white/15 text-white tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="text-[11px] text-sky-200/80">
            Signed in as <strong className="text-white">Admin Ivan</strong>
          </div>
          <button
            type="button"
            onClick={onBackToApp}
            className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#FACC15] transition-colors"
          >
            ← Exit to Learner View
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-7 max-w-7xl 2xl:max-w-[1800px] w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-black text-[#0B1E47] dark:text-white">
              Administrator Workspace
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Verify CRDB bank deposits, publish un-truncated notes, manage refund reviews, and schedule Google Meet sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Notes</span>
            </button>
            <button
              type="button"
              onClick={() => setClassModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Live Class</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#1D63ED] dark:text-sky-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">
                Total Learners
              </span>
              <span className="text-2xl font-black text-[#0B1E47] dark:text-white tabular-nums">
                1,248
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">
                Total Notes
              </span>
              <span className="text-2xl font-black text-[#0B1E47] dark:text-white tabular-nums">
                {notes.length + 850}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">
                Total Courses
              </span>
              <span className="text-2xl font-black text-[#0B1E47] dark:text-white tabular-nums">
                42
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 flex items-center gap-4 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">
                Pending Verifications
              </span>
              <span className="text-2xl font-black text-rose-600 dark:text-rose-400 tabular-nums">
                {pendingPayments.length}
              </span>
            </div>
          </div>
        </div>

        {/* Payments Table */}
        {(activeTab === 'overview' || activeTab === 'payments') && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                CRDB Bank Payment Verification Queue
              </h2>
              <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                CRDB Account: <strong className="font-mono">0152955268300</strong> (Ivan John Mwalongo)
              </span>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Order Ref</th>
                    <th className="px-4 py-3">Learner Name</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Bank Ref</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {payments.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-bold text-[#1D63ED] dark:text-sky-400 whitespace-nowrap">
                        {tx.referenceNumber}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#0B1E47] dark:text-white whitespace-nowrap">
                        {tx.userName}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{tx.packageName}</td>
                      <td className="px-4 py-3 font-bold tabular-nums whitespace-nowrap">{formatTZS(tx.amount)}</td>
                      <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {tx.bankTransactionRef || '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                        {tx.createdAt.split('T')[0]}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`font-bold uppercase text-[10px] ${
                            tx.status === 'verified'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : tx.status === 'pending_verification'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {tx.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {tx.status === 'pending_verification' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onVerifyPayment(tx.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verify</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectModalTxId(tx.id);
                                setRejectionReason('');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">
                            {tx.verifiedBy ? `By: ${tx.verifiedBy}` : 'Completed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Notes Archive Overview Tab */}
        {activeTab === 'notes_upload' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                Published Academic Notes ({notes.length})
              </h2>
              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#FACC15] text-[#0B1E47] font-bold text-xs flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {notes.map(note => (
                <div
                  key={note.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs shadow-xs"
                >
                  <span className="font-bold text-[#1D63ED] dark:text-sky-400">
                    {note.subject} · {note.level}
                  </span>
                  <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm">{note.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 line-clamp-2">{note.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 20 Higher-Education Programmes */}
        {activeTab === 'programmes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                  20 Higher-Education Programmes
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Editable academic catalogue covering Health Sciences, IT, Engineering &amp; Business.
                </p>
              </div>
              <span className="text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                20 Programmes Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {programmes.map((prog, idx) => (
                <div
                  key={prog.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#1D63ED] dark:text-sky-400 font-bold">
                      #{idx + 1}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
                      {prog.level} · {prog.department}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm">{prog.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {prog.description}
                  </p>
                  <div className="pt-2 text-[11px] text-slate-500 flex justify-between">
                    <span>{prog.unitsCount} Course Units</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Published in Catalogue
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Refund Requests */}
        {activeTab === 'refunds' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                3-Month Guarantee Refund Reviews
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                Total Requests: {refundRequests.length}
              </span>
            </div>

            {refundRequests.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                No refund requests submitted.
              </div>
            ) : (
              <div className="space-y-3">
                {refundRequests.map(req => (
                  <div
                    key={req.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#1D63ED] dark:text-sky-400">
                        {req.referenceNumber}
                      </span>
                      <span className="font-bold uppercase text-[10px] text-amber-600 dark:text-amber-400">
                        {req.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        Learner: <strong>{req.userName}</strong>
                      </div>
                      <div>
                        Amount: <strong className="tabular-nums">{formatTZS(req.amountPaid)}</strong>
                      </div>
                      <div className="sm:col-span-2 text-slate-600 dark:text-slate-400">
                        Reason: {req.learningOutcomesExplanation}
                      </div>
                    </div>

                    {req.status !== 'refund_processed' && req.status !== 'rejected' && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRefundStatus(req.id, 'approved', 'Approved by administrator')
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                        >
                          Approve Refund
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRefundStatus(req.id, 'refund_processed', 'Funds returned via CRDB')
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold"
                        >
                          Mark as Processed
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRefundStatus(req.id, 'rejected', 'Tasks did not meet review terms')
                          }
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Google Meet Live Classes Registry */}
        {activeTab === 'live_classes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0B1E47] dark:text-white">
                Google Meet Live Classes Registry
              </h2>
              <button
                type="button"
                onClick={() => setClassModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Class Link</span>
              </button>
            </div>

            <div className="space-y-3">
              {liveClasses.map(cls => (
                <div
                  key={cls.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 text-xs shadow-xs"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-[#0B1E47] dark:text-white text-sm">
                      {cls.title}
                    </span>
                    <p className="text-slate-600 dark:text-slate-400">
                      {cls.date} · {cls.startTime} - {cls.endTime} · Instructor: {cls.instructor}
                    </p>
                    <code className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px] block">
                      {cls.meetingUrl}
                    </code>
                  </div>
                  <span className="font-bold uppercase text-[10px] text-emerald-600 dark:text-emerald-400">
                    {cls.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Upload Notes Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#1D63ED] dark:text-sky-400" />
                <h3 className="font-bold text-sm">Upload &amp; Publish New Notes</h3>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chemical Bonding & Reactions (Form 3)"
                  value={newNoteTitle}
                  onChange={e => setNewNoteTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Subject</label>
                  <select
                    value={newNoteSubject}
                    onChange={e => setNewNoteSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option>Mathematics</option>
                    <option>Chemistry</option>
                    <option>Biology</option>
                    <option>Physics</option>
                    <option>English</option>
                    <option>Computer Studies</option>
                    <option>History</option>
                    <option>Geography</option>
                    <option>Kiswahili</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Education Level</label>
                  <select
                    value={newNoteLevel}
                    onChange={e => setNewNoteLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option>Form 1</option>
                    <option>Form 2</option>
                    <option>Form 3</option>
                    <option>Form 4 (O-Level)</option>
                    <option>Form 5-6 (A-Level)</option>
                    <option>Standard 1-7</option>
                    <option>Diploma & Degree</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">File Format</label>
                <div className="flex gap-2">
                  {(['PDF', 'DOCX', 'PPTX', 'TXT'] as const).map(fmt => (
                    <button
                      type="button"
                      key={fmt}
                      onClick={() => setNewNoteFileType(fmt)}
                      className={`px-3 py-1.5 rounded-lg font-bold ${
                        newNoteFileType === fmt
                          ? 'bg-[#1D63ED] text-white'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Short Description</label>
                <input
                  type="text"
                  placeholder="Summary of topics covered..."
                  value={newNoteDesc}
                  onChange={e => setNewNoteDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Full Document Text (Un-truncated)</label>
                <textarea
                  rows={4}
                  placeholder="Paste or write complete notes content here..."
                  value={newNoteContent}
                  onChange={e => setNewNoteContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1D63ED] text-white font-bold"
                >
                  Publish to Notes Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Live Class Modal */}
      {classModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-sm">Register Google Meet Session</h3>
              <button
                type="button"
                onClick={() => setClassModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLiveClass} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Class Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advanced Excel Pivot Tables & Formulas"
                  value={classTitle}
                  onChange={e => setClassTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Google Meet URL *</label>
                <input
                  type="url"
                  required
                  value={classUrl}
                  onChange={e => setClassUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Date</label>
                  <input
                    type="text"
                    value={classDate}
                    onChange={e => setClassDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Time</label>
                  <input
                    type="text"
                    value={classTime}
                    onChange={e => setClassTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold mt-2"
              >
                Publish Live Session
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      {rejectModalTxId && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <h3 className="font-bold text-sm">Reject Payment Submission</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Record why this submission could not be verified on the CRDB statement.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="Enter reason..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalTxId(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRejectPayment(
                    rejectModalTxId,
                    rejectionReason || 'Payment could not be verified on bank statement'
                  );
                  setRejectModalTxId(null);
                }}
                className="px-4 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
