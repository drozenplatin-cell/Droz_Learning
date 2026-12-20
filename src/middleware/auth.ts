import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users, type UserRoleDb } from '../db/schema.ts';

// Process-scoped cryptographic signing key with env override (fallback never stored on disk)
const SESSION_SECRET =
  process.env['SESSION_SECRET'] || crypto.randomBytes(32).toString('hex');

export const SUPER_ADMIN_EMAILS = ['drozenplatin@gmail.com'];

export interface AuthenticatedUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: UserRoleDb;
  country: string;
  preferredLanguage: string;
  educationLevel: string;
  institutionName: string;
  programmeName: string;
  academicYear: string;
  avatarUrl: string | null;
  weeklyGoalHours: number;
  studiedMinutesThisWeek: number;
  streakDays: number;
  emailVerified: boolean;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface CustomTokenPayload {
  uid: string;
  email: string;
  exp: number;
}

export function signSessionToken(uid: string, email: string): string {
  const payload: CustomTokenPayload = {
    uid,
    email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `droz.${encoded}.${sig}`;
}

export function verifySessionToken(token: string): CustomTokenPayload | null {
  if (!token.startsWith('droz.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as CustomTokenPayload;
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function resolveBearerUser(
  authHeader: string | undefined,
): Promise<AuthenticatedUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  // 1. Custom scrypt-verified HMAC Bearer session token
  if (token.startsWith('droz.')) {
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, payload.uid))
      .limit(1);
    const found = rows[0];
    if (!found) return null;
    if (
      SUPER_ADMIN_EMAILS.includes(found.email.toLowerCase()) &&
      found.role !== 'super_admin'
    ) {
      const updated = await db
        .update(users)
        .set({ role: 'super_admin', emailVerified: true })
        .where(eq(users.id, found.id))
        .returning();
      return updated[0] as AuthenticatedUser;
    }
    return found as AuthenticatedUser;
  }

  // 2. Firebase ID token verification
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email ?? `${decoded.uid}@droz.local`).toLowerCase();
    const isOwner = SUPER_ADMIN_EMAILS.includes(email);
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, decoded.uid))
      .limit(1);

    if (existing[0]) {
      if (isOwner && existing[0].role !== 'super_admin') {
        const updated = await db
          .update(users)
          .set({ role: 'super_admin', emailVerified: true })
          .where(eq(users.id, existing[0].id))
          .returning();
        return updated[0] as AuthenticatedUser;
      }
      return existing[0] as AuthenticatedUser;
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email,
        fullName: decoded.name || email.split('@')[0] || 'Droz Learner',
        role: isOwner ? 'super_admin' : 'student',
        emailVerified: Boolean(decoded.email_verified ?? true),
        avatarUrl: decoded.picture || null,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          uid: decoded.uid,
          emailVerified: true,
          ...(isOwner ? { role: 'super_admin' as UserRoleDb } : {}),
        },
      })
      .returning();

    return inserted[0] as AuthenticatedUser;
  } catch (err) {
    console.error('Token verification failed:', err);
    return null;
  }
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await resolveBearerUser(req.headers.authorization);
    if (user) {
      req.authUser = user;
    }
  } catch (err) {
    console.error('Optional auth lookup error:', err);
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await resolveBearerUser(req.headers.authorization);
    if (!user) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('Auth verification error:', err);
    res.status(401).json({ error: 'Unauthorized session.' });
  }
};

export const requireRole = (allowedRoles: UserRoleDb[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
};
