import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransitionPayment,
  hasActiveEntitlement,
  createEntitlementFromVerification,
  OFFICIAL_BANK_CONFIG
} from './paymentWorkflow.ts';
import type { PaymentTransaction, CourseEntitlement } from './paymentWorkflow.ts';

test('OFFICIAL_BANK_CONFIG contains correct CRDB account information', () => {
  assert.equal(OFFICIAL_BANK_CONFIG.bankName, 'CRDB Bank');
  assert.equal(OFFICIAL_BANK_CONFIG.accountNumber, '0152955268300');
  assert.equal(OFFICIAL_BANK_CONFIG.accountHolder, 'Ivan John Mwalongo');
  assert.equal(OFFICIAL_BANK_CONFIG.currency, 'TZS');
});

test('Payment state transition rules enforce valid progression', () => {
  assert.equal(canTransitionPayment('pending', 'pending_verification'), true);
  assert.equal(canTransitionPayment('pending_verification', 'verified'), true);
  assert.equal(canTransitionPayment('pending_verification', 'rejected'), true);
  // Cannot jump straight from pending to verified without verification step
  assert.equal(canTransitionPayment('pending', 'verified'), false);
  // Cancelled or processed refunds cannot transition to active
  assert.equal(canTransitionPayment('cancelled', 'verified'), false);
  assert.equal(canTransitionPayment('refund_processed', 'verified'), false);
});

test('Security Invariant: Pending payments DO NOT grant access', () => {
  const entitlements: CourseEntitlement[] = [];
  assert.equal(hasActiveEntitlement('pkg-3-month', entitlements), false);
});

test('Security Invariant: Expired or revoked entitlements do not grant access', () => {
  const pastDate = new Date(Date.now() - 100000).toISOString();
  const futureDate = new Date(Date.now() + 1000000).toISOString();

  const expiredEnt: CourseEntitlement = {
    id: 'ent-1',
    userId: 'user-1',
    packageId: 'pkg-3-month',
    status: 'active',
    grantedAt: pastDate,
    expiresAt: pastDate,
    verifiedTransactionId: 'tx-1'
  };

  const revokedEnt: CourseEntitlement = {
    id: 'ent-2',
    userId: 'user-1',
    packageId: 'pkg-3-month',
    status: 'revoked',
    grantedAt: pastDate,
    expiresAt: futureDate,
    verifiedTransactionId: 'tx-2'
  };

  assert.equal(hasActiveEntitlement('pkg-3-month', [expiredEnt]), false);
  assert.equal(hasActiveEntitlement('pkg-3-month', [revokedEnt]), false);
});

test('Valid verified entitlement grants access', () => {
  const futureDate = new Date(Date.now() + 86400000 * 30).toISOString();
  const activeEnt: CourseEntitlement = {
    id: 'ent-3',
    userId: 'user-1',
    packageId: 'pkg-3-month',
    status: 'active',
    grantedAt: new Date().toISOString(),
    expiresAt: futureDate,
    verifiedTransactionId: 'tx-3'
  };

  assert.equal(hasActiveEntitlement('pkg-3-month', [activeEnt]), true);
  // Does not grant access to unpurchased package
  assert.equal(hasActiveEntitlement('pkg-6-month', [activeEnt]), false);
});

test('createEntitlementFromVerification creates active entitlement and updates transaction', () => {
  const tx: PaymentTransaction = {
    id: 'tx-101',
    referenceNumber: 'DROZ-CRDB-TEST-1',
    userId: 'user-juma',
    userName: 'Juma Ally',
    packageId: 'pkg-3-month',
    packageName: '3 Months Training',
    amount: 120000,
    status: 'pending_verification',
    paymentMethod: 'Bank Transfer',
    bankTransactionRef: 'CRDB-REF-9921',
    createdAt: new Date().toISOString()
  };

  const result = createEntitlementFromVerification(tx, 'Admin Droz', 3);
  assert.equal(result.transaction.status, 'verified');
  assert.equal(result.transaction.verifiedBy, 'Admin Droz');
  assert.equal(result.entitlement.userId, 'user-juma');
  assert.equal(result.entitlement.packageId, 'pkg-3-month');
  assert.equal(result.entitlement.status, 'active');
  assert.ok(result.entitlement.expiresAt > result.entitlement.grantedAt);
});
