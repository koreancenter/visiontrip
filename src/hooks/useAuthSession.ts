import { useState, useEffect, useCallback } from 'react';
import { UserAccount, UserRole, UserPermissions } from '../types';
import { api } from '../services/api';
import { offlineStorage } from '../services/offlineStorage';

export interface UseAuthSessionReturn {
  currentUser: UserAccount | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserAccount | null>>;
  allUsers: any[];
  setAllUsers: React.Dispatch<React.SetStateAction<any[]>>;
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
  handleLogin: (identifier: string, password?: string) => Promise<void>;
  handleFastSwitch: (userId: string) => Promise<void>;
  handleRegisterSuperAdmin: (data: Partial<UserAccount>) => Promise<void>;
  handleUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, UserRole>,
    managedProjectIds?: string[]
  ) => Promise<void>;
  handleUpdateProfile: (updates: Partial<UserAccount>) => Promise<void>;
  handleResetPin: (userId: string) => Promise<void>;
  handleLogout: () => Promise<void>;
}

export function useAuthSession(onDataRefresh?: () => Promise<void> | void): UseAuthSessionReturn {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isGuestMode, setIsGuestMode] = useState(false);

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

  const handleLogin = useCallback(async (identifier: string, password?: string) => {
    const res = await api.login(identifier, password);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    if (res.user.role === 'TEAM_MEMBER') {
      setViewModeOverride('mobile');
    } else if (!isMobileScreen) {
      setViewModeOverride('desktop');
    }
    if (onDataRefresh) await onDataRefresh();
  }, [isMobileScreen, onDataRefresh]);

  const handleFastSwitch = useCallback(async (userId: string) => {
    const res = await api.switchUser(userId);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    if (res.user.role === 'TEAM_MEMBER') {
      setViewModeOverride('mobile');
    } else if (!isMobileScreen) {
      setViewModeOverride('desktop');
    }
    if (onDataRefresh) await onDataRefresh();
  }, [isMobileScreen, onDataRefresh]);

  const handleRegisterSuperAdmin = useCallback(async (data: Partial<UserAccount>) => {
    const res = await api.registerSuperAdmin(data);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    if (onDataRefresh) await onDataRefresh();
  }, [onDataRefresh]);

  const handleUpdatePermissions = useCallback(async (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, UserRole>,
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
    await api.resetUserPin(userId);
    if (onDataRefresh) await onDataRefresh();
  }, [onDataRefresh]);

  const handleLogout = useCallback(async () => {
    try {
      await api.logout().catch(() => null);
    } finally {
      setCurrentUser(null);
      setIsGuestMode(false);
      setViewModeOverride(null);
      await offlineStorage.delete(offlineStorage.KEYS.CURRENT_USER);
    }
  }, []);

  return {
    currentUser,
    setCurrentUser,
    allUsers,
    setAllUsers,
    isGuestMode,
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
    handleFastSwitch,
    handleRegisterSuperAdmin,
    handleUpdatePermissions,
    handleUpdateProfile,
    handleResetPin,
    handleLogout,
  };
}
