import React, { useState } from 'react';
import { ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import { RefundRequest } from '../../utils/refundPolicy.ts';

interface RefundRequestModalProps {
  onClose: () => void;
  onSubmit: (request: RefundRequest) => void;
  currentUserId: string;
  currentUserName: string;
}

export const RefundRequestModal: React.FC<RefundRequestModalProps> = ({
  onClose,
  onSubmit,
  currentUserId,
  currentUserName
}) => {
  const [outcomesExplanation, setOutcomesExplanation] = useState('');
  const [tasksSummary, setTasksSummary] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [refNum, setRefNum] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outcomesExplanation.trim()) return;

    const generatedRef = `DROZ-REF-${Date.now().toString(36).toUpperCase()}`;
    const newRequest: RefundRequest = {
      id: `ref-${Date.now()}`,
      referenceNumber: generatedRef,
      userId: currentUserId,
      userName: currentUserName,
      packageId: 'pkg-3-month',
      packageName: '3 Months Comprehensive Training',
      amountPaid: 120000,
      learningOutcomesExplanation: outcomesExplanation.trim(),
      practicalTasksCompletedSummary: tasksSummary.trim() || 'Completed required coursework',
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: [
        {
          status: 'submitted',
          timestamp: new Date().toISOString(),
          changedBy: currentUserName,
          note: 'Refund request submitted under 3-Month Guarantee terms'
        }
      ]
    };

    onSubmit(newRequest);
    setRefNum(generatedRef);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1D63ED] dark:text-sky-400" />
            <h3 className="font-bold text-base text-[#0B1E47] dark:text-white">
              3-Month Guarantee Refund Request
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 dark:hover:text-white"
            aria-label="Close refund modal"
          >
            ✕
          </button>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-slate-700 dark:text-slate-300 space-y-1">
              <span className="font-bold text-[#1D63ED] dark:text-sky-400 block">Guarantee Terms</span>
              <p>
                Applies to the 3-Month Computer Academy package (TZS 120,000) when coursework and attendance were completed but stated outcomes were not attained.
              </p>
            </div>

            <div>
              <label className="font-semibold block mb-1">Learner Name</label>
              <input
                type="text"
                disabled
                value={currentUserName}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">
                Learning Outcomes Missed (Please explain) *
              </label>
              <textarea
                required
                rows={3}
                value={outcomesExplanation}
                onChange={e => setOutcomesExplanation(e.target.value)}
                placeholder="Describe which computer skills were not achieved and any special circumstances..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">Practical Exercises Completed</label>
              <textarea
                rows={2}
                value={tasksSummary}
                onChange={e => setTasksSummary(e.target.value)}
                placeholder="List Word, Excel, PowerPoint, or Email tasks completed..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Request</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-[#0B1E47] dark:text-white">
              Refund Request Submitted
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
              Recorded under reference <strong className="font-mono text-[#1D63ED]">{refNum}</strong>. An administrator will review your coursework and reply within 3 business days.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[#0B1E47] text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
