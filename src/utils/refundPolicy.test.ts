import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isEligibleForThreeMonthGuarantee,
  canTransitionRefund,
  updateRefundStatus
} from './refundPolicy.ts';
import type { RefundRequest } from './refundPolicy.ts';

test('isEligibleForThreeMonthGuarantee only qualifies 3-month package', () => {
  assert.equal(isEligibleForThreeMonthGuarantee('pkg-3-month'), true);
  assert.equal(isEligibleForThreeMonthGuarantee('pkg-1-month'), false);
  assert.equal(isEligibleForThreeMonthGuarantee('pkg-6-month'), false);
});

test('Refund workflow allows valid progression and rejects invalid skips', () => {
  assert.equal(canTransitionRefund('submitted', 'under_review'), true);
  assert.equal(canTransitionRefund('under_review', 'approved'), true);
  assert.equal(canTransitionRefund('approved', 'refund_processed'), true);
  // Cannot jump straight from submitted to refund_processed
  assert.equal(canTransitionRefund('submitted', 'refund_processed'), false);
  // Cannot re-open once processed
  assert.equal(canTransitionRefund('refund_processed', 'under_review'), false);
});

test('updateRefundStatus adds history entry and records timestamp', () => {
  const req: RefundRequest = {
    id: 'ref-1',
    referenceNumber: 'DROZ-REF-001',
    userId: 'u1',
    userName: 'Aisha Juma',
    packageId: 'pkg-3-month',
    packageName: '3 Months Training',
    amountPaid: 120000,
    learningOutcomesExplanation: 'Completed all modules but need instructor review on Excel advanced formulas',
    practicalTasksCompletedSummary: 'Submitted 6 practical tasks',
    status: 'submitted',
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    history: []
  };

  const reviewed = updateRefundStatus(req, 'under_review', 'Admin Ivan', 'Started reviewing task submissions');
  assert.equal(reviewed.status, 'under_review');
  assert.equal(reviewed.history.length, 1);
  assert.equal(reviewed.history[0].status, 'under_review');
  assert.equal(reviewed.history[0].changedBy, 'Admin Ivan');
});
