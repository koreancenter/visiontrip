import { Request, Response, NextFunction } from 'express';
import { store } from '../store';
import { verifyAuthToken } from '../security';
import { UserAccount, UserPermissions } from '../../src/types';

export interface AuthenticatedRequest extends Request {
  user?: UserAccount | null;
  userToken?: string | null;
}

/**
 * Extracts and verifies authentication context from incoming request
 */
export function authContext(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  let token: string | null = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (typeof req.headers['x-auth-token'] === 'string') {
    token = req.headers['x-auth-token'].trim();
  }

  if (token) {
    const verified = verifyAuthToken(token);
    if (verified) {
      const user = store.users.find((u) => u.id === verified.userId);
      if (user) {
        req.user = user;
        req.userToken = token;
        return next();
      }
    }
  }

  // Graceful fallback: check x-user-id header or query userId for dev/demo switch
  const fallbackUserId = (req.headers['x-user-id'] as string) || (req.query.userId as string);
  if (fallbackUserId) {
    const matched = store.users.find((u) => u.id === fallbackUserId);
    if (matched) {
      req.user = matched;
      return next();
    }
  }

  // If no auth token provided, fallback to current super admin as guest/default during transition
  req.user = null;
  next();
}

/**
 * Enforces valid authentication
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: '인증이 필요합니다. 먼저 로그인해 주세요.',
      code: 'UNAUTHORIZED',
    });
  }
  next();
}

/**
 * Enforces role-based or specific user permission
 */
export function requirePermission(permissionKey: keyof UserPermissions) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // If not logged in, reject
    if (!req.user) {
      return res.status(401).json({
        error: '인증이 필요합니다. 로그인 후 다시 시도해 주세요.',
        code: 'UNAUTHORIZED',
      });
    }

    // Super Admin has master authority
    if (req.user.isSuperAdmin || req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    // Check specific permission
    if (req.user.permissions && req.user.permissions[permissionKey] === true) {
      return next();
    }

    return res.status(403).json({
      error: `해당 작업을 수행할 권한(${permissionKey})이 없습니다. 관리자에게 문의하세요.`,
      code: 'FORBIDDEN',
    });
  };
}

/**
 * Enforces Super Admin role
 */
export function requireSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: '인증이 필요합니다.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!req.user.isSuperAdmin && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      error: '최고 관리자(Super Admin) 권한이 필요합니다.',
      code: 'FORBIDDEN',
    });
  }

  next();
}
