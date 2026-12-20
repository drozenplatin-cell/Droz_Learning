import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Globe,
  Laptop,
  Lock,
  Palette,
  RefreshCcw,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { formatTZS } from '../../utils/pricing.ts';
import { OFFICIAL_BANK_CONFIG } from '../../utils/paymentWorkflow.ts';
import { playDrozChime } from '../../utils/audio.ts';
import thumbComputerImg from '../../assets/images/thumb_computer_academy_1797542089011.jpg';
import type {
  DbAcademyPackage,
  DbCourse,
  DbLiveClass,
  DbPayment,
  DbRefundRequest,
  PlatformUser,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';

interface ComputerTrainingViewProps {
  user: PlatformUser | null;
  packages: DbAcademyPackage[];
  courses: DbCourse[];
  liveClasses: DbLiveClass[];
  payments: DbPayment[];
  refundRequests: DbRefundRequest[];
  hasEntitlement: boolean;
  initialCheckoutCode: string | null;
  onClearCheckoutCode: () => void;
  onNavigate: (page: AppPage) => void;
  onEnterLectureRoom: (courseId: number) => void;
  onDataRefresh: () => void;
}

export const ComputerTrainingView: React.FC<ComputerTrainingViewProps> = ({
  user,
  packages,
  courses,
  liveClasses,
  payments,
  refundRequests,
  hasEntitlement,
  initialCheckoutCode,
  onClearCheckoutCode,
  onNavigate,
  onEnterLectureRoom,
  onDataRefresh,
}) => {
  const [checkoutPkgCode, setCheckoutPkgCode] = useState<string | null>(
    initialCheckoutCode,
  );
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [bankRef, setBankRef] = useState('');
  const [submittingPay, setSubmittingPay] = useState(false);
  const [payNotice, setPayNotice] = useState<string | null>(null);

  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundOutcomeText, setRefundOutcomeText] = useState('');
  const [refundTasksText, setRefundTasksText] = useState('');
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const curriculumTracks = [
    { icon: Laptop, title: 'Basic Computer Skills & Hardware', desc: 'Operating systems, Windows/macOS navigation, typing mastery, file folders & safe USB handling.' },
    { icon: CheckCircle2, title: 'Microsoft Word & Office Documents', desc: 'Professional letters, CVs, academic reports, mail merge, tables, and page layout formatting.' },
    { icon: FileSpreadsheet, title: 'Microsoft Excel & Data Spreadsheets', desc: 'Formulas (SUM, IF, VLOOKUP/XLOOKUP), charts, pivot tables, budgets, and clinical/business logs.' },
    { icon: Video, title: 'Microsoft PowerPoint Presentations', desc: 'Clean slide decks, master themes, charts, speaker notes, and confident academic or business delivery.' },
    { icon: Palette, title: 'Graphic Design & Visual Media', desc: 'Poster layout, typography, colour harmony, brand assets, and print-ready vector basics.' },
    { icon: Globe, title: 'Website Development', desc: 'Modern responsive web architecture, semantic structure, deployment, and practical portfolios.' },
    { icon: Code2, title: 'HTML, CSS & JavaScript', desc: 'Core frontend engineering: Flexbox/Grid, DOM events, fetch APIs, and interactive UI logic.' },
    { icon: Code2, title: 'Programming Foundations', desc: 'Problem solving, variables, loops, functions, data structures, and clean debugging practices.' },
    { icon: Database, title: 'Databases & SQL Administration', desc: 'Relational tables, primary/foreign keys, SQL queries, forms, and safe data backups.' },
    { icon: Cpu, title: 'Computer Maintenance & Networking', desc: 'Software troubleshooting, antivirus hygiene, router/LAN configuration, and hardware care.' },
  ];

  const computerCourse = courses.find((c) => c.code.startsWith('DCA') || c.isPremium);
  const selectedPkg = packages.find((p) => p.code === checkoutPkgCode) || null;

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('login');
      return;
    }
    if (!selectedPkg) return;
    setSubmittingPay(true);
    setPayNotice(null);
    try {
      const res = await authFetch('/api/payments', {
        method: 'POST',
        body: JSON.stringify({
          packageId: selectedPkg.code,
          paymentMethod,
          bankTransactionRef: bankRef,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment submission failed.');
      setPayNotice(
        `Submitted Reference ${data.payment.referenceNumber}. Status is pending verification and will unlock once an administrator confirms receipt in CRDB Account ${OFFICIAL_BANK_CONFIG.accountNumber}.`,
      );
      setBankRef('');
      setCheckoutPkgCode(null);
      onClearCheckoutCode();
      playDrozChime(0.25);
      onDataRefresh();
    } catch (err: unknown) {
      setPayNotice(err instanceof Error ? err.message : 'Unable to submit payment.');
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('login');
      return;
    }
    setSubmittingRefund(true);
    try {
      const res = await authFetch('/api/refunds', {
        method: 'POST',
        body: JSON.stringify({
          packageId: 'pkg-3-month',
          learningOutcomesExplanation: refundOutcomeText,
          practicalTasksCompletedSummary: refundTasksText,
        }),
      });
      if (res.ok) {
        setShowRefundModal(false);
        setRefundOutcomeText('');
        setRefundTasksText('');
        onDataRefresh();
      }
    } finally {
      setSubmittingRefund(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 pb-16">
      {/* Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A4A] via-[#123E9C] to-[#1D63ED] text-white pt-14 pb-16 droz-hero-mesh">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Droz Computer Academy · Practical Digital Skills
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              Master Practical Computer Skills for Work & University
            </h1>
            <p className="text-sm sm:text-base text-sky-100/90 max-w-2xl leading-relaxed">
              Structured training in MS Office, Graphic Design, Web Development, Programming, Databases, and Computer Maintenance. Completion depends on genuine mastery of practical assignments and instructor review.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {computerCourse && (
                <button
                  type="button"
                  onClick={() => onEnterLectureRoom(computerCourse.id)}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-xs font-extrabold shadow-lg transition-colors"
                >
                  Open Academy Classroom
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowRefundModal(true)}
                className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>3-Month Guarantee Review</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/10 p-2 border border-white/25 ring-1 ring-amber-300/30 shadow-2xl">
              <img
                src={thumbComputerImg}
                alt="Droz Computer Training workstation"
                className="w-full h-64 sm:h-72 object-cover rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
        {payNotice && (
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm font-semibold text-[#0B2256] dark:text-sky-200">
            {payNotice}
          </div>
        )}

        {/* 1, 3, 6 Months Training Packages */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                Training Packages (Calculated Dynamically in TZS)
              </h2>
              <p className="text-xs text-slate-500">
                {hasEntitlement
                  ? 'Your verified Computer Training entitlement is ACTIVE.'
                  : 'Select a package below and settle fees via verified CRDB Bank transfer.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages
              .filter((p) => p.isAvailable)
              .map((pkg) => {
                const total = pkg.durationMonths * pkg.monthlyFee;
                return (
                  <div
                    key={pkg.id}
                    className={`rounded-3xl p-7 flex flex-col justify-between droz-card-lift ${
                      pkg.popular
                        ? 'bg-[#0C2563] text-white shadow-2xl ring-2 ring-amber-400/80 droz-hero-mesh'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-extrabold">{pkg.name}</h3>
                        {pkg.popular && (
                          <span className="text-[11px] font-extrabold text-amber-300">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs mt-1.5 ${
                          pkg.popular ? 'text-sky-100/80' : 'text-slate-500'
                        }`}
                      >
                        {pkg.description}
                      </p>
                      <div className="my-5">
                        <div className="text-3xl font-black tabular-nums">
                          {formatTZS(total)}
                        </div>
                        <div
                          className={`text-xs tabular-nums ${
                            pkg.popular ? 'text-sky-200' : 'text-slate-500'
                          }`}
                        >
                          {formatTZS(pkg.monthlyFee)}/mo × {pkg.durationMonths} mo ·{' '}
                          {pkg.learningMode}
                        </div>
                      </div>
                      <ul className="space-y-2 text-xs mb-6">
                        {pkg.features.map((f, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                pkg.popular ? 'text-amber-300' : 'text-[#1D63ED]'
                              }`}
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCheckoutPkgCode(pkg.code)}
                      className={`relative z-10 w-full py-3 rounded-xl font-extrabold text-sm transition-colors ${
                        pkg.popular
                          ? 'bg-amber-400 hover:bg-amber-300 text-[#091838] shadow-md'
                          : 'bg-[#1D63ED] text-white hover:bg-[#1550C7]'
                      }`}
                    >
                      Pay via CRDB Bank
                    </button>
                  </div>
                );
              })}
          </div>
        </section>

        {/* 10 Practical Curriculum Modules */}
        <section className="space-y-5">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            10 Core Computer Training Modules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {curriculumTracks.map((t, i) => {
              const Icon = t.icon;
              const tileColors = [
                'bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-300',
                'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300',
                'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-300',
                'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300',
              ][i % 4];
              return (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 droz-card-lift"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tileColors}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {t.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {t.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Payment Verification Transparency & My Payments */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-[#1D63ED]">
              <Building2 className="w-5 h-5" />
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Official CRDB Bank Verification Workflow
              </h2>
            </div>
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 space-y-1 text-xs">
              <p>
                <strong>Bank:</strong> {OFFICIAL_BANK_CONFIG.bankName}
              </p>
              <p>
                <strong>Account Number:</strong>{' '}
                <span className="font-mono font-bold">
                  {OFFICIAL_BANK_CONFIG.accountNumber}
                </span>
              </p>
              <p>
                <strong>Account Name:</strong> {OFFICIAL_BANK_CONFIG.accountHolder}
              </p>
              <p className="text-slate-500 pt-1">
                {OFFICIAL_BANK_CONFIG.notes}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1D63ED]" />
                <span>Automated Mobile Money & Card Gateway: Not Yet Activated</span>
              </p>
              <p className="text-slate-500">
                Webhook architecture (/api/payments/webhook/:provider) is ready for M-Pesa, Tigo Pesa, Airtel Money, HaloPesa & Card integration once live gateway credentials and PAYMENT_WEBHOOK_SECRET are configured.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Live Classes & Your Payment History
            </h2>
            {liveClasses.slice(0, 2).map((lc) => (
              <div
                key={lc.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {lc.title}
                  </p>
                  <p className="text-slate-500">
                    {lc.date} · {lc.startTime} · {lc.provider}
                  </p>
                </div>
                {lc.requiresPaidEntitlement && !hasEntitlement ? (
                  <span className="inline-flex items-center gap-1 text-slate-500 font-bold">
                    <Lock className="w-3.5 h-3.5" /> Locked
                  </span>
                ) : (
                  <a
                    href={lc.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#1D63ED] text-white font-bold"
                  >
                    Join Meet
                  </a>
                )}
              </div>
            ))}

            {payments.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Submitted Payment Records
                </p>
                {payments.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                  >
                    <div>
                      <span className="font-mono font-bold">{p.referenceNumber}</span>{' '}
                      · {formatTZS(p.amount)}
                    </div>
                    <span
                      className={`font-bold uppercase ${
                        p.status === 'verified'
                          ? 'text-emerald-600'
                          : p.status === 'rejected'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {p.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {refundRequests.length > 0 && (
              <div className="pt-2 text-xs text-slate-500">
                Refund Review Requests submitted: {refundRequests.length} (latest:{' '}
                {refundRequests[0].status})
              </div>
            )}
          </div>
        </section>
      </div>

      {/* CRDB Payment Slip Submission Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                CRDB Payment Instructions — {selectedPkg.name}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCheckoutPkgCode(null);
                  onClearCheckoutCode();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-xs space-y-1.5">
              <p className="font-extrabold text-[#0B2256] dark:text-sky-200">
                Transfer Exact Amount:{' '}
                {formatTZS(selectedPkg.durationMonths * selectedPkg.monthlyFee)}
              </p>
              <p>Bank: {OFFICIAL_BANK_CONFIG.bankName}</p>
              <p>
                Account Number:{' '}
                <strong className="font-mono">{OFFICIAL_BANK_CONFIG.accountNumber}</strong>
              </p>
              <p>Account Holder: {OFFICIAL_BANK_CONFIG.accountHolder}</p>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">
                  Transfer Channel Used
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="Bank Transfer">CRDB Branch / Bank Transfer</option>
                  <option value="SimBanking">CRDB SimBanking</option>
                  <option value="CRDB Wakala">CRDB Wakala Agent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  CRDB Receipt / Slip Reference
                </label>
                <input
                  required
                  value={bankRef}
                  onChange={(e) => setBankRef(e.target.value)}
                  placeholder="e.g. FT2610984122"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Security Notice: Submitting creates a <strong>pending_verification</strong> record. Access unlocks strictly after an administrator verifies your CRDB transaction.
              </p>
              <button
                type="submit"
                disabled={submittingPay}
                className="w-full py-3 rounded-xl bg-[#1D63ED] text-white text-sm font-bold"
              >
                {submittingPay ? 'Submitting...' : 'Submit CRDB Payment for Verification'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3-Month Learning Guarantee Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                3-Month Learning Satisfaction Guarantee Review
              </h3>
              <button
                type="button"
                onClick={() => setShowRefundModal(false)}
                className="p-1.5 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Applies to verified 3-Month Training learners who completed assigned practical exercises and still did not achieve stated outcomes.
            </p>
            <form onSubmit={handleRefundSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold mb-1">
                  Practical Tasks Completed Summary
                </label>
                <textarea
                  required
                  rows={2}
                  value={refundTasksText}
                  onChange={(e) => setRefundTasksText(e.target.value)}
                  placeholder="List live classes attended and practical files submitted..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Learning Outcomes Review Explanation
                </label>
                <textarea
                  required
                  rows={3}
                  value={refundOutcomeText}
                  onChange={(e) => setRefundOutcomeText(e.target.value)}
                  placeholder="Describe which modules did not meet expected outcomes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submittingRefund}
                className="w-full py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
              >
                {submittingRefund ? 'Submitting...' : 'Submit Guarantee Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
