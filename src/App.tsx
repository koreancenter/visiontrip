import { useState, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import {
  MainTabType,
  UserAccount,
  UserPermissions,
  AppStage,
  PortalStep,
  DemoPersonaRole,
} from './types';
import { useAuthSession } from './hooks/useAuthSession';
import { useVisionTripData } from './hooks/useVisionTripData';
import { useSecurityCamouflage } from './context/SecurityCamouflageContext';

import { Header } from './components/Header';
import { DemoSandboxBanner } from './components/DemoSandboxBanner';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';
import { ProjectSelectorModal } from './components/ProjectSelectorModal';
import { LoginModal } from './components/LoginModal';
import { SuperAdminRegisterModal } from './components/SuperAdminRegisterModal';
import { PermissionsManageModal } from './components/PermissionsManageModal';
import { IntroPageId } from './components/ViTAFooter';
import { ViTALayout } from './components/ViTALayout';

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
  SHORT_ROLE_LABELS,
  getDefaultTabForRole,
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
  const [portalStep, setPortalStep] = useState<PortalStep>('welcome');
  const [portalReturnStage, setPortalReturnStage] = useState<AppStage | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [loginInitialMode, setLoginInitialMode] = useState<'login' | 'register'>('login');
  const [currentTab, setCurrentTab] = useState<MainTabType>('dashboard');

  // Top-nav project action state
  const [triggerCreateProject, setTriggerCreateProject] = useState(false);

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
          setCurrentTab(getDefaultTabForRole(user.role));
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

  // Project-scoped effective RBAC resolution for current session user + active project
  const effectiveAccess = useMemo(
    () => resolveEffectiveProjectAccess(sessionUser, data.activeProjectId),
    [sessionUser, data.activeProjectId]
  );

  const handleTabChange = (targetTab: MainTabType) => {
    if (targetTab === currentTab) return;
    if (isDirty) {
      setPendingTab(targetTab);
    } else {
      setCurrentTab(targetTab);
      data.fetchTabData(targetTab);
    }
  };

  const handleTriggerCreateProject = useCallback(() => {
    if (!effectiveAccess.permissions.canManageProjects) return;
    if (currentTab !== 'dashboard') {
      setCurrentTab('dashboard');
    }
    setTriggerCreateProject(true);
  }, [currentTab, effectiveAccess.permissions.canManageProjects]);

  const handleOpenIntro = useCallback(
    (page?: IntroPageId, step: PortalStep = 'welcome') => {
      if (appStage !== 'portal') {
        setPortalReturnStage(appStage);
      }
      setPortalPage(typeof page === 'string' ? page : 'overview');
      setPortalStep(step);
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

  const handleStartDemo = useCallback(
    (role: DemoPersonaRole = 'PROJECT_ADMIN') => {
      setJustLoggedOut(false);
      auth.enterDemoMode(role);
      const defaultTab = getDefaultTabForRole(role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [auth, data]
  );

  const handleSwitchDemoRole = useCallback(
    (role: DemoPersonaRole) => {
      auth.switchDemoRole(role);
      const defaultTab = getDefaultTabForRole(role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
    },
    [auth, data]
  );

  const handleLoginAndRoute = useCallback(
    async (identifier: string, password?: string): Promise<UserAccount> => {
      const user = await auth.handleLogin(identifier, password);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
      const defaultTab = getDefaultTabForRole(user.role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
      return user;
    },
    [auth, data]
  );

  const handleRegisterLocalAndRoute = useCallback(
    async (formData: {
      name: string;
      email: string;
      password: string;
      organization?: string;
      phone?: string;
      role?: 'TEAM_MEMBER' | 'PROJECT_ADMIN';
    }): Promise<UserAccount> => {
      const user = await auth.handleRegisterLocalAccount(formData);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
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
      const defaultTab = getDefaultTabForRole(user.role);
      setCurrentTab(defaultTab);
      data.fetchTabData(defaultTab);
      setPortalReturnStage(null);
      setAppStage('app');
    },
    [auth, data]
  );

  const handleRegisterSuperAdminAndRoute = useCallback(
    async (formData: Partial<UserAccount>): Promise<void> => {
      const user = await auth.handleRegisterSuperAdmin(formData);
      setJustLoggedOut(false);
      hasAppliedInitialRoleRouteRef.current = true;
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

  const stageFallback = (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-24 text-[#C7C1B5] space-y-4">
      <div className="w-8 h-8 border-2 border-[#E2C38B] border-t-transparent rounded-full animate-spin" />
      <p className="text-[15px] font-medium tracking-tight text-[#F7F4ED] leading-relaxed">
        {mask('화면을 준비하고 있습니다...')}
      </p>
    </div>
  );

  // STAGE 1: Developer / Service Provider Public Product & Policy Portal
  if (appStage === 'portal') {
    return (
      <>
        <Suspense fallback={stageFallback}>
          <IntroScreen
            isOpen={true}
            initialPage={portalPage}
            initialStep={portalStep}
            onPageChange={setPortalPage}
            onStepChange={setPortalStep}
            onStartDemo={handleStartDemo}
            onStartAsGuest={() => handleStartDemo('PROJECT_ADMIN')}
            onStartWithPin={() => {
              if (sessionUser) {
                setAppStage('app');
              } else {
                setPortalReturnStage(null);
                setLoginInitialMode('login');
                setAppStage('login');
              }
            }}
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
            onEnterDemo={() => handleOpenIntro('overview', 'demo')}
            onBackToPortal={() => {
              setPortalReturnStage(null);
              setPortalPage('overview');
              setPortalStep('welcome');
              setAppStage('portal');
            }}
            onBackToDemoGuide={() => {
              setPortalReturnStage(null);
              setPortalPage('overview');
              setPortalStep('demo');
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

  // STAGE 3A: Mobile Concierge View Mode
  if (auth.isMobileMode) {
    return (
      <>
        {isDemoSession && (
          <DemoSandboxBanner
            demoRole={auth.demoRole}
            onSwitchRole={handleSwitchDemoRole}
            onOpenLogin={() => auth.setIsLoginModalOpen(true)}
            onBackToPortal={() => handleOpenIntro('overview', 'demo')}
          />
        )}

        <Suspense fallback={stageFallback}>
          <MobileConciergeView
            currentUser={sessionUser}
            isDemoMode={isDemoSession}
            activeProject={
              (data.projects || []).find((p) => p?.id === data.activeProjectId) || null
            }
            projects={data.projects || []}
            onActivateProject={data.handleActivateProject}
            events={data.events || []}
            tasks={data.tasks || []}
            accommodations={data.accommodations || []}
            vehicles={data.vehicles || []}
            attendees={data.attendees || []}
            venues={data.venues || []}
            vendors={data.vendors || []}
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

        {superAdminModals}
      </>
    );
  }

  // STAGE 3B: Desktop 3-Role Editorial Workspace
  const activeProject =
    (data.projects || []).find((p) => p?.id === data.activeProjectId) || null;

  const mobileReturnBanner =
    auth.isMobileScreen && auth.viewModeOverride === 'desktop' ? (
      <div className="bg-[#1F1E1C] border-b border-[#E2C38B]/40 px-4 py-2.5 flex items-center justify-between text-[14px] shrink-0 z-50">
        <span className="text-[#F7F4ED] font-medium truncate pr-2">
          모바일 화면에서 전체 관리자 모드를 표시 중입니다.
        </span>
        <button
          type="button"
          onClick={() => auth.setViewModeOverride('mobile')}
          className="px-3 py-1.5 rounded-[4px] bg-[#F7F4ED] hover:bg-[#FFFFFF] text-[#141413] text-[13px] font-bold transition cursor-pointer shrink-0"
        >
          모바일 뷰 복귀
        </button>
      </div>
    ) : null;

  const combinedTopBanner =
    isDemoSession || mobileReturnBanner ? (
      <>
        {isDemoSession && (
          <DemoSandboxBanner
            demoRole={auth.demoRole}
            onSwitchRole={handleSwitchDemoRole}
            onOpenLogin={() => auth.setIsLoginModalOpen(true)}
            onBackToPortal={() => handleOpenIntro('overview', 'demo')}
          />
        )}
        {mobileReturnBanner}
      </>
    ) : undefined;

  const desktopHeader = (
    <Header
      currentTab={currentTab}
      onTabChange={handleTabChange}
      serverStatus={data.serverStatus}
      onResetData={data.handleResetData}
      isResetting={data.isResetting}
      activeProject={activeProject}
      projects={data.projects || []}
      onActivateProject={data.handleActivateProject}
      onOpenProjectSelector={() => auth.setIsProjectSelectorOpen(true)}
      currentUser={sessionUser}
      isDemoMode={isDemoSession}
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
      onRefreshData={data.loadData}
      isRefreshingData={data.loading}
      onTriggerCreateProject={handleTriggerCreateProject}
      onOpenIntro={handleOpenIntro}
      effectiveAccess={effectiveAccess}
      onOpenSuperAdminConsole={() => handleTabChange('permissions')}
      searchableData={{
        events: data.events || [],
        attendees: data.attendees || [],
        tasks: data.tasks || [],
        documents: data.documents || [],
        accommodations: data.accommodations || [],
        vehicles: data.vehicles || [],
        venues: data.venues || [],
        vendors: data.vendors || [],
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
            ? '최고 관리자 콘솔'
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
        projects={data.projects || []}
        activeProjectId={data.activeProjectId}
        onActivateProject={data.handleActivateProject}
        canManageProjects={effectiveAccess.permissions.canManageProjects && !isDemoSession}
        onOpenCreateProject={() => {
          if (!effectiveAccess.permissions.canManageProjects || isDemoSession) return;
          auth.setIsProjectSelectorOpen(false);
          setCurrentTab('dashboard');
          setTriggerCreateProject(true);
        }}
        onNavigateToDashboard={() => {
          auth.setIsProjectSelectorOpen(false);
          setCurrentTab('dashboard');
        }}
      />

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
    </>
  );

  return (
    <ViTALayout
      contentWidth={currentTab === 'landing' ? 'full' : 'wide'}
      topBanner={combinedTopBanner}
      header={desktopHeader}
      footerVariant="compact"
      onNavigateFooterPage={handleOpenIntro}
      modals={desktopModals}
    >
      {data.loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-[#C7C1B5] space-y-4">
          <div className="w-8 h-8 border-2 border-[#E2C38B] border-t-transparent rounded-full animate-spin" />
          <p className="text-[15px] font-medium tracking-tight text-[#F7F4ED] leading-relaxed">
            {mask('비전트립 사역 데이터를 불러오는 중입니다...')}
          </p>
        </div>
      ) : (
        <Suspense fallback={stageFallback}>
          {(() => {
            const req = TAB_PERMISSION_REQUIREMENTS[currentTab];
            if (!req || effectiveAccess.isSuperAdmin) return null;
            if (effectiveAccess.permissions[req.key]) return null;
            return (
              <div className="mb-6 px-4 py-3 rounded-[4px] bg-[#1F1E1C] border border-[#F7F4ED]/16 flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
                <span className="text-[#F7F4ED] font-medium">
                  <strong className="text-[#E2C38B]">열람 전용 ({SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]})</strong> ·{' '}
                  {isDemoSession
                    ? `미리보기 중인 역할에서는 '${mask(req.label)}' 메뉴가 열람 전용으로 표시됩니다.`
                    : `현재 프로젝트에서 '${mask(req.label)}' 등록·수정 권한이 없습니다. (담당 프로젝트 관리자 또는 최고 관리자 권한 필요)`}
                </span>
                {isDemoSession && (
                  <button
                    type="button"
                    onClick={() => auth.setIsLoginModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-[4px] bg-[#F7F4ED] hover:bg-[#FFFFFF] text-[12.5px] font-bold text-[#141413] transition cursor-pointer whitespace-nowrap"
                  >
                    실제 계정 로그인
                  </button>
                )}
              </div>
            );
          })()}

          {currentTab === 'landing' && (
            <ViTALandingView
              allProjectsCalendar={data.allProjectsCalendar || []}
              projects={data.projects || []}
              activeProject={activeProject}
              activeProjectId={data.activeProjectId}
              onActivateProject={data.handleActivateProject}
              onNavigateTab={handleTabChange}
              onTriggerCreateProject={handleTriggerCreateProject}
              onOpenIntro={handleOpenIntro}
              canManageProjects={effectiveAccess.permissions.canManageProjects && !isDemoSession}
            />
          )}

          {currentTab === 'dashboard' && (
            <ProjectDashboardView
              project={activeProject}
              projects={data.projects || []}
              events={data.events || []}
              attendees={data.attendees || []}
              budget={data.budget || []}
              tasks={data.tasks || []}
              accommodations={data.accommodations || []}
              vehicles={data.vehicles || []}
              venues={data.venues || []}
              vendors={data.vendors || []}
              documents={data.documents || []}
              summary={data.summary}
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
            />
          )}

          {currentTab === 'mypage' && sessionUser && (
            <MyPageView
              currentUser={sessionUser}
              linkedAttendee={
                (data.attendees || []).find(
                  (a) =>
                    a &&
                    (a.id === sessionUser.attendeeId ||
                      a.name === sessionUser.name)
                ) || null
              }
              activeProject={activeProject}
              events={data.events || []}
              tasks={data.tasks || []}
              accommodations={data.accommodations || []}
              vehicles={data.vehicles || []}
              attendees={data.attendees || []}
              onToggleTask={data.handleToggleTask}
              onUpdateProfile={auth.handleUpdateProfile}
              onLogout={handleLogoutAndReturnToPortal}
              onRefresh={data.loadData}
              onOpenPermissionsManage={() => auth.setIsPermissionsModalOpen(true)}
              onOpenSuperAdminConsole={() => handleTabChange('permissions')}
              onNavigateTab={handleTabChange}
              onSwitchToMobileMode={() => auth.setViewModeOverride('mobile')}
              isDemoMode={isDemoSession}
            />
          )}

          {currentTab === 'permissions' && (
            <SuperAdminView
              currentUser={sessionUser}
              users={auth.allUsers || []}
              projects={data.projects || []}
              activeProjectId={data.activeProjectId}
              onActivateProject={data.handleActivateProject}
              onNavigateTab={handleTabChange}
              onTriggerCreateProject={handleTriggerCreateProject}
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
              events={data.events}
              venues={data.venues}
              vendors={data.vendors}
              attendees={data.attendees}
              accommodations={data.accommodations}
              tasks={data.tasks}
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
            />
          )}

          {currentTab === 'documents' && (
            <DocumentsView
              documents={data.documents}
              events={data.events}
              attendees={data.attendees}
              accommodations={data.accommodations}
              venues={data.venues}
              vendors={data.vendors}
              tasks={data.tasks}
              onAddDocument={data.handleAddDocument}
              onUpdateDocument={data.handleUpdateDocument}
              onDeleteDocument={data.handleDeleteDocument}
              onSendEmail={data.handleSendDocumentEmail}
              onMarkChannel={data.handleMarkDocumentChannel}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'attendees' && (
            <AttendeesView
              attendees={data.attendees}
              accommodations={data.accommodations}
              onAddAttendee={data.handleAddAttendee}
              onUpdateAttendee={data.handleUpdateAttendee}
              onDeleteAttendee={data.handleDeleteAttendee}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'accommodations' && (
            <AccommodationsView
              accommodations={data.accommodations}
              attendees={data.attendees}
              onAddAccommodation={data.handleAddAccommodation}
              onUpdateAccommodation={data.handleUpdateAccommodation}
              onDeleteAccommodation={data.handleDeleteAccommodation}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'vehicles' && (
            <VehiclesView
              vehicles={data.vehicles}
              attendees={data.attendees}
              onAddVehicle={data.handleAddVehicle}
              onUpdateVehicle={data.handleUpdateVehicle}
              onDeleteVehicle={data.handleDeleteVehicle}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'venues' && (
            <VenuesView
              venues={data.venues}
              events={data.events}
              attendees={data.attendees}
              accommodations={data.accommodations}
              onAddVenue={data.handleAddVenue}
              onUpdateVenue={data.handleUpdateVenue}
              onDeleteVenue={data.handleDeleteVenue}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'vendors' && (
            <VendorsView
              vendors={data.vendors}
              events={data.events}
              attendees={data.attendees}
              accommodations={data.accommodations}
              venues={data.venues}
              onAddVendor={data.handleAddVendor}
              onUpdateVendor={data.handleUpdateVendor}
              onDeleteVendor={data.handleDeleteVendor}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={data.tasks}
              events={data.events}
              attendees={data.attendees}
              accommodations={data.accommodations}
              venues={data.venues}
              vendors={data.vendors}
              onAddTask={data.handleAddTask}
              onUpdateTask={data.handleUpdateTask}
              onToggleTask={data.handleToggleTask}
              onDeleteTask={data.handleDeleteTask}
              onDirtyChange={handleDirtyChange}
            />
          )}

          {currentTab === 'budget' && (
            <BudgetView
              budget={data.budget}
              overallEventBudget={data.summary?.totalBudget}
              onAddBudgetItem={data.handleAddBudget}
              onUpdateBudgetItem={data.handleUpdateBudget}
              onDeleteBudgetItem={data.handleDeleteBudget}
              onBatchImport={data.handleBatchImportBudget}
            />
          )}
        </Suspense>
      )}
    </ViTALayout>
  );
}
