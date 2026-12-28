import crypto from 'crypto';
import { UserAccount } from '../src/types';

// Use configured AUTH_SECRET or generate an ephemeral per-process secret in memory
const TOKEN_SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN = 64;
const PBKDF2_DIGEST = 'sha512';

/**
 * Generates a cryptographically random 6-digit temporary PIN.
 */
export function generateTemporaryPin(): string {
  return String(crypto.randomInt(100000, 1000000));
}

/**
 * PBKDF2 Password Hashing (100,000 iterations, SHA-512)
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST).toString('hex');
  return `pbkdf2$${PBKDF2_ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('pbkdf2$')) return false;

  const parts = storedHash.split('$');
  let iterations = 10000;
  let salt = '';
  let originalHash = '';

  if (parts.length === 4) {
    iterations = Number(parts[1]);
    salt = parts[2];
    originalHash = parts[3];
    if (!Number.isInteger(iterations) || iterations < 10000 || !salt || !originalHash) {
      return false;
    }
  } else if (parts.length === 3) {
    // Support previously hashed 3-part PBKDF2 records without ever allowing plaintext
    salt = parts[1];
    originalHash = parts[2];
    if (!salt || !originalHash) return false;
  } else {
    return false;
  }

  const hash = crypto.pbkdf2Sync(password, salt, iterations, PBKDF2_KEYLEN, PBKDF2_DIGEST).toString('hex');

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
