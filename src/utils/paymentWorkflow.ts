export type PaymentStatus =
  | 'pending'
  | 'pending_verification'
  | 'verified'
  | 'rejected'
  | 'failed'
  | 'cancelled'
  | 'refund_requested'
  | 'refund_approved'
  | 'refund_processed';

export interface BankConfig {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  businessRole: string;
  currency: string;
  notes: string;
}

export const OFFICIAL_BANK_CONFIG: BankConfig = {
  bankName: 'CRDB Bank',
  accountNumber: '0152955268300',
  accountHolder: 'Ivan John Mwalongo',
  businessRole: 'Manager of Computer Course in Droz Learning',
  currency: 'TZS',
  notes: 'Deposit or transfer directly via SimBanking, Branch, or Bank Agent (Wakala).'
};

export interface PaymentTransaction {
  id: string;
  referenceNumber: string;
  userId: string;
  userName: string;
  packageId: string;
  packageName: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: 'Bank Transfer' | 'SimBanking' | 'CRDB Wakala';
  bankTransactionRef?: string;
  receiptUrl?: string;
  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
}

export interface CourseEntitlement {
  id: string;
  userId: string;
  packageId: string;
  status: 'active' | 'expired' | 'revoked';
  grantedAt: string;
  expiresAt: string;
  verifiedTransactionId: string;
}

export function generatePaymentReference(prefix: string = 'DROZ-CRDB'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${timestamp}-${randomSuffix}`;
}

export function canTransitionPayment(
  currentStatus: PaymentStatus,
  targetStatus: PaymentStatus
): boolean {
  const allowedTransitions: Record<PaymentStatus, PaymentStatus[]> = {
    pending: ['pending_verification', 'cancelled', 'failed'],
    pending_verification: ['verified', 'rejected', 'failed', 'cancelled'],
    verified: ['refund_requested', 'cancelled'],
    rejected: ['pending_verification', 'cancelled'], // User can resubmit reference with corrected details
    failed: ['pending_verification', 'cancelled'],
    cancelled: [],
    refund_requested: ['refund_approved', 'rejected'],
    refund_approved: ['refund_processed'],
    refund_processed: []
  };

  return allowedTransitions[currentStatus]?.includes(targetStatus) ?? false;
}

/**
 * Checks whether the user has active verified entitlement for a package or class.
 * CRITICAL SECURITY INVARIANT: Unverified or pending payments NEVER grant access.
 */
export function hasActiveEntitlement(
  packageId: string,
  userEntitlements: CourseEntitlement[]
): boolean {
  if (!userEntitlements || userEntitlements.length === 0) return false;

  const now = new Date().toISOString();
  return userEntitlements.some(
    ent => ent.packageId === packageId && ent.status === 'active' && ent.expiresAt > now
  );
}

/**
 * Verifies a pending transaction and constructs the granted entitlement.
 * Only callable by authorized administrator or verification logic.
 */
export function createEntitlementFromVerification(
  transaction: PaymentTransaction,
  verifierName: string,
  durationMonths: number
): { transaction: PaymentTransaction; entitlement: CourseEntitlement } {
  if (transaction.status !== 'pending_verification') {
    throw new Error(`Cannot verify transaction in '${transaction.status}' state`);
  }

  const now = new Date();
  const expirationDate = new Date(now);
  expirationDate.setMonth(expirationDate.getMonth() + durationMonths);

  const updatedTransaction: PaymentTransaction = {
    ...transaction,
    status: 'verified',
    verifiedAt: now.toISOString(),
    verifiedBy: verifierName
  };

  const entitlement: CourseEntitlement = {
    id: `ent-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: transaction.userId,
    packageId: transaction.packageId,
    status: 'active',
    grantedAt: now.toISOString(),
    expiresAt: expirationDate.toISOString(),
    verifiedTransactionId: transaction.id
  };

  return { transaction: updatedTransaction, entitlement };
}
