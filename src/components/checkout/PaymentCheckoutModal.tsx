import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import {
  OFFICIAL_BANK_CONFIG,
  generatePaymentReference,
  PaymentTransaction
} from '../../utils/paymentWorkflow.ts';
import { DEFAULT_ACADEMY_PACKAGES, formatTZS, getPackageById } from '../../utils/pricing.ts';

interface PaymentCheckoutModalProps {
  packageId: string;
  onClose: () => void;
  onSubmitPayment: (transaction: PaymentTransaction) => void;
  currentUserId: string;
  currentUserName: string;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  packageId,
  onClose,
  onSubmitPayment,
  currentUserId,
  currentUserName
}) => {
  const selectedPkg = getPackageById(packageId) || DEFAULT_ACADEMY_PACKAGES[1];

  const [step, setStep] = useState<'instructions' | 'submit_receipt' | 'completed'>('instructions');
  const [internalRef] = useState(() => generatePaymentReference());
  const [bankRefInput, setBankRefInput] = useState('');
  const [depositorName, setDepositorName] = useState(currentUserName);
  const [depositorPhone, setDepositorPhone] = useState('');
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopy = (text: string, type: 'acc' | 'ref') => {
    navigator.clipboard?.writeText(text);
    if (type === 'acc') {
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } else {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankRefInput.trim()) {
      setErrorMsg('Please enter your CRDB bank transaction reference or slip number.');
      return;
    }

    const newTransaction: PaymentTransaction = {
      id: `tx-${Date.now()}`,
      referenceNumber: internalRef,
      userId: currentUserId,
      userName: depositorName || currentUserName,
      packageId: selectedPkg.id,
      packageName: selectedPkg.name,
      amount: selectedPkg.totalFee,
      status: 'pending_verification',
      paymentMethod: 'Bank Transfer',
      bankTransactionRef: bankRefInput.trim(),
      createdAt: new Date().toISOString()
    };

    onSubmitPayment(newTransaction);
    setStep('completed');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>Computer Academy</span>
              <span>&gt;</span>
              <span className="text-[#1D63ED] dark:text-sky-400 font-bold">Payment / Checkout</span>
            </div>
            <h2 className="text-xl font-black text-[#0B1E47] dark:text-white mt-1">
              Enrollment Payment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'instructions' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: Payment Details */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Payment Summary
                </span>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Package:</span>
                    <span className="font-bold text-[#0B1E47] dark:text-white text-right">
                      {selectedPkg.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Duration:</span>
                    <span className="font-bold">{selectedPkg.durationMonths} Months</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Total Fee:</span>
                    <span className="font-black text-[#1D63ED] dark:text-amber-400 text-sm tabular-nums">
                      {formatTZS(selectedPkg.totalFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Method:</span>
                    <span className="font-semibold">CRDB Bank Transfer</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">
                    Order Reference
                  </span>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <code className="text-xs font-mono font-bold text-[#0B1E47] dark:text-amber-300">
                      {internalRef}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(internalRef, 'ref')}
                      className="text-slate-400 hover:text-[#1D63ED] p-1"
                      aria-label="Copy order reference"
                    >
                      {copiedRef ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Official CRDB Account */}
              <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                    Bank Instructions
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white font-extrabold text-[10px] tracking-wider">
                    CRDB BANK
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Bank Name</span>
                    <span className="font-bold text-[#0B1E47] dark:text-white">
                      {OFFICIAL_BANK_CONFIG.bankName}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Account Holder</span>
                    <span className="font-bold text-[#0B1E47] dark:text-white">
                      {OFFICIAL_BANK_CONFIG.accountHolder}
                    </span>
                    <span className="text-[10px] text-slate-600 dark:text-slate-400 block">
                      {OFFICIAL_BANK_CONFIG.businessRole}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Account Number</span>
                    <div className="flex items-center justify-between p-2 mt-0.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/30">
                      <code className="text-sm font-mono font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {OFFICIAL_BANK_CONFIG.accountNumber}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(OFFICIAL_BANK_CONFIG.accountNumber, 'acc')}
                        className="text-emerald-700 dark:text-emerald-400 p-1"
                        aria-label="Copy CRDB account number"
                      >
                        {copiedAcc ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                  Pay via CRDB SimBanking, Wakala, or counter deposit, then submit your bank reference.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Manual administrator verification protects every enrollment.</span>
              </span>

              <button
                type="button"
                onClick={() => setStep('submit_receipt')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <span>I have made the payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 'submit_receipt' && (
          <form onSubmit={handleConfirmSubmit} className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#1D63ED] dark:text-sky-400" />
              <span>
                Enter your CRDB bank reference or Wakala slip ID. Your course entitlement activates only after administrator verification.
              </span>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-xs text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">
                  CRDB Bank Transaction Reference / Wakala Receipt No. *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CRDB-TZS-8910245 or Wakala Slip Number"
                  value={bankRefInput}
                  onChange={e => setBankRefInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Depositor Name</label>
                  <input
                    type="text"
                    value={depositorName}
                    onChange={e => setDepositorName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    placeholder="e.g. 0712345678"
                    value={depositorPhone}
                    onChange={e => setDepositorPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('instructions')}
                className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                ← Back to Instructions
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs shadow-sm"
              >
                Submit Payment for Verification
              </button>
            </div>
          </form>
        )}

        {step === 'completed' && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-[#0B1E47] dark:text-white">
              Payment Submitted for Verification
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              Your payment record has been created with status{' '}
              <strong className="text-amber-600 dark:text-amber-400">Pending Verification</strong>.
              Reference: <code className="font-mono font-bold">{internalRef}</code>.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-left text-xs space-y-1.5 max-w-md mx-auto">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Security Verification Rule</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Premium access activates only after manual confirmation against the CRDB statement. You will receive an instant in-app notification once verified.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#0B1E47] text-white font-bold text-xs"
            >
              Return to Droz Learning
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
