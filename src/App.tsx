import { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import {
  MainTabType,
  UserAccount,
  UserPermissions,
  AppStage,
  DemoPersonaRole,
} from './types';
import { useAuthSession } from './hooks/useAuthSession';
import { useVisionTripData } from './hooks/useVisionTripData';
import { useSecurityCamouflage } from './context/SecurityCamouflageContext';

import { Header } from './components/Header';
import { DemoSandboxBanner } from './components/DemoSandboxBanner';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';
import { ProjectSelectorModal } from './components/ProjectSelectorModal';
import { JoinProjectModal } from './components/JoinProjectModal';
import { LoginModal } from './components/LoginModal';
import { SuperAdminRegisterModal } from './components/SuperAdminRegisterModal';
import { PermissionsManageModal } from './components/PermissionsManageModal';
import { IntroPageId } from './components/ViTAFooter';
import { ViTALayout } from './components/ViTALayout';
import { WorkspaceContentSkeleton, GateViewSkeleton } from './components/WorkspaceSkeleton';

// Route & Stage Code Splitting (Mobile 3G/4G bundle size & battery optimization)
const IntroScreen = lazy(() =>
  import('./components/IntroScreen').then((m) => ({ default: m.IntroScreen }))
);
const LoginView = lazy(() =>
  import('./components/auth/LoginView').then((m) => ({ default: m.LoginView }))
);
const ViTALandingView = lazy(() =>
  import('./components/ViTALandingView').then((m) => ({ default: m.ViTALandingView }))
);
const ProjectDashboardView = lazy(() =>
  import('./components/ProjectDashboardView').then((m) => ({ default: m.ProjectDashboardView }))
);
const MyPageView = lazy(() =>
  import('./components/MyPageView').then((m) => ({ default: m.MyPageView }))
);
const SuperAdminView = lazy(() =>
  import('./components/SuperAdminView').then((m) => ({ default: m.SuperAdminView }))
);
const ScheduleView = lazy(() =>
  import('./components/ScheduleView').then((m) => ({ default: m.ScheduleView }))
);
const DocumentsView = lazy(() =>
  import('./components/DocumentsView').then((m) => ({ default: m.DocumentsView }))
);
const AttendeesView = lazy(() =>
  import('./components/AttendeesView').then((m) => ({ default: m.AttendeesView }))
);
const AccommodationsView = lazy(() =>
  import('./components/AccommodationsView').then((m) => ({ default: m.AccommodationsView }))
);
const VehiclesView = lazy(() =>
  import('./components/VehiclesView').then((m) => ({ default: m.VehiclesView }))
);
const VenuesView = lazy(() =>
  import('./components/VenuesView').then((m) => ({ default: m.VenuesView }))
);
const VendorsView = lazy(() =>
  import('./components/VendorsView').then((m) => ({ default: m.VendorsView }))
);
const TasksView = lazy(() =>
  import('./components/TasksView').then((m) => ({ default: m.TasksView }))
);
const BudgetView = lazy(() =>
  import('./components/BudgetView').then((m) => ({ default: m.BudgetView }))
);
const MobileConciergeView = lazy(() =>
  import('./components/mobile/MobileConciergeView').then((m) => ({
    default: m.MobileConciergeView,
  }))
);
import {
  resolveEffectiveProjectAccess,
  getVisibleProjectsForUser,
  isUserSuperAdmin,
  SHORT_ROLE_LABELS,
  getDefaultTabForRole,
  resolveDemoUserAccount,
} from './utils/permissions';

const TAB_PERMISSION_REQUIREMENTS: Partial<
  Record<MainTabType, { key: keyof UserPermissions; label: string }>
> = {
  schedule: { key: 'canManageSchedules', label: '사역 일정' },
  documents: { key: 'canManageDocuments', label: '선교 문서·안전' },
  attendees: { key: 'canManageMembers', label: '선교 팀원' },
  accommodations: { key: 'canManageAccommodations', label: '숙소·선교관' },
  vehicles: { key: 'canManageVehicles', label: '이동·수송 차량' },
  venues: { key: 'canManageVenues', label: '선교지·사역지' },
  vendors: { key: 'canManageVendors', label: '동역자·협력선교사' },
  tasks: { key: 'canManageTasks', label: '준비 과제·물품' },
  budget: { key: 'canManageFinances', label: '선교 재정' },
};

export default function App() {
  const { mask } = useSecurityCamouflage();

  // Layer 1 (Public Developer Product & Policy Portal) vs Layer 2 (Auth -> 3-Role App Workspace)
  const [appStage, setAppStage] = useState<AppStage>('portal');
  const [portalPage, setPortalPage] = useState<IntroPageId>('overview');
  const [portalReturnStage, setPortalReturnStage] = useState<AppStage | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [loginInitialMode, setLoginInitialMode] = useState<'login' | 'register'>('login');
  const [currentTab, setCurrentTab] = useState<MainTabType>('dashboard');

  // Top-nav project action & join modal state
  const [triggerCreateProject, setTriggerCreateProject] = useState(false);
  const [isJoinProjectModalOpen, setIsJoinProjectModalOpen] = useState(false);

  // Global unsaved changes state across tab switching
  const [isDirty, setIsDirty] = useState(false);
  const saveFnRef = useRef<(() => Promise<void> | void) | null>(null);
  const [pendingTab, setPendingTab] = useState<MainTabType | null>(null);
  const hasAppliedInitialRoleRouteRef = useRef(false);

  const handleDirtyChange = useCallback(
    (dirty: boolean, saveFn?: () => Promise<void> | void) => {
      saveFnRef.current = dirty && saveFn ? saveFn : null;
      setIsDirty((prev) => (prev !== dirty ? dirty : prev));
    },
    []
  );

  // Authentication & Session Domain Hook
  const auth = useAuthSession();
  const { setCurrentUser, setAllUsers } = auth;

  const handleUserHydrated = useCallback(
    (user: UserAccount | null, users: any[]) => {
      if (users && users.length > 0) setAllUsers(users);
      if (user) {
        setCurrentUser(user);
        if (!hasAppliedInitialRoleRouteRef.current) {
          hasAppliedInitialRoleRouteRef.current = true;
          const isManager =
            !isUserSuperAdmin(user) &&
            (Object.values(user.projectRoles || {}).includes('PROJECT_ADMIN') ||
              (user.managedProjectIds || []).length > 0);
          setCurrentTab(
            isUserSuperAdmin(user)
              ? 'permissions'
              : isManager
              ? 'dashboard'
              : getDefaultTabForRole(user.role)
          );
          setAppStage('app');
        }
      }
    },
    [setCurrentUser, setAllUsers]
  );

  // Mission Trip Data & Optimistic Sync Hook
  const data = useVisionTripData(handleUserHydrated, auth.isMobileScreen);

  const sessionUser = auth.activeSessionUser;
  const isDemoSession = auth.isDemoMode && !auth.currentUser;

  // 2-Tier Global + Project-Scoped Visibility
  const visibleProjects = useMemo(
    () =>
      getVisibleProjectsForUser(
        sessionUser,
        data.projects || [],
        data.projectMemberships || []
      ),
    [sessionUser, data.projects, data.projectMemberships]
  );

  const visibleProjectIds = useMemo(
    () => new Set(visibleProjects.map((p) => p.id)),
    [visibleProjects]
  );

  const visibleCalendar = useMemo(
    () =>
      (data.allProjectsCalendar || []).filter((entry) =>
        visibleProjectIds.has(entry.project.id)
      ),
    [data.allProjectsCalendar, visibleProjectIds]
  );

  const effectiveProjectId = useMemo(() => {
    if (visibleProjects.some((p) => p?.id === data.activeProjectId)) {
      return data.activeProjectId;
    }
    return visibleProjects[0]?.id || null;
  }, [visibleProjects, data.activeProjectId]);

  const activeProject = useMemo(
    () => visibleProjects.find((p) => p?.id === effectiveProjectId) || null,
    [visibleProjects, effectiveProjectId]
  );

  // Project-scoped effective RBAC resolution for current session user + active project
  const effectiveAccess = useMemo(
    () =>
      resolveEffectiveProjectAccess(
        sessionUser,
        effectiveProjectId,
        data.projectMemberships
      ),
    [sessionUser, effectiveProjectId, data.projectMemberships]
  );

  const canJoinViaCode = Boolean(sessionUser && !isUserSuperAdmin(sessionUser));

  // Auto-activate first visible project if current activeProjectId is outside user's scope
  useEffect(() => {
    if (
      visibleProjects.length > 0 &&
      data.activeProjectId &&
      !visibleProjects.some((p) => p?.id === data.activeProjectId)
    ) {
      data.handleActivateProject(visibleProjects[0].id);
    }
  }, [visibleProjects, data.activeProjectId, data.handleActivateProject]);

  const MEMBER_RESTRICTED_TABS = useMemo<Set<MainTabType>>(
    () =>
      new Set<MainTabType>([
        'permissions',
        'dashboard',
        'budget',
        'accommodations',
        'vehicles',
        'venues',
        'vendors',
        'tasks',
      ]),
    []
  );

  // Enforce strict role-scoped routes:
  // - SUPER_ADMIN: unified onto 'permissions' (통합 콘솔); no standalone 'dashboard', 'landing', or 'mypage'.
  // - Non-SUPER_ADMIN: never allowed on 'permissions'.
  // - MEMBER: restricted to participant tabs only.
  useEffect(() => {
    if (!sessionUser) return;
    if (
      effectiveAccess.isSuperAdmin &&
      (currentTab === 'dashboard' || currentTab === 'landing' || currentTab === 'mypage')
    ) {
      setCurrentTab('permissions');
      return;
    }
    if (currentTab === 'permissions' && !effectiveAccess.isSuperAdmin) {
      setCurrentTab(
        effectiveAccess.effectiveRole === 'PROJECT_ADMIN' ? 'dashboard' : 'mypage'
      );
      return;
    }
    if (
      effectiveAccess.effectiveRole === 'MEMBER' &&
      !effectiveAccess.isSuperAdmin &&
      MEMBER_RESTRICTED_TABS.has(currentTab)
    ) {
      setCurrentTab('mypage');
    }
  }, [
    currentTab,
    sessionUser,
    effectiveAccess.isSuperAdmin,
    effectiveAccess.effectiveRole,
    MEMBER_RESTRICTED_TABS,
  ]);

  useEffect(() => {
    if (auth.isPermissionsModalOpen && !effectiveAccess.isSuperAdmin) {
      auth.setIsPermissionsModalOpen(false);
    }
  }, [auth.isPermissionsModalOpen, effectiveAccess.isSuperAdmin, auth.setIsPermissionsModalOpen]);

  const handleTabChange = (targetTab: MainTabType) => {
    const resolvedTarget: MainTabType =
      effectiveAccess.isSuperAdmin &&
      (targetTab === 'dashboard' || targetTab === 'landing' || targetTab === 'mypage')
        ? 'permissions'
        : targetTab;

    if (resolvedTarget === 'permissions' && !effectiveAccess.isSuperAdmin) return;
    if (
      effectiveAccess.effectiveRole === 'MEMBER' &&
      !effectiveAccess.isSuperAdmin &&
      MEMBER_RESTRICTED_TABS.has(resolvedTarget)
    ) {
      return;
    }
    if (resolvedTarget === currentTab) return;
    if (isDirty) {
      setPendingTab(resolvedTarget);
    } else {
      setCurrentTab(resolvedTarget);
      data.fetchTabData(resolvedTarget);
    }
  };

  const handleTriggerCreateProject = useCallback(() => {
    if (!effectiveAccess.permissions.canManageProjects) return;
    const createHostTab: MainTabType = effectiveAccess.isSuperAdmin
      ? 'permissions'
      : 'dashboard';
    if (currentTab !== createHostTab) {
      setCurrentTab(createHostTab);
    }
    setTriggerCreateProject(true);
  }, [currentTab, effectiveAccess.permissions.canManageProjects, effectiveAccess.isSuperAdmin]);

  const handleOpenIntro = useCallback(
    (page?: IntroPageId) => {
      if (appStage !== 'portal') {
        setPortalReturnStage(appStage);
      }
      setPortalPage(typeof page === 'string' ? page : 'overview');
      setAppStage('portal');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [appStage]
  );

  const handleClosePortal = useCallback(() => {
    if (portalReturnStage === 'app' || portalReturnStage === 'login') {
      setAppStage(portalReturnStage);
      setPortalReturnStage(null);
      return;
    }
    if (sessionUser) {
      setAppStage('app');
      return;
    }
    setAppStage('login');
  }, [portalReturnStage, sessionUser]);

  const syncActiveProjectForRole = useCallback(
    (role: DemoPersonaRole) => {
      const personaUser = resolveDemoUserAccount(role, auth.allUsers || []);
      const roleVisible = getVisibleProjectsForUser(
        personaUser,
        data.projects || [],
        data.projectMemberships || []
      );
      if (
        roleVisible.length > 0 &&
        !roleVisible.some((p) => p?.id === data.activeProjectId)
      ) {
        void data.handleActivateProject(roleVisible[0].id);
      }
    },
    [auth.allUsers, data]
  );

  const handleStartDemo = useCallback(
    (role: DemoPersonaRole = 'PROJECT_ADMIN') => {
      setJustLoggedOut(false);
      setIsDirty(false);
      saveFnRef.current = null;
      setPendingTab(null);
      auth.enterDemoMode(role);
      syncActiveProjectForRole(role);
      const defaultTab = getDefaultTabForRole(role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [auth, data, syncActiveProjectForRole]
  );

  const handleSwitchDemoRole = useCallback(
    (role: DemoPersonaRole) => {
      setIsDirty(false);
      saveFnRef.current = null;
      setPendingTab(null);
      auth.switchDemoRole(role);
      syncActiveProjectForRole(role);
      const defaultTab = getDefaultTabForRole(role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
    },
    [auth, data, syncActiveProjectForRole]
  );

  const resolveLandingTabForUser = useCallback(
    (user: UserAccount) => {
      if (isUserSuperAdmin(user)) return 'permissions' as const;
      const userVisible = getVisibleProjectsForUser(
        user,
        data.projects || [],
        data.projectMemberships || []
      );
      const targetProjId =
        userVisible.find((p) => p.id === data.activeProjectId)?.id ||
        userVisible[0]?.id ||
        data.activeProjectId;
      const eff = resolveEffectiveProjectAccess(
        user,
        targetProjId,
        data.projectMemberships || []
      );
      return getDefaultTabForRole(eff.effectiveRole);
    },
    [data.projects, data.projectMemberships, data.activeProjectId]
  );

  const handleLoginAndRoute = useCallback(
    async (identifier: string, password?: string): Promise<UserAccount> => {
      const user = await auth.handleLogin(identifier, password);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
      await data.loadData(false);
      const defaultTab = resolveLandingTabForUser(user);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
      return user;
    },
    [auth, data, resolveLandingTabForUser]
  );

  const handleRegisterLocalAndRoute = useCallback(
    async (formData: {
      name: string;
      email: string;
      password: string;
      organization?: string;
      phone?: string;
      role?: 'USER';
    }): Promise<UserAccount> => {
      const user = await auth.handleRegisterLocalAccount(formData);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
      await data.loadData(false);
      const defaultTab = getDefaultTabForRole(user.role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
      return user;
    },
    [auth, data]
  );

  const handleFastSwitchAndRoute = useCallback(
    async (userId: string): Promise<void> => {
      const user = await auth.handleFastSwitch(userId);
      setJustLoggedOut(false);
      await data.loadData(false);
      const defaultTab = resolveLandingTabForUser(user);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
    },
    [auth, data, resolveLandingTabForUser]
  );

  const handleRegisterSuperAdminAndRoute = useCallback(
    async (formData: Partial<UserAccount>): Promise<void> => {
      const user = await auth.handleRegisterSuperAdmin(formData);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
      await data.loadData(false);
      const defaultTab = getDefaultTabForRole(user.role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
    },
    [auth, data]
  );

  const handleLogoutAndReturnToPortal = useCallback(async () => {
    await auth.handleLogout();
    hasAppliedInitialRoleRouteRef.current = false;
    setPortalReturnStage(null);
    setLoginInitialMode('login');
    setJustLoggedOut(true);
    setAppStage('login');
  }, [auth]);

  const superAdminModals = (
    <SuperAdminRegisterModal
      isOpen={auth.isSuperAdminModalOpen}
      onClose={() => auth.setIsSuperAdminModalOpen(false)}
      onRegister={handleRegisterSuperAdminAndRoute}
      currentSuperAdmin={(auth.allUsers || []).find(
        (u) => u?.isSuperAdmin || u?.role === 'SUPER_ADMIN'
      )}
    />
  );

  const stageFallback = <GateViewSkeleton />;

  // STAGE 1: Developer / Service Provider Public Product & Policy Portal
  if (appStage === 'portal') {
    return (
      <>
        <Suspense fallback={stageFallback}>
          <IntroScreen
            isOpen={true}
            initialPage={portalPage}
            onPageChange={setPortalPage}
            onStartDemo={handleStartDemo}
            onEnterDemo={handleStartDemo}
            onStartAsGuest={() => handleStartDemo('PROJECT_ADMIN')}
            onOpenLogin={(mode) => {
              setPortalReturnStage(null);
              setJustLoggedOut(false);
              setLoginInitialMode(mode === 'register' ? 'register' : 'login');
              setAppStage('login');
            }}
            onLogout={async () => {
              await auth.handleLogout();
              hasAppliedInitialRoleRouteRef.current = false;
              setPortalReturnStage(null);
              setJustLoggedOut(true);
            }}
            onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
            onClose={handleClosePortal}
            isClosable={Boolean(portalReturnStage || sessionUser)}
            hasActiveSession={Boolean(sessionUser)}
            isDemoSession={isDemoSession}
          />
        </Suspense>
        {superAdminModals}
      </>
    );
  }

  // STAGE 2: Dedicated Full-Screen Authentication Gate (로컬 계정 만들기 / 로그인 / 로그오프)
  if (appStage === 'login' || (!sessionUser && !isDemoSession)) {
    return (
      <>
        <Suspense fallback={stageFallback}>
          <LoginView
            initialMode={loginInitialMode}
            onLogin={handleLoginAndRoute}
            onRegisterLocalAccount={handleRegisterLocalAndRoute}
            onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
            onEnterDemo={() => handleStartDemo('PROJECT_ADMIN')}
            onBackToPortal={() => {
              setPortalReturnStage(null);
              setPortalPage('overview');
              setAppStage('portal');
            }}
            onLogout={handleLogoutAndReturnToPortal}
            onReturnToWorkspace={sessionUser ? () => setAppStage('app') : undefined}
            currentUser={auth.currentUser}
            isDemoSession={isDemoSession}
            justLoggedOut={justLoggedOut}
            isOnline={data.offlineSync.isOnline}
            onOpenIntro={handleOpenIntro}
          />
        </Suspense>
        {superAdminModals}
      </>
    );
  }

  const hasProjectScope = Boolean(activeProject || effectiveAccess.isSuperAdmin);
  const scopedEvents = hasProjectScope ? (data.events || []) : [];
  const scopedDocuments = hasProjectScope ? (data.documents || []) : [];
  const scopedAttendees = hasProjectScope ? (data.attendees || []) : [];
  const scopedAccommodations = hasProjectScope ? (data.accommodations || []) : [];
  const scopedVehicles = hasProjectScope ? (data.vehicles || []) : [];
  const scopedVenues = hasProjectScope ? (data.venues || []) : [];
  const scopedVendors = hasProjectScope ? (data.vendors || []) : [];
  const scopedTasks = hasProjectScope ? (data.tasks || []) : [];
  const scopedBudget = hasProjectScope ? (data.budget || []) : [];

  const joinModalElement = (
    <JoinProjectModal
      isOpen={isJoinProjectModalOpen}
      onClose={() => setIsJoinProjectModalOpen(false)}
      onJoinProject={(code) =>
        data.handleJoinProjectByInviteCode(code, sessionUser?.id)
      }
      visibleProjects={visibleProjects}
    />
  );

  // STAGE 3A: Mobile Concierge View Mode
  if (auth.isMobileMode) {
    return (
      <>
        {isDemoSession && (
          <DemoSandboxBanner
            demoRole={auth.demoRole}
            onSwitchRole={handleSwitchDemoRole}
            onOpenLogin={() => auth.setIsLoginModalOpen(true)}
            onBackToPortal={() => handleOpenIntro('overview')}
          />
        )}

        <Suspense fallback={stageFallback}>
          <MobileConciergeView
            currentUser={sessionUser}
            isDemoMode={isDemoSession}
            activeProject={activeProject}
            projects={visibleProjects}
            onActivateProject={data.handleActivateProject}
            events={scopedEvents}
            tasks={scopedTasks}
            accommodations={scopedAccommodations}
            vehicles={scopedVehicles}
            attendees={scopedAttendees}
            venues={scopedVenues}
            vendors={scopedVendors}
            onToggleTask={data.handleToggleTask}
            onAddTask={data.handleAddTask}
            onSwitchToDesktopMode={() => auth.setViewModeOverride('desktop')}
            onOpenLogin={() => auth.setIsLoginModalOpen(true)}
            onLogout={handleLogoutAndReturnToPortal}
            serverStatus={data.serverStatus}
            isOnline={data.offlineSync.isOnline}
            isSyncing={data.offlineSync.isSyncing}
            pendingSyncCount={data.offlineSync.pendingCount}
            lastSyncTime={data.offlineSync.lastSyncTime}
            onManualSync={data.offlineSync.syncNow}
            onOpenIntro={handleOpenIntro}
            effectiveAccess={effectiveAccess}
            canJoinViaCode={canJoinViaCode}
            onOpenJoinProject={() => setIsJoinProjectModalOpen(true)}
          />
        </Suspense>

        <LoginModal
          isOpen={auth.isLoginModalOpen}
          onClose={() => auth.setIsLoginModalOpen(false)}
          onLogin={handleLoginAndRoute}
          onFastSwitch={handleFastSwitchAndRoute}
          onOpenSuperAdminRegister={() => {
            auth.setIsLoginModalOpen(false);
            auth.setIsSuperAdminModalOpen(true);
          }}
          users={auth.allUsers || []}
          currentUserId={sessionUser?.id}
          isDemoMode={isDemoSession}
        />

        {joinModalElement}
        {superAdminModals}
      </>
    );
  }

  // STAGE 3B: Desktop 2-Tier Project-Scoped Workspace
  const isMobileReturnMode = Boolean(auth.isMobileScreen && auth.viewModeOverride === 'desktop');

  const desktopHeader = (
    <Header
      currentTab={currentTab}
      onTabChange={handleTabChange}
      serverStatus={data.serverStatus}
      onResetData={data.handleResetData}
      isResetting={data.isResetting}
      activeProject={activeProject}
      projects={visibleProjects}
      onActivateProject={data.handleActivateProject}
      onOpenProjectSelector={() => auth.setIsProjectSelectorOpen(true)}
      currentUser={sessionUser}
      isDemoMode={isDemoSession}
      demoRole={auth.demoRole}
      onSwitchDemoRole={handleSwitchDemoRole}
      onBackToPortal={() => handleOpenIntro('overview')}
      onOpenLogin={() => auth.setIsLoginModalOpen(true)}
      onEnterLoginFromDemo={() => auth.setIsLoginModalOpen(true)}
      onLogout={handleLogoutAndReturnToPortal}
      onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
      onOpenPermissionsManage={() => auth.setIsPermissionsModalOpen(true)}
      isOnline={data.offlineSync.isOnline}
      isSyncing={data.offlineSync.isSyncing}
      pendingSyncCount={data.offlineSync.pendingCount}
      onManualSync={data.offlineSync.syncNow}
      onSwitchToMobileMode={() => auth.setViewModeOverride('mobile')}
      isMobileReturnMode={isMobileReturnMode}
      onReturnToMobile={() => auth.setViewModeOverride('mobile')}
      onRefreshData={data.loadData}
      isRefreshingData={data.loading}
      onTriggerCreateProject={handleTriggerCreateProject}
      onOpenIntro={handleOpenIntro}
      effectiveAccess={effectiveAccess}
      onOpenSuperAdminConsole={() => handleTabChange('permissions')}
      canJoinViaCode={canJoinViaCode}
      onOpenJoinProject={() => setIsJoinProjectModalOpen(true)}
      searchableData={{
        events: scopedEvents,
        attendees: scopedAttendees,
        tasks: scopedTasks,
        documents: scopedDocuments,
        accommodations: scopedAccommodations,
        vehicles: scopedVehicles,
        venues: scopedVenues,
        vendors: scopedVendors,
      }}
    />
  );

  const desktopModals = (
    <>
      <UnsavedChangesModal
        isOpen={Boolean(pendingTab)}
        targetName={
          pendingTab === 'landing'
            ? mask('메인 홈 · 통합 캘린더')
            : pendingTab === 'dashboard'
            ? mask('사역 대시보드')
            : pendingTab === 'mypage'
            ? '내 트립 (마이페이지)'
            : pendingTab === 'schedule'
            ? mask('사역 일정')
            : pendingTab === 'documents'
            ? mask('선교 문서·안전')
            : pendingTab === 'attendees'
            ? mask('선교 팀원')
            : pendingTab === 'accommodations'
            ? mask('숙소·선교관')
            : pendingTab === 'vehicles'
            ? '이동·수송 차량'
            : pendingTab === 'venues'
            ? mask('선교지·사역지')
            : pendingTab === 'vendors'
            ? mask('동역자·협력선교사')
            : pendingTab === 'tasks'
            ? '준비 과제·물품'
            : pendingTab === 'budget'
            ? mask('선교 재정')
            : pendingTab === 'permissions'
            ? '통합 콘솔'
            : '선택한 메뉴'
        }
        onStay={() => setPendingTab(null)}
        onDiscard={() => {
          setIsDirty(false);
          saveFnRef.current = null;
          if (pendingTab) setCurrentTab(pendingTab);
          setPendingTab(null);
        }}
        onSaveAndProceed={async () => {
          if (saveFnRef.current) {
            await saveFnRef.current();
          }
          setIsDirty(false);
          saveFnRef.current = null;
          if (pendingTab) setCurrentTab(pendingTab);
          setPendingTab(null);
        }}
      />

      <ProjectSelectorModal
        isOpen={auth.isProjectSelectorOpen}
        onClose={() => auth.setIsProjectSelectorOpen(false)}
        projects={visibleProjects}
        activeProjectId={effectiveProjectId || ''}
        onActivateProject={data.handleActivateProject}
        canManageProjects={effectiveAccess.permissions.canManageProjects && !isDemoSession}
        canJoinViaCode={canJoinViaCode}
        onOpenJoinProject={() => {
          auth.setIsProjectSelectorOpen(false);
          setIsJoinProjectModalOpen(true);
        }}
        onOpenCreateProject={() => {
          if (!effectiveAccess.permissions.canManageProjects || isDemoSession) return;
          auth.setIsProjectSelectorOpen(false);
          setCurrentTab(effectiveAccess.isSuperAdmin ? 'permissions' : 'dashboard');
          setTriggerCreateProject(true);
        }}
        onNavigateToDashboard={() => {
          auth.setIsProjectSelectorOpen(false);
          setCurrentTab(effectiveAccess.isSuperAdmin ? 'permissions' : 'dashboard');
        }}
      />

      {joinModalElement}
      {superAdminModals}

      <LoginModal
        isOpen={auth.isLoginModalOpen}
        onClose={() => auth.setIsLoginModalOpen(false)}
        onLogin={handleLoginAndRoute}
        onFastSwitch={handleFastSwitchAndRoute}
        onOpenSuperAdminRegister={() => {
          auth.setIsLoginModalOpen(false);
          auth.setIsSuperAdminModalOpen(true);
        }}
        users={auth.allUsers || []}
        currentUserId={sessionUser?.id}
        isDemoMode={isDemoSession}
      />

      {effectiveAccess.isSuperAdmin && (
        <PermissionsManageModal
          isOpen={auth.isPermissionsModalOpen}
          onClose={() => auth.setIsPermissionsModalOpen(false)}
          users={auth.allUsers || []}
          projects={data.projects || []}
          onUpdatePermissions={auth.handleUpdatePermissions}
          onResetPin={auth.handleResetPin}
          onOpenFullConsole={() => {
            auth.setIsPermissionsModalOpen(false);
            handleTabChange('permissions');
          }}
        />
      )}
    </>
  );

  return (
    <ViTALayout
      contentWidth={currentTab === 'landing' ? 'full' : 'wide'}
      header={desktopHeader}
      footerVariant="compact"
      onNavigateFooterPage={handleOpenIntro}
      modals={desktopModals}
    >
      {data.loading ? (
        <WorkspaceContentSkeleton />
      ) : (
        <Suspense fallback={<WorkspaceContentSkeleton />}>
          {(() => {
            if (
              currentTab === 'schedule' ||
              currentTab === 'attendees' ||
              currentTab === 'documents'
            ) {
              return null;
            }
            const req = TAB_PERMISSION_REQUIREMENTS[currentTab];
            if (!req || effectiveAccess.isSuperAdmin) return null;
            if (effectiveAccess.permissions[req.key]) return null;
            return (
              <div className="mb-6 px-4 py-3 rounded-[6px] bg-surface border border-line flex flex-wrap items-center justify-between gap-3 text-[13.5px] shadow-xs dark:shadow-none">
                <span className="text-ink font-medium">
                  <strong className="text-highlight">열람 전용 ({SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]})</strong> ·{' '}
                  {isDemoSession
                    ? `미리보기 중인 역할에서는 '${mask(req.label)}' 메뉴가 열람 전용으로 표시됩니다.`
                    : `현재 프로젝트에서 '${mask(req.label)}' 등록·수정 권한이 없습니다. (팀 리더 또는 관리자 권한 필요)`}
                </span>
                {isDemoSession && (
                  <button
                    type="button"
                    onClick={() => auth.setIsLoginModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    실제 계정 로그인
                  </button>
                )}
              </div>
            );
          })()}

          {currentTab === 'landing' && (
            <ViTALandingView
              allProjectsCalendar={visibleCalendar}
              projects={visibleProjects}
              activeProject={activeProject}
              activeProjectId={effectiveProjectId || ''}
              onActivateProject={data.handleActivateProject}
              onNavigateTab={handleTabChange}
              onTriggerCreateProject={handleTriggerCreateProject}
              onOpenJoinProject={() => setIsJoinProjectModalOpen(true)}
              onOpenIntro={handleOpenIntro}
              canManageProjects={effectiveAccess.permissions.canManageProjects && !isDemoSession}
              canJoinViaCode={canJoinViaCode}
            />
          )}

          {currentTab === 'dashboard' && (
            <ProjectDashboardView
              project={activeProject}
              projects={visibleProjects}
              events={scopedEvents}
              attendees={scopedAttendees}
              budget={scopedBudget}
              tasks={scopedTasks}
              accommodations={scopedAccommodations}
              vehicles={scopedVehicles}
              venues={scopedVenues}
              vendors={scopedVendors}
              documents={scopedDocuments}
              summary={hasProjectScope ? data.summary : null}
              onNavigateTab={handleTabChange}
              onUpdateProject={data.handleUpdateProject}
              onDeleteProject={data.handleDeleteProject}
              onDuplicateProject={data.handleDuplicateProject}
              onCreateProject={data.handleCreateProject}
              onToggleTask={data.handleToggleTask}
              onRefresh={data.loadData}
              isRefreshing={data.loading}
              triggerCreateModal={triggerCreateProject}
              onResetTriggerCreate={() => setTriggerCreateProject(false)}
              effectiveAccess={effectiveAccess}
              canJoinViaCode={canJoinViaCode}
              onOpenJoinProject={() => setIsJoinProjectModalOpen(true)}
            />
          )}

          {currentTab === 'mypage' && sessionUser && (
            <MyPageView
              currentUser={sessionUser}
              linkedAttendee={
                scopedAttendees.find(
                  (a) =>
                    a &&
                    (a.id === sessionUser.attendeeId ||
                      a.name === sessionUser.name)
                ) || null
              }
              activeProject={activeProject}
              events={scopedEvents}
              tasks={scopedTasks}
              accommodations={scopedAccommodations}
              vehicles={scopedVehicles}
              attendees={scopedAttendees}
              onToggleTask={data.handleToggleTask}
              onUpdateProfile={auth.handleUpdateProfile}
              onLogout={handleLogoutAndReturnToPortal}
              onRefresh={data.loadData}
              onOpenPermissionsManage={() => auth.setIsPermissionsModalOpen(true)}
              onOpenSuperAdminConsole={() => handleTabChange('permissions')}
              onNavigateTab={handleTabChange}
              onSwitchToMobileMode={() => auth.setViewModeOverride('mobile')}
              isDemoMode={isDemoSession}
              effectiveAccess={effectiveAccess}
              canJoinViaCode={canJoinViaCode}
              onOpenJoinProject={() => setIsJoinProjectModalOpen(true)}
            />
          )}

          {currentTab === 'permissions' && effectiveAccess.isSuperAdmin && (
            <SuperAdminView
              currentUser={sessionUser}
              users={auth.allUsers || []}
              projects={data.projects || []}
              projectMemberships={data.projectMemberships || []}
              allProjectsCalendar={visibleCalendar}
              activeProjectId={effectiveProjectId || data.activeProjectId}
              onActivateProject={data.handleActivateProject}
              onNavigateTab={handleTabChange}
              onTriggerCreateProject={handleTriggerCreateProject}
              onCreateProject={data.handleCreateProject}
              onUpdateProject={data.handleUpdateProject}
              triggerCreateModal={triggerCreateProject}
              onResetTriggerCreate={() => setTriggerCreateProject(false)}
              onDuplicateProject={data.handleDuplicateProject}
              onDeleteProject={data.handleDeleteProject}
              onUpdatePermissions={auth.handleUpdatePermissions}
              onResetPin={auth.handleResetPin}
              onFastSwitch={handleFastSwitchAndRoute}
              onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
              onResetData={data.handleResetData}
              isResetting={data.isResetting}
              onRefresh={data.loadData}
              onOpenLogin={() => auth.setIsLoginModalOpen(true)}
              isDemoMode={isDemoSession}
            />
          )}

          {currentTab === 'schedule' && (
            <ScheduleView
              projectId={effectiveProjectId || activeProject?.id}
              projectStartDate={activeProject?.startDate}
              events={scopedEvents}
              venues={scopedVenues}
              vendors={scopedVendors}
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              tasks={scopedTasks}
              onSaveEvent={data.handleSaveEvent}
              onEditEvent={(evt) => data.handleSaveEvent(evt, false)}
              onDeleteEvent={data.handleDeleteEvent}
              onReorderEvents={data.handleReorderEvents}
              onResetEventsOrder={data.handleResetEventsOrder}
              onBatchUpdateEvents={data.handleBatchUpdateEvents}
              onToggleArchiveEvent={data.handleToggleArchiveEvent}
              onAutoCompletePastEvents={data.handleAutoCompletePastEvents}
              onArchivePastEvents={data.handleArchivePastEvents}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageSchedules}
            />
          )}

          {currentTab === 'documents' && (
            <DocumentsView
              documents={scopedDocuments}
              events={scopedEvents}
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              venues={scopedVenues}
              vendors={scopedVendors}
              tasks={scopedTasks}
              onAddDocument={data.handleAddDocument}
              onUpdateDocument={data.handleUpdateDocument}
              onDeleteDocument={data.handleDeleteDocument}
              onSendEmail={data.handleSendDocumentEmail}
              onMarkChannel={data.handleMarkDocumentChannel}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageDocuments}
            />
          )}

          {currentTab === 'attendees' && (
            <AttendeesView
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              vehicles={scopedVehicles}
              onAddAttendee={data.handleAddAttendee}
              onUpdateAttendee={data.handleUpdateAttendee}
              onDeleteAttendee={data.handleDeleteAttendee}
              onDirtyChange={handleDirtyChange}
              activeProject={activeProject}
              users={auth.allUsers || []}
              projectMemberships={data.projectMemberships || []}
              effectiveAccess={effectiveAccess}
              onUpdateMembership={async (userId, updates) => {
                if (!effectiveProjectId) return;
                return data.handleUpdateProjectMembership(effectiveProjectId, userId, updates);
              }}
              onRemoveMembership={async (userId) => {
                if (!effectiveProjectId) return;
                return data.handleRemoveProjectMembership(effectiveProjectId, userId);
              }}
              canEdit={effectiveAccess.permissions.canManageMembers}
            />
          )}

          {currentTab === 'accommodations' && (
            <AccommodationsView
              accommodations={scopedAccommodations}
              attendees={scopedAttendees}
              onAddAccommodation={data.handleAddAccommodation}
              onUpdateAccommodation={data.handleUpdateAccommodation}
              onDeleteAccommodation={data.handleDeleteAccommodation}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageAccommodations}
            />
          )}

          {currentTab === 'vehicles' && (
            <VehiclesView
              vehicles={scopedVehicles}
              attendees={scopedAttendees}
              onAddVehicle={data.handleAddVehicle}
              onUpdateVehicle={data.handleUpdateVehicle}
              onDeleteVehicle={data.handleDeleteVehicle}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageVehicles}
            />
          )}

          {currentTab === 'venues' && (
            <VenuesView
              venues={scopedVenues}
              events={scopedEvents}
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              onAddVenue={data.handleAddVenue}
              onUpdateVenue={data.handleUpdateVenue}
              onDeleteVenue={data.handleDeleteVenue}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageVenues}
            />
          )}

          {currentTab === 'vendors' && (
            <VendorsView
              vendors={scopedVendors}
              events={scopedEvents}
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              venues={scopedVenues}
              onAddVendor={data.handleAddVendor}
              onUpdateVendor={data.handleUpdateVendor}
              onDeleteVendor={data.handleDeleteVendor}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageVendors}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={scopedTasks}
              events={scopedEvents}
              attendees={scopedAttendees}
              accommodations={scopedAccommodations}
              venues={scopedVenues}
              vendors={scopedVendors}
              onAddTask={data.handleAddTask}
              onUpdateTask={data.handleUpdateTask}
              onToggleTask={data.handleToggleTask}
              onDeleteTask={data.handleDeleteTask}
              onDirtyChange={handleDirtyChange}
              canEdit={effectiveAccess.permissions.canManageTasks}
            />
          )}

          {currentTab === 'budget' && (
            <BudgetView
              budget={scopedBudget}
              overallEventBudget={hasProjectScope ? data.summary?.totalBudget : undefined}
              onAddBudgetItem={data.handleAddBudget}
              onUpdateBudgetItem={data.handleUpdateBudget}
              onDeleteBudgetItem={data.handleDeleteBudget}
              onBatchImport={data.handleBatchImportBudget}
              canEdit={effectiveAccess.permissions.canManageFinances}
            />
          )}
        </Suspense>
      )}
    </ViTALayout>
  );
}
