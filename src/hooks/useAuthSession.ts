import { useState, useEffect, useCallback, useMemo } from 'react';
import { UserAccount, UserRole, ProjectRole, UserPermissions, DemoPersonaRole } from '../types';
import { api, setAuthToken } from '../services/api';
import { offlineStorage } from '../services/offlineStorage';
import { resolveDemoUserAccount } from '../utils/permissions';

export interface UseAuthSessionReturn {
  currentUser: UserAccount | null;
  activeSessionUser: UserAccount | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserAccount | null>>;
  allUsers: any[];
  setAllUsers: React.Dispatch<React.SetStateAction<any[]>>;
  isDemoMode: boolean;
  demoRole: DemoPersonaRole;
  enterDemoMode: (role?: DemoPersonaRole) => void;
  switchDemoRole: (role: DemoPersonaRole) => void;
  exitDemoMode: () => void;
  isGuestMode: boolean;
  setIsGuestMode: (val: boolean) => void;
  isMobileScreen: boolean;
  viewModeOverride: 'mobile' | 'desktop' | null;
  setViewModeOverride: (val: 'mobile' | 'desktop' | null) => void;
  isMobileMode: boolean;
  // Modals
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (val: boolean) => void;
  isSuperAdminModalOpen: boolean;
  setIsSuperAdminModalOpen: (val: boolean) => void;
  isPermissionsModalOpen: boolean;
  setIsPermissionsModalOpen: (val: boolean) => void;
  isProjectSelectorOpen: boolean;
  setIsProjectSelectorOpen: (val: boolean) => void;
  // Handlers
  handleLogin: (identifier: string, password?: string) => Promise<UserAccount>;
  handleRegisterLocalAccount: (data: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    phone?: string;
    role?: UserRole;
  }) => Promise<UserAccount>;
  handleFastSwitch: (userId: string) => Promise<UserAccount>;
  handleRegisterSuperAdmin: (data: Partial<UserAccount>) => Promise<UserAccount>;
  handleUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, ProjectRole>,
    managedProjectIds?: string[]
  ) => Promise<void>;
  handleUpdateProfile: (updates: Partial<UserAccount>) => Promise<void>;
  handleResetPin: (userId: string) => Promise<{ temporaryPin?: string; message?: string }>;
  handleLogout: () => Promise<void>;
}

export function useAuthSession(onDataRefresh?: () => Promise<void> | void): UseAuthSessionReturn {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoRole, setDemoRole] = useState<DemoPersonaRole>('SUPER_ADMIN');

  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [isProjectSelectorOpen, setIsProjectSelectorOpen] = useState(false);

  // Adaptive viewport
  const [isMobileScreen, setIsMobileScreen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth <= 768;
    }
    return false;
  });
  const [viewModeOverride, setViewModeOverride] = useState<'mobile' | 'desktop' | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileMode =
    viewModeOverride === 'mobile' ||
    (viewModeOverride !== 'desktop' && isMobileScreen);

  const activeSessionUser = useMemo<UserAccount | null>(() => {
    if (currentUser) return currentUser;
    if (isDemoMode) {
      return resolveDemoUserAccount(demoRole, allUsers || []);
    }
    return null;
  }, [currentUser, isDemoMode, demoRole, allUsers]);

  const enterDemoMode = useCallback((role: DemoPersonaRole = 'SUPER_ADMIN') => {
    setAuthToken(null);
    setCurrentUser(null);
    setDemoRole(role);
    setIsDemoMode(true);
    setViewModeOverride(null);
  }, []);

  const switchDemoRole = useCallback((role: DemoPersonaRole) => {
    setAuthToken(null);
    setCurrentUser(null);
    setDemoRole(role);
    setIsDemoMode(true);
    setViewModeOverride(null);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setViewModeOverride(null);
  }, []);

  const setIsGuestMode = useCallback((val: boolean) => {
    setIsDemoMode(val);
    if (!val) setViewModeOverride(null);
  }, []);

  const handleLogin = useCallback(async (identifier: string, password?: string) => {
    const res = await api.login(identifier, password);
    setCurrentUser(res.user);
    setIsDemoMode(false);
    setViewModeOverride(isMobileScreen ? null : 'desktop');
    if (onDataRefresh) await onDataRefresh();
    return res.user;
  }, [isMobileScreen, onDataRefresh]);

  const handleFastSwitch = useCallback(async (userId: string) => {
    const res = await api.switchUser(userId);
    setCurrentUser(res.user);
    setIsDemoMode(false);
    setViewModeOverride(isMobileScreen ? null : 'desktop');
    if (onDataRefresh) await onDataRefresh();
    return res.user;
  }, [isMobileScreen, onDataRefresh]);

  const handleRegisterSuperAdmin = useCallback(async (data: Partial<UserAccount>) => {
    const res = await api.registerSuperAdmin(data);
    setCurrentUser(res.user);
    setIsDemoMode(false);
    setViewModeOverride(isMobileScreen ? null : 'desktop');
    if (onDataRefresh) await onDataRefresh();
    return res.user;
  }, [isMobileScreen, onDataRefresh]);

  const handleRegisterLocalAccount = useCallback(async (data: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    phone?: string;
    role?: UserRole;
  }) => {
    const res = await api.registerLocalAccount(data);
    setCurrentUser(res.user);
    setAllUsers((prev) => [
      res.user,
      ...(prev || []).filter((u) => u.id !== res.user.id && u.email !== res.user.email),
    ]);
    setIsDemoMode(false);
    setViewModeOverride(isMobileScreen ? null : 'desktop');
    if (onDataRefresh) await onDataRefresh();
    return res.user;
  }, [isMobileScreen, onDataRefresh]);

  const handleUpdatePermissions = useCallback(async (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, ProjectRole>,
    managedProjectIds?: string[]
  ) => {
    const res = await api.updateUserPermissions(userId, role, permissions, projectRoles, managedProjectIds);
    if (res?.user) {
      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...res.user } : u)));
      setCurrentUser((prev) => (prev && prev.id === userId ? { ...prev, ...res.user } : prev));
    }
    if (onDataRefresh) await onDataRefresh();
  }, [onDataRefresh]);

  const handleUpdateProfile = useCallback(async (updates: Partial<UserAccount>) => {
    if (!currentUser) return;
    const res = await api.updateUserProfile(currentUser.id, updates);
    setCurrentUser(res.user);
    if (onDataRefresh) await onDataRefresh();
  }, [currentUser, onDataRefresh]);

  const handleResetPin = useCallback(async (userId: string) => {
    const res = await api.resetUserPin(userId);
    if (onDataRefresh) await onDataRefresh();
    return { temporaryPin: res?.temporaryPin, message: res?.message };
  }, [onDataRefresh]);

  const handleLogout = useCallback(async () => {
    try {
      await api.logout().catch(() => null);
    } finally {
      setAuthToken(null);
      setCurrentUser(null);
      setIsDemoMode(false);
      setViewModeOverride(null);
      await offlineStorage.clearSensitiveCache();
    }
  }, []);

  return {
    currentUser,
    activeSessionUser,
    setCurrentUser,
    allUsers,
    setAllUsers,
    isDemoMode,
    demoRole,
    enterDemoMode,
    switchDemoRole,
    exitDemoMode,
    isGuestMode: isDemoMode,
    setIsGuestMode,
    isMobileScreen,
    viewModeOverride,
    setViewModeOverride,
    isMobileMode,
    isLoginModalOpen,
    setIsLoginModalOpen,
    isSuperAdminModalOpen,
    setIsSuperAdminModalOpen,
    isPermissionsModalOpen,
    setIsPermissionsModalOpen,
    isProjectSelectorOpen,
    setIsProjectSelectorOpen,
    handleLogin,
    handleRegisterLocalAccount,
    handleFastSwitch,
    handleRegisterSuperAdmin,
    handleUpdatePermissions,
    handleUpdateProfile,
    handleResetPin,
    handleLogout,
  };
}
