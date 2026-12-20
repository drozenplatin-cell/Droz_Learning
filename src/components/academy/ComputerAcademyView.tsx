import React, { useState } from 'react';
import {
  Laptop,
  CheckCircle2,
  Video,
  FileText,
  Award,
  ShieldCheck,
  ExternalLink,
  Send,
  AlertCircle
} from 'lucide-react';
import { DEFAULT_ACADEMY_PACKAGES, formatTZS } from '../../utils/pricing.ts';
import { INITIAL_COMPUTER_ACADEMY_MODULES, INITIAL_LIVE_CLASSES } from '../../data/initialData.ts';
import { RefundRequest } from '../../utils/refundPolicy.ts';

interface ComputerAcademyViewProps {
  onOpenCheckout: (packageId: string) => void;
  hasEntitlement: boolean;
  onOpenRefundForm: () => void;
  refundRequests: RefundRequest[];
  language: 'EN' | 'SW';
}

export const ComputerAcademyView: React.FC<ComputerAcademyViewProps> = ({
  onOpenCheckout,
  hasEntitlement,
  onOpenRefundForm,
  refundRequests,
  language: _language
}) => {
  const [activeTab, setActiveTab] = useState<
    'packages' | 'curriculum' | 'live' | 'assignments' | 'guarantee'
  >('packages');

  const [practicalTasks, setPracticalTasks] = useState([
    {
      id: 'task-1',
      title: 'Create and format an official Word letter',
      module: 'Module 6 (Microsoft Word)',
      status: 'completed',
      submittedDate: '2026-04-05',
      score: 95,
      feedback: 'Excellent typography hierarchy and standard margin spacing.'
    },
    {
      id: 'task-2',
      title: 'Build Excel budget worksheet with SUM, AVERAGE & IF formulas',
      module: 'Module 7 (Microsoft Excel)',
      status: 'completed',
      submittedDate: '2026-04-10',
      score: 90,
      feedback: 'Formula logic is sound. Good use of cell formatting.'
    },
    {
      id: 'task-3',
      title: 'Create a 5-slide PowerPoint pitch presentation with transitions',
      module: 'Module 8 (PowerPoint)',
      status: 'pending_review',
      submittedDate: '2026-04-12'
    },
    {
      id: 'task-4',
      title: 'Organize project files into structured hierarchical folders and ZIP archive',
      module: 'Module 4 (File Management)',
      status: 'not_started'
    },
    {
      id: 'task-5',
      title: 'Send a professional email with PDF attachment and proper subject line',
      module: 'Module 10 (Email Communication)',
      status: 'not_started'
    }
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 sm:py-10">
      <div className="max-w-7xl 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* 1. Navy Showcase Banner */}
        <div className="p-7 sm:p-11 rounded-3xl bg-gradient-to-br from-[#071430] via-[#0F275C] to-[#1D63ED] text-white relative overflow-hidden shadow-xl">
          <div className="absolute inset-0 bg-navy-blueprint opacity-60 pointer-events-none" />
          <div className="max-w-3xl space-y-4 relative z-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#29B6F6]">
              <Laptop className="w-4 h-4" />
              <span>Droz Computer Academy</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight text-balance">
              Practical Computer Skills <br />
              <span className="text-[#FACC15]">for Study & Career Growth</span>
            </h1>

            <p className="text-sky-100/90 text-sm sm:text-base leading-relaxed">
              Structured computer-training programmes with hands-on assignments, live Google Meet coaching, recorded lessons, and instructor review. Completion depends on real practical skills and assessments.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-sky-100">
              <span>• Windows & OS</span>
              <span>• Microsoft Office</span>
              <span>• Internet & Email</span>
              <span>• Cyber Safety</span>
              <span>• Live Online & Self-Paced</span>
            </div>
          </div>

          <div className="absolute right-8 -bottom-8 opacity-15 pointer-events-none hidden md:block">
            <Laptop className="w-80 h-80 text-white" />
          </div>
        </div>

        {/* 2. Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          {[
            { id: 'packages', label: 'Choose Your Package' },
            { id: 'curriculum', label: '15 Modules Curriculum' },
            { id: 'live', label: 'Live Classes (Google Meet)' },
            { id: 'assignments', label: 'Practical Tasks & Progress' },
            { id: 'guarantee', label: '3-Month Learning Guarantee & Refunds' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-[#0B1E47] dark:bg-[#1D63ED] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1E47] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB A: Packages */}
        {activeTab === 'packages' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-[#0B1E47] dark:text-white">
                Choose Your Training Package
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                Transparent totals calculated from our configured monthly rate (TZS 40,000/month) via CRDB Bank.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
              {DEFAULT_ACADEMY_PACKAGES.map(pkg => {
                const isFeatured = Boolean(pkg.popular);
                return (
                  <div
                    key={pkg.id}
                    className={`p-6 sm:p-7 rounded-3xl flex flex-col justify-between transition-all relative ${
                      isFeatured
                        ? 'bg-gradient-to-b from-[#0B1E47] to-[#13387D] text-white border-2 border-[#FACC15] shadow-2xl md:-translate-y-2'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-xs'
                    }`}
                  >
                    <div>
                      {isFeatured && (
                        <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FACC15] mb-2">
                          Most Popular · 3-Month Guarantee
                        </div>
                      )}
                      <h3
                        className={`text-lg font-extrabold ${
                          isFeatured ? 'text-white' : 'text-[#0B1E47] dark:text-white'
                        }`}
                      >
                        {pkg.name}
                      </h3>
                      <p
                        className={`text-xs mt-1 mb-5 ${
                          isFeatured ? 'text-sky-100/80' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {pkg.description}
                      </p>

                      <div
                        className={`mb-5 pb-4 border-b ${
                          isFeatured ? 'border-white/15' : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <span
                          className={`text-3xl font-black block tabular-nums ${
                            isFeatured ? 'text-white' : 'text-[#0B1E47] dark:text-white'
                          }`}
                        >
                          {formatTZS(pkg.totalFee)}
                        </span>
                        <span
                          className={`text-xs ${
                            isFeatured ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          Duration: {pkg.durationMonths}{' '}
                          {pkg.durationMonths === 1 ? 'Month' : 'Months'} · Live Online & Recorded
                        </span>
                      </div>

                      <div
                        className={`space-y-2.5 mb-6 text-xs ${
                          isFeatured ? 'text-sky-50' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {pkg.features.map((feat, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isFeatured ? 'text-[#FACC15]' : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`space-y-2 pt-4 border-t ${
                        isFeatured ? 'border-white/15' : 'border-slate-100 dark:border-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenCheckout(pkg.id)}
                        className={`w-full py-3 rounded-xl font-bold text-xs transition-all shadow-sm ${
                          isFeatured
                            ? 'bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47]'
                            : 'bg-[#1D63ED] hover:bg-[#1650C5] text-white'
                        }`}
                      >
                        Enroll in {pkg.name}
                      </button>
                      <span
                        className={`text-[10px] text-center block ${
                          isFeatured ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        CRDB Bank Deposit · Verified before activation
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB B: 15 Modules */}
        {activeTab === 'curriculum' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B1E47] dark:text-white">
                  15-Module Practical Curriculum
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Core digital literacy modules from operating systems to spreadsheets, cyber safety, and final project review.
                </p>
              </div>
              <span className="text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                15 Structured Modules
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {INITIAL_COMPUTER_ACADEMY_MODULES.map(mod => (
                <div
                  key={mod.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED]/40 transition-all flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5 text-xs">
                      <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        {mod.durationHours}h Practice
                      </span>
                      {mod.completed && (
                        <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Includes video demonstration, downloadable exercise files, and instructor review.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {mod.lessonsCount} Lessons
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCheckout('pkg-3-month')}
                      className="text-[#1D63ED] dark:text-sky-400 font-bold hover:underline"
                    >
                      Enroll to Start →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB C: Live Classes */}
        {activeTab === 'live' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B1E47] dark:text-white">
                  Live Online Classes (Google Meet)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Interactive sessions with live screensharing and Q&amp;A led by Ivan John Mwalongo.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Google Meet Integrated
              </span>
            </div>

            <div className="space-y-4">
              {INITIAL_LIVE_CLASSES.map(cls => (
                <div
                  key={cls.id}
                  className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="text-[#1D63ED] dark:text-sky-400">{cls.courseTitle}</span>
                      {cls.requiresPaidEntitlement && (
                        <span className="text-amber-600 dark:text-amber-400">
                          · Enrolled Academy Only
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-[#0B1E47] dark:text-white text-base">
                      {cls.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Instructor: <strong className="text-slate-900 dark:text-slate-200">{cls.instructor}</strong> ·{' '}
                      {cls.date}, {cls.startTime} – {cls.endTime} (EAT)
                    </p>
                  </div>

                  <div className="shrink-0">
                    {cls.requiresPaidEntitlement && !hasEntitlement ? (
                      <button
                        type="button"
                        onClick={() => onOpenCheckout('pkg-3-month')}
                        className="px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#0B1E47] font-bold text-xs shadow-xs"
                      >
                        Enroll to Access Link
                      </button>
                    ) : (
                      <a
                        href={cls.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
                      >
                        <Video className="w-4 h-4" />
                        <span>Join Google Meet</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB D: Practical Tasks */}
        {activeTab === 'assignments' && (
          <div className="space-y-5">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-extrabold text-[#0B1E47] dark:text-white">
                Practical Tasks & Submissions
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Complete hands-on office & computer assignments for instructor assessment before certification.
              </p>
            </div>

            <div className="space-y-3">
              {practicalTasks.map(task => (
                <div
                  key={task.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-[#1D63ED] dark:text-sky-400">
                      {task.module}
                    </span>
                    <h4 className="font-bold text-[#0B1E47] dark:text-white text-sm">{task.title}</h4>
                    {task.feedback && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                        Instructor Feedback: {task.feedback} (Score: {task.score}%)
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {task.status === 'completed' ? (
                      <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Graded & Passed</span>
                      </span>
                    ) : task.status === 'pending_review' ? (
                      <span className="text-amber-600 dark:text-amber-400 text-xs font-bold">
                        Pending Instructor Review
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setPracticalTasks(prev =>
                            prev.map(t => (t.id === task.id ? { ...t, status: 'pending_review' } : t))
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Work</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB E: 3-Month Learning Guarantee */}
        {activeTab === 'guarantee' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0B1E47] dark:text-white">
                    Three-Month Learning Guarantee Policy
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Clear satisfaction and outcomes review policy for the 3-Month Computer Academy package.
                  </p>
                </div>
              </div>

              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-3 leading-relaxed">
                <p>
                  Founder Ivan John Mwalongo and Droz Learning stand behind practical outcomes. If you enroll in the 3-Month Comprehensive Training package (TZS 120,000), participate in scheduled classes, and complete practical assignments without reaching the stated competencies, you may submit a refund review request.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <span className="font-bold text-[#0B1E47] dark:text-white block mb-1.5 text-xs">
                      Qualifying Criteria
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <li>Enrolled in 3-Month Package (TZS 120,000)</li>
                      <li>Submitted required practical exercises</li>
                      <li>Attended live or recorded Google Meet lessons</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <span className="font-bold text-[#0B1E47] dark:text-white block mb-1.5 text-xs">
                      Review & Fair Decision Process
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <li>Admin reviews coursework & exceptional circumstances</li>
                      <li>Optional 1-on-1 instructor reassessment offered</li>
                      <li>Approved refunds processed transparently via CRDB Bank</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>Exceptional circumstances are reviewed fairly—never auto-denied.</span>
                </div>

                <button
                  type="button"
                  onClick={onOpenRefundForm}
                  className="px-4 py-2.5 rounded-xl bg-[#0B1E47] hover:bg-[#14306B] dark:bg-[#1D63ED] text-white text-xs font-bold transition-colors"
                >
                  Submit Refund Request
                </button>
              </div>
            </div>

            {refundRequests.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-[#0B1E47] dark:text-white text-sm">
                  Your Submitted Refund Requests
                </h3>
                {refundRequests.map(req => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <span className="font-mono text-[#1D63ED] dark:text-sky-400 font-bold">
                        {req.referenceNumber}
                      </span>
                      <span className="text-slate-500 ml-2">Package: {req.packageName}</span>
                      <p className="text-slate-700 dark:text-slate-300 mt-1">
                        {req.learningOutcomesExplanation}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold uppercase text-[10px]">
                      {req.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Trust Strip */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-around gap-4 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 font-semibold">
            <Video className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />
            <span>Live Online Classes (Google Meet)</span>
          </div>
          <div className="flex items-center gap-2 font-semibold">
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Downloadable Practice Files</span>
          </div>
          <div className="flex items-center gap-2 font-semibold">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Certificate of Completion (After Review)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
