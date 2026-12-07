import { Request, Response, NextFunction } from 'express';
import { store, projectContextStorage } from '../store';
import { verifyAuthToken } from '../security';
import { UserAccount, UserPermissions } from '../../src/types';
import { isUserSuperAdmin, resolveEffectiveProjectAccess } from '../../src/utils/permissions';

export interface AuthenticatedRequest extends Request {
  user?: UserAccount | null;
  userToken?: string | null;
  projectId?: string;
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

  req.user = null;
  next();
}

/**
 * Binds request-scoped target project ID via AsyncLocalStorage (`X-Project-Id` header or `?projectId=`).
 * For non-super-admins, guarantees default resolution stays inside projects the caller belongs to.
 */
export function projectContext(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const headerPid = typeof req.headers['x-project-id'] === 'string' ? req.headers['x-project-id'].trim() : '';
  const queryPid = typeof req.query.projectId === 'string' ? req.query.projectId.trim() : '';
  const candidate = headerPid || queryPid;

  const isValidCandidate = Boolean(candidate && store.projects.some((p) => p.id === candidate));
  let resolvedProjectId = isValidCandidate ? candidate : store.activeProjectId;

  if (req.user && !isUserSuperAdmin(req.user)) {
    const visibleProjects = store.getVisibleProjectsForUser(req.user);
    if (visibleProjects.length > 0 && !visibleProjects.some((p) => p.id === resolvedProjectId)) {
      if (!isValidCandidate) {
        resolvedProjectId = visibleProjects[0].id;
      }
    }
  }

  req.projectId = resolvedProjectId;
  projectContextStorage.run({ projectId: resolvedProjectId }, () => {
    next();
  });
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

function resolveTargetProjectId(req: AuthenticatedRequest): string {
  const headerPid = typeof req.headers['x-project-id'] === 'string' ? req.headers['x-project-id'].trim() : '';
  const paramProjectId =
    req.path.startsWith('/projects/') && typeof req.params?.id === 'string' ? req.params.id : '';
  return paramProjectId || headerPid || req.projectId || store.activeProjectId;
}

/**
 * Enforces that caller is authenticated AND belongs to the target project (or is SUPER_ADMIN)
 */
export function requireProjectRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: '인증이 필요합니다. 로그인 후 이용해 주세요.',
      code: 'UNAUTHORIZED',
    });
  }

  const targetProjectId = resolveTargetProjectId(req);
  if (!targetProjectId || !store.hasProjectMembership(req.user.id, targetProjectId)) {
    return res.status(403).json({
      error: '소속된 프로젝트가 아닙니다. 참여 코드로 합류한 후 열람할 수 있습니다.',
      code: 'FORBIDDEN_PROJECT_SCOPE',
    });
  }

  next();
}

/**
 * Enforces role-based and per-project scoped permission.
 * - SUPER_ADMIN passes all project checks globally.
 * - USER must hold PROJECT_ADMIN membership on the target project.
 */
export function requirePermission(permissionKey: keyof UserPermissions) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: '인증이 필요합니다. 로그인 후 다시 시도해 주세요.',
        code: 'UNAUTHORIZED',
      });
    }

    const targetProjectId = resolveTargetProjectId(req);
    const access = resolveEffectiveProjectAccess(
      req.user,
      targetProjectId,
      store.projectMemberships
    );

    if (access.isSuperAdmin) {
      return next();
    }

    if (access.permissions && access.permissions[permissionKey] === true) {
      return next();
    }

    if (permissionKey === 'canManageProjects') {
      return res.status(403).json({
        error: '프로젝트 생성·수정·복제·삭제는 최고 관리자(Super Admin)만 수행할 수 있습니다.',
        code: 'FORBIDDEN',
      });
    }

    if (!access.hasExplicitProjectScope) {
      return res.status(403).json({
        error: '선택한 프로젝트에 대한 관리자 권한이 없습니다. 참여 멤버는 열람 전용입니다.',
        code: 'FORBIDDEN_PROJECT_SCOPE',
      });
    }

    return res.status(403).json({
      error: `해당 작업을 수행할 권한(${permissionKey})이 없습니다. 최고 관리자에게 문의하세요.`,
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

  if (!isUserSuperAdmin(req.user)) {
    return res.status(403).json({
      error: '최고 관리자(Super Admin) 권한이 필요합니다.',
      code: 'FORBIDDEN',
    });
  }

  next();
}
