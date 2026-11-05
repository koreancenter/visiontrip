import crypto from 'crypto';
import { UserAccount } from '../src/types';

const TOKEN_SECRET = process.env.AUTH_SECRET || 'kwave-mission-ultra-luxury-token-secret-2026';

/**
 * PBKDF2 Password Hashing
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `pbkdf2$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) return false;

  // Support legacy plain text during initial runtime migration
  if (!storedHash.startsWith('pbkdf2$')) {
    return password === storedHash;
  }

  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;

  const [, salt, originalHash] = parts;
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');

  const bufOriginal = Buffer.from(originalHash, 'hex');
  const bufCurrent = Buffer.from(hash, 'hex');

  if (bufOriginal.length !== bufCurrent.length) return false;
  return crypto.timingSafeEqual(bufOriginal, bufCurrent);
}

export interface TokenPayload {
  userId: string;
  role: string;
  isSuperAdmin: boolean;
  exp: number;
}

/**
 * Lightweight, cryptographic HMAC-SHA256 Token
 */
export function generateAuthToken(user: UserAccount): string {
  const payload: TokenPayload = {
    userId: user.id,
    role: user.role,
    isSuperAdmin: Boolean(user.isSuperAdmin || user.role === 'SUPER_ADMIN'),
    exp: Date.now() + 14 * 24 * 60 * 60 * 1000, // 14 days validity
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = crypto.createHmac('sha256', TOKEN_SECRET).update(encodedPayload).digest('base64url');

  const bufProvided = Buffer.from(providedSignature);
  const bufExpected = Buffer.from(expectedSignature);

  if (bufProvided.length !== bufExpected.length) return null;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

  try {
    const payloadJson = Buffer.from(encodedPayload, 'base64url').toString('utf-8');
    const payload: TokenPayload = JSON.parse(payloadJson);

    if (Date.now() > payload.exp) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Sanitizes a UserAccount object, strictly stripping the password before sending over API
 */
export function sanitizeUser<T extends Partial<UserAccount>>(user: T): Omit<T, 'password'> {
  const copy = { ...user };
  delete copy.password;
  return copy;
}
