export type RefundStatus =
  | 'submitted'
  | 'under_review'
  | 'more_info_required'
  | 'approved'
  | 'rejected'
  | 'refund_processed';

export interface RefundRequest {
  id: string;
  referenceNumber: string;
  userId: string;
  userName: string;
  packageId: string;
  packageName: string;
  amountPaid: number;
  learningOutcomesExplanation: string;
  practicalTasksCompletedSummary: string;
  status: RefundStatus;
  adminDecisionNotes?: string;
  rejectionReason?: string;
  submittedAt: string;
  updatedAt: string;
  processedAt?: string;
  history: Array<{
    status: RefundStatus;
    timestamp: string;
    changedBy: string;
    note: string;
  }>;
}

export function isEligibleForThreeMonthGuarantee(packageId: string): boolean {
  // Only the 3-Month comprehensive package qualifies for this specific guarantee
  return packageId === 'pkg-3-month';
}

export function canTransitionRefund(
  currentStatus: RefundStatus,
  targetStatus: RefundStatus
): boolean {
  const transitions: Record<RefundStatus, RefundStatus[]> = {
    submitted: ['under_review', 'rejected'],
    under_review: ['more_info_required', 'approved', 'rejected'],
    more_info_required: ['under_review', 'rejected'],
    approved: ['refund_processed', 'rejected'],
    rejected: [],
    refund_processed: []
  };

  return transitions[currentStatus]?.includes(targetStatus) ?? false;
}

export function updateRefundStatus(
  request: RefundRequest,
  newStatus: RefundStatus,
  actor: string,
  note: string
): RefundRequest {
  if (!canTransitionRefund(request.status, newStatus)) {
    throw new Error(`Invalid transition from '${request.status}' to '${newStatus}'`);
  }

  const now = new Date().toISOString();
  return {
    ...request,
    status: newStatus,
    updatedAt: now,
    processedAt: newStatus === 'refund_processed' ? now : request.processedAt,
    adminDecisionNotes: note || request.adminDecisionNotes,
    history: [
      ...request.history,
      {
        status: newStatus,
        timestamp: now,
        changedBy: actor,
        note
      }
    ]
  };
}
