import { useState, useCallback, useRef, useMemo } from 'react';
import { MainTabType, UserAccount } from './types';
import { useAuthSession } from './hooks/useAuthSession';
import { useVisionTripData } from './hooks/useVisionTripData';
import { useSecurityCamouflage } from './context/SecurityCamouflageContext';

import { Header } from './components/Header';
import { SejongLandingView } from './components/SejongLandingView';
import { ProjectDashboardView } from './components/ProjectDashboardView';
import { MyPageView } from './components/MyPageView';
import { ScheduleView } from './components/ScheduleView';
import { DocumentsView } from './components/DocumentsView';
import { AttendeesView } from './components/AttendeesView';
import { AccommodationsView } from './components/AccommodationsView';
import { VehiclesView } from './components/VehiclesView';
import { VenuesView } from './components/VenuesView';
import { VendorsView } from './components/VendorsView';
import { TasksView } from './components/TasksView';
import { BudgetView } from './components/BudgetView';
import { MobileConciergeView } from './components/mobile/MobileConciergeView';
import { LoginView } from './components/auth/LoginView';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';
import { ProjectSelectorModal } from './components/ProjectSelectorModal';
import { LoginModal } from './components/LoginModal';
import { SuperAdminRegisterModal } from './components/SuperAdminRegisterModal';
import { PermissionsManageModal } from './components/PermissionsManageModal';
import { IntroScreen } from './components/IntroScreen';
import { IntroPageId } from './components/SejongFooter';
import { SejongLayout } from './components/SejongLayout';
import { SuperAdminView } from './components/SuperAdminView';
import {
  resolveEffectiveProjectAccess,
  SHORT_ROLE_LABELS,
} from './utils/permissions';
import { UserPermissions } from './types';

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
  const [currentTab, setCurrentTab] = useState<MainTabType>('landing');

  // Top-nav project action state
  const [triggerCreateProject, setTriggerCreateProject] = useState(false);

  // Global unsaved changes state across tab switching
  const [isDirty, setIsDirty] = useState(false);
  const saveFnRef = useRef<(() => Promise<void> | void) | null>(null);
  const [pendingTab, setPendingTab] = useState<MainTabType | null>(null);

  const handleDirtyChange = useCallback((dirty: boolean, saveFn?: () => Promise<void> | void) => {
    saveFnRef.current = dirty && saveFn ? saveFn : null;
    setIsDirty((prev) => (prev !== dirty ? dirty : prev));
  }, []);

  // Authentication & Session Domain Hook
  const auth = useAuthSession();
  const { setCurrentUser, setAllUsers } = auth;

  const handleUserHydrated = useCallback((user: UserAccount | null, users: any[]) => {
    if (user) setCurrentUser(user);
    if (users && users.length > 0) setAllUsers(users);
  }, [setCurrentUser, setAllUsers]);

  // Mission Trip Data & Optimistic Sync Hook
  const data = useVisionTripData(handleUserHydrated, auth.isMobileScreen);

  // Project-scoped effective RBAC resolution for current user + active project
  const effectiveAccess = useMemo(
    () => resolveEffectiveProjectAccess(auth.currentUser, data.activeProjectId),
    [auth.currentUser, data.activeProjectId]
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

  const [showIntro, setShowIntro] = useState<boolean>(false);
  const [introPage, setIntroPage] = useState<IntroPageId>('overview');

  const handleOpenIntro = useCallback((page?: IntroPageId) => {
    setIntroPage(typeof page === 'string' ? page : 'overview');
    setShowIntro(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const renderMainView = () => {
    // Dedicated Full-Screen Login Gate (when not logged in and not in guest preview mode)
    if (!auth.currentUser && !auth.isGuestMode) {
      return (
      <>
        <LoginView
          onLogin={auth.handleLogin}
          onFastSwitch={auth.handleFastSwitch}
          onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
          onContinueAsGuest={() => auth.setIsGuestMode(true)}
          users={auth.allUsers || []}
          isOnline={data.offlineSync.isOnline}
          onOpenIntro={handleOpenIntro}
        />

        {/* Super Admin Registration Modal */}
        <SuperAdminRegisterModal
          isOpen={auth.isSuperAdminModalOpen}
          onClose={() => auth.setIsSuperAdminModalOpen(false)}
          onRegister={auth.handleRegisterSuperAdmin}
          currentSuperAdmin={(auth.allUsers || []).find((u) => u?.isSuperAdmin || u?.role === 'SUPER_ADMIN')}
        />
      </>
      );
    }

    // Mobile Concierge View Mode
    if (auth.isMobileMode) {
      return (
        <>
          <MobileConciergeView
            currentUser={auth.currentUser}
            activeProject={(data.projects || []).find((p) => p?.id === data.activeProjectId) || null}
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
            onLogout={auth.handleLogout}
            serverStatus={data.serverStatus}
            isOnline={data.offlineSync.isOnline}
            isSyncing={data.offlineSync.isSyncing}
            pendingSyncCount={data.offlineSync.pendingCount}
            onManualSync={data.offlineSync.syncNow}
            onOpenIntro={handleOpenIntro}
          />

          {/* Team Member & Admin Login Modal */}
          <LoginModal
            isOpen={auth.isLoginModalOpen}
            onClose={() => auth.setIsLoginModalOpen(false)}
            onLogin={auth.handleLogin}
            onFastSwitch={auth.handleFastSwitch}
            onOpenSuperAdminRegister={() => {
              auth.setIsLoginModalOpen(false);
              auth.setIsSuperAdminModalOpen(true);
            }}
            users={auth.allUsers || []}
            currentUserId={auth.currentUser?.id}
          />

          {/* Super Admin Registration Modal */}
          <SuperAdminRegisterModal
            isOpen={auth.isSuperAdminModalOpen}
            onClose={() => auth.setIsSuperAdminModalOpen(false)}
            onRegister={auth.handleRegisterSuperAdmin}
            currentSuperAdmin={(auth.allUsers || []).find((u) => u?.isSuperAdmin || u?.role === 'SUPER_ADMIN')}
          />
        </>
      );
    }

    // Desktop Crisp Editorial Light Main Layout via Unified SejongLayout
    const mobileReturnBanner =
      auth.isMobileScreen && auth.viewModeOverride === 'desktop' ? (
        <div className="bg-[#F8F9FA] border-b-2 border-[#111111] px-4 py-2.5 flex items-center justify-between text-[14px] shrink-0 z-50">
          <span className="text-[#111111] font-medium truncate pr-2">
            모바일 화면에서 전체 관리자 모드를 표시 중입니다.
          </span>
          <button
            type="button"
            onClick={() => auth.setViewModeOverride('mobile')}
            className="px-3 py-1.5 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] text-[13px] font-bold transition cursor-pointer shrink-0"
          >
            모바일 뷰 복귀
          </button>
        </div>
      ) : null;

    const desktopHeader = (
      <Header
        currentTab={currentTab}
        onTabChange={handleTabChange}
        serverStatus={data.serverStatus}
        onResetData={data.handleResetData}
        isResetting={data.isResetting}
        activeProject={(data.projects || []).find((p) => p?.id === data.activeProjectId)}
        projects={data.projects || []}
        onActivateProject={data.handleActivateProject}
        onOpenProjectSelector={() => auth.setIsProjectSelectorOpen(true)}
        currentUser={auth.currentUser}
        onOpenLogin={() => auth.setIsLoginModalOpen(true)}
        onLogout={auth.handleLogout}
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
        {/* Global Tab Switching Unsaved Changes Modal */}
        <UnsavedChangesModal
          isOpen={Boolean(pendingTab)}
          targetName={
            pendingTab === 'landing'
              ? mask('메인 홈 · 통합 캘린더')
              : pendingTab === 'dashboard'
              ? mask('사역 대시보드')
              : pendingTab === 'mypage'
              ? '마이페이지'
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

        {/* Global Project Switcher Modal */}
        <ProjectSelectorModal
          isOpen={auth.isProjectSelectorOpen}
          onClose={() => auth.setIsProjectSelectorOpen(false)}
          projects={data.projects || []}
          activeProjectId={data.activeProjectId}
          onActivateProject={data.handleActivateProject}
          canManageProjects={effectiveAccess.permissions.canManageProjects}
          onOpenCreateProject={() => {
            if (!effectiveAccess.permissions.canManageProjects) return;
            auth.setIsProjectSelectorOpen(false);
            setCurrentTab('dashboard');
            setTriggerCreateProject(true);
          }}
          onNavigateToDashboard={() => {
            auth.setIsProjectSelectorOpen(false);
            setCurrentTab('dashboard');
          }}
        />

        {/* Super Admin Registration Modal */}
        <SuperAdminRegisterModal
          isOpen={auth.isSuperAdminModalOpen}
          onClose={() => auth.setIsSuperAdminModalOpen(false)}
          onRegister={auth.handleRegisterSuperAdmin}
          currentSuperAdmin={(auth.allUsers || []).find((u) => u?.isSuperAdmin || u?.role === 'SUPER_ADMIN')}
        />

        {/* Team Member & Admin Login Modal */}
        <LoginModal
          isOpen={auth.isLoginModalOpen}
          onClose={() => auth.setIsLoginModalOpen(false)}
          onLogin={auth.handleLogin}
          onFastSwitch={auth.handleFastSwitch}
          onOpenSuperAdminRegister={() => {
            auth.setIsLoginModalOpen(false);
            auth.setIsSuperAdminModalOpen(true);
          }}
          users={auth.allUsers || []}
          currentUserId={auth.currentUser?.id}
        />

        {/* Super Admin Permissions Manage Modal */}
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
      <SejongLayout
        contentWidth={currentTab === 'landing' ? 'full' : 'wide'}
        topBanner={mobileReturnBanner}
        header={desktopHeader}
        onNavigateFooterPage={handleOpenIntro}
        modals={desktopModals}
      >
        {data.loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#555555] space-y-4">
            <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[15px] font-medium tracking-tight text-[#111111] leading-relaxed">
              {mask('비전트립 사역 데이터를 불러오는 중입니다...')}
            </p>
          </div>
        ) : (
          <>
            {(() => {
              const req = TAB_PERMISSION_REQUIREMENTS[currentTab];
              if (!req || effectiveAccess.isSuperAdmin) return null;
              if (effectiveAccess.permissions[req.key]) return null;
              return (
                <div className="mb-6 px-4 py-3 bg-[#F8F9FA] border border-[#111111] flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
                  <span className="text-[#111111] font-medium">
                    <strong>열람 전용 ({SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]})</strong> ·{' '}
                    {effectiveAccess.isAuthenticated
                      ? `현재 프로젝트에서 '${mask(req.label)}' 등록·수정 권한이 없습니다. (담당 프로젝트 관리자 또는 최고 관리자 권한 필요)`
                      : '게스트 열람 모드입니다. 내용을 수정하려면 담당 관리자 계정으로 로그인해 주세요.'}
                  </span>
                  {!effectiveAccess.isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => auth.setIsLoginModalOpen(true)}
                      className="px-3.5 py-1.5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[12.5px] font-bold text-[#111111] transition cursor-pointer whitespace-nowrap"
                    >
                      관리자 로그인
                    </button>
                  )}
                </div>
              );
            })()}

            {currentTab === 'landing' && (
              <SejongLandingView
                allProjectsCalendar={data.allProjectsCalendar || []}
                projects={data.projects || []}
                activeProject={(data.projects || []).find((p) => p?.id === data.activeProjectId) || null}
                activeProjectId={data.activeProjectId}
                onActivateProject={data.handleActivateProject}
                onNavigateTab={handleTabChange}
                onTriggerCreateProject={handleTriggerCreateProject}
                onOpenIntro={handleOpenIntro}
                canManageProjects={effectiveAccess.permissions.canManageProjects}
              />
            )}

            {currentTab === 'dashboard' && (
              <ProjectDashboardView
                project={(data.projects || []).find((p) => p?.id === data.activeProjectId) || null}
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

            {currentTab === 'mypage' && auth.currentUser && (
              <MyPageView
                currentUser={auth.currentUser}
                linkedAttendee={(data.attendees || []).find((a) => a?.id === auth.currentUser?.attendeeId) || null}
                events={data.events || []}
                tasks={data.tasks || []}
                accommodations={data.accommodations || []}
                vehicles={data.vehicles || []}
                attendees={data.attendees || []}
                onToggleTask={data.handleToggleTask}
                onUpdateProfile={auth.handleUpdateProfile}
                onLogout={auth.handleLogout}
                onRefresh={data.loadData}
                onOpenPermissionsManage={() => auth.setIsPermissionsModalOpen(true)}
                onOpenSuperAdminConsole={() => handleTabChange('permissions')}
              />
            )}

            {currentTab === 'permissions' && (
              <SuperAdminView
                currentUser={auth.currentUser}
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
                onFastSwitch={auth.handleFastSwitch}
                onOpenSuperAdminRegister={() => auth.setIsSuperAdminModalOpen(true)}
                onResetData={data.handleResetData}
                isResetting={data.isResetting}
                onRefresh={data.loadData}
                onOpenLogin={() => auth.setIsLoginModalOpen(true)}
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
          </>
        )}
      </SejongLayout>
    );
  };

  return (
    <>
      <div className={showIntro ? 'hidden' : 'contents'}>
        {renderMainView()}
      </div>

      {/* Sejong-Style Full Single-Page Intro / Policy / Open Source Portal */}
      <IntroScreen
        isOpen={showIntro}
        initialPage={introPage}
        onPageChange={setIntroPage}
        onStartAsGuest={() => {
          auth.setIsGuestMode(true);
          setShowIntro(false);
        }}
        onStartWithPin={(_pin) => {
          auth.setIsGuestMode(true);
          setShowIntro(false);
        }}
        onOpenLogin={() => {
          setShowIntro(false);
          if (auth.currentUser || auth.isGuestMode) {
            auth.setIsLoginModalOpen(true);
          }
        }}
        onClose={() => {
          if (typeof window !== 'undefined') {
            localStorage.setItem('vita_intro_dismissed', 'true');
          }
          setShowIntro(false);
        }}
        isClosable={true}
      />
    </>
  );
}
