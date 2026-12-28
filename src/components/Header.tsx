import { useState, useRef, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Bed,
  Car,
  MapPin,
  Handshake,
  CheckSquare,
  RefreshCw,
  FileText,
  FileSpreadsheet,
  User,
  ShieldCheck,
  LogIn,
  Smartphone,
  ChevronDown,
  X,
  Menu,
  Check,
  Plus,
  Compass,
  Shield,
  Search,
  FolderKanban,
  KeyRound,
  Eye,
} from 'lucide-react';
import {
  MainTabType,
  VisionTripProject,
  UserAccount,
  DemoPersonaRole,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { ThemeSelector } from './ThemeSelector';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { IntroPageId } from './ViTAFooter';
import { ViTABrandMark } from './ViTALayout';
import {
  EffectiveProjectAccess,
  SHORT_ROLE_LABELS,
  DEMO_PERSONAS,
  ROLE_PERMISSION_STATUS_PILLS,
  isUserSuperAdmin,
} from '../utils/permissions';
import {
  DEMO_ROLE_ORDER,
  LOGISTICS_DOCS_SUBTABS,
  SearchableData,
  SearchMatchItem,
  getShortenedProjectTitle,
} from './header/headerConstants';
import { HeaderSystemMenu } from './header/HeaderSystemMenu';
import { HeaderMobileDrawer } from './header/HeaderMobileDrawer';

interface HeaderProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  serverStatus: 'connected' | 'connecting' | 'error';
  onResetData: () => void;
  isResetting: boolean;
  activeProject?: VisionTripProject | null;
  projects?: (ProjectWithStats | VisionTripProject)[];
  onActivateProject?: (id: string) => Promise<void>;
  onOpenProjectSelector?: () => void;
  currentUser?: UserAccount | null;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onOpenSuperAdminRegister?: () => void;
  onOpenPermissionsManage?: () => void;
  isOnline?: boolean;
  isSyncing?: boolean;
  pendingSyncCount?: number;
  onManualSync?: () => void;
  onSwitchToMobileMode?: () => void;
  onRefreshData?: () => Promise<void> | void;
  isRefreshingData?: boolean;
  onTriggerCreateProject?: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  searchableData?: SearchableData;
  effectiveAccess?: EffectiveProjectAccess;
  onOpenSuperAdminConsole?: () => void;
  isDemoMode?: boolean;
  demoRole?: DemoPersonaRole;
  onSwitchDemoRole?: (role: DemoPersonaRole) => void;
  onBackToPortal?: () => void;
  onEnterLoginFromDemo?: () => void;
  isMobileReturnMode?: boolean;
  onReturnToMobile?: () => void;
  canJoinViaCode?: boolean;
  onOpenJoinProject?: () => void;
}



export function Header({
  currentTab,
  onTabChange,
  onResetData,
  isResetting,
  activeProject,
  projects = [],
  onActivateProject,
  onOpenProjectSelector,
  currentUser,
  onOpenLogin,
  onLogout,
  onOpenSuperAdminRegister,
  onOpenPermissionsManage,
  isOnline = true,
  isSyncing = false,
  pendingSyncCount = 0,
  onManualSync,
  onSwitchToMobileMode,
  onTriggerCreateProject,
  onOpenIntro,
  searchableData,
  effectiveAccess,
  onOpenSuperAdminConsole,
  isDemoMode = false,
  demoRole = 'PROJECT_ADMIN',
  onSwitchDemoRole,
  onBackToPortal,
  onEnterLoginFromDemo,
  isMobileReturnMode = false,
  onReturnToMobile,
  canJoinViaCode = false,
  onOpenJoinProject,
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const isSuperAdmin = isUserSuperAdmin(currentUser);
  const effectiveRole = effectiveAccess
    ? effectiveAccess.effectiveRole
    : currentUser?.role || 'GUEST';
  const isTeamMemberOnly =
    Boolean(currentUser) && effectiveRole === 'MEMBER' && !isSuperAdmin;

  const canManageProjects = effectiveAccess
    ? effectiveAccess.permissions.canManageProjects
    : isSuperAdmin;
  const effectiveRoleLabel = SHORT_ROLE_LABELS[effectiveRole];
  const roleStatusPillLabel = ROLE_PERMISSION_STATUS_PILLS[effectiveRole];

  // Domain 1 sub-views (Unified 통합 콘솔 for SUPER_ADMIN; Dashboard/MyTrip for PROJECT_ADMIN)
  const dashboardSubTabs = useMemo<{ id: MainTabType; label: string; icon: typeof LayoutDashboard }[]>(() => {
    if (isSuperAdmin) {
      return [{ id: 'permissions', label: '통합 콘솔', icon: ShieldCheck }];
    }
    const items: { id: MainTabType; label: string; icon: typeof LayoutDashboard }[] = [
      { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
    ];
    if (currentUser) {
      items.push({ id: 'mypage', label: '내 트립', icon: User });
    }
    return items;
  }, [isSuperAdmin, currentUser]);

  const primaryDashboardTab: MainTabType = isSuperAdmin
    ? 'permissions'
    : isTeamMemberOnly
    ? 'mypage'
    : 'dashboard';

  const activeDashboardLabel = useMemo(() => {
    if (currentTab === 'permissions' || isSuperAdmin) return '통합 콘솔';
    if (currentTab === 'mypage') return isTeamMemberOnly ? '내 트립' : '대시보드';
    return '대시보드';
  }, [currentTab, isSuperAdmin, isTeamMemberOnly]);

  const currentLogisticsDocsTab = LOGISTICS_DOCS_SUBTABS.find((t) => t.id === currentTab);

  // Grouped, front-exposed icon-only primary navigation
  const primaryNavGroups = useMemo<
    {
      id: string;
      label: string;
      items: { id: MainTabType; label: string; icon: typeof LayoutDashboard }[];
    }[]
  >(() => {
    if (isTeamMemberOnly) {
      return [
        {
          id: 'overview',
          label: '내 트립',
          items: [{ id: 'mypage', label: '내 트립', icon: User }],
        },
        {
          id: 'ministry-team',
          label: '사역 · 팀',
          items: [
            { id: 'schedule', label: '사역 일정', icon: Calendar },
            { id: 'attendees', label: '선교 팀원', icon: Users },
          ],
        },
        {
          id: 'docs',
          label: '안내 문서',
          items: [{ id: 'documents', label: '안내 문서', icon: FileText }],
        },
      ];
    }

    const overviewItems: { id: MainTabType; label: string; icon: typeof LayoutDashboard }[] =
      isSuperAdmin
        ? [{ id: 'permissions', label: '통합 콘솔', icon: ShieldCheck }]
        : [
            { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
            ...(currentUser ? [{ id: 'mypage' as MainTabType, label: '내 트립', icon: User }] : []),
          ];

    return [
      {
        id: 'overview',
        label: isSuperAdmin ? '콘솔' : '개요',
        items: overviewItems,
      },
      {
        id: 'ministry-team',
        label: '사역 · 팀',
        items: [
          { id: 'schedule', label: '사역 일정', icon: Calendar },
          { id: 'attendees', label: '선교 팀원', icon: Users },
        ],
      },
      {
        id: 'admin-finance',
        label: '재정 · 문서 · 과제',
        items: [
          { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
          { id: 'documents', label: '선교 문서·안내', icon: FileText },
          { id: 'tasks', label: '준비 과제·물품', icon: CheckSquare },
        ],
      },
      {
        id: 'logistics',
        label: '현장 물류',
        items: [
          { id: 'accommodations', label: '숙소', icon: Bed },
          { id: 'vehicles', label: '차량', icon: Car },
          { id: 'venues', label: '예배·사역지', icon: MapPin },
          { id: 'vendors', label: '현지 협력처', icon: Handshake },
        ],
      },
    ];
  }, [isTeamMemberOnly, isSuperAdmin, currentUser]);

  // Global search state
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const systemMenuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  const searchMatches = useMemo<SearchMatchItem[]>(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q || !searchableData) return [];

    const results: SearchMatchItem[] = [];

    for (const evt of searchableData.events || []) {
      if (!evt) continue;
      if (
        (evt.title || '').toLowerCase().includes(q) ||
        (evt.location || '').toLowerCase().includes(q) ||
        (evt.category || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `evt-${evt.id}`,
          tab: 'schedule',
          categoryLabel: '사역 일정',
          title: mask(evt.title),
          subtitle: `${evt.date} ${evt.startTime || ''}${evt.location ? ` · ${mask(evt.location)}` : ''}`,
        });
      }
    }

    for (const att of searchableData.attendees || []) {
      if (!att) continue;
      if (
        (att.name || '').toLowerCase().includes(q) ||
        (att.role || '').toLowerCase().includes(q) ||
        (att.organization || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `att-${att.id}`,
          tab: 'attendees',
          categoryLabel: '선교 팀원',
          title: att.name,
          subtitle: `${mask(att.role)}${att.organization ? ` · ${mask(att.organization)}` : ''}`,
        });
      }
    }

    for (const doc of searchableData.documents || []) {
      if (!doc) continue;
      if (
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.docNumber || '').toLowerCase().includes(q) ||
        (doc.recipientName || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `doc-${doc.id}`,
          tab: 'documents',
          categoryLabel: isTeamMemberOnly ? '안내 문서' : '선교 문서·안내',
          title: mask(doc.title),
          subtitle: `${doc.docNumber} · ${mask(doc.recipientName)}`,
        });
      }
    }

    if (!isTeamMemberOnly) {
      for (const task of searchableData.tasks || []) {
        if (!task) continue;
        if (
          (task.title || '').toLowerCase().includes(q) ||
          (task.assignee || '').toLowerCase().includes(q) ||
          (task.category || '').toLowerCase().includes(q)
        ) {
          results.push({
            id: `task-${task.id}`,
            tab: 'tasks',
            categoryLabel: '준비 과제',
            title: mask(task.title),
            subtitle: `${task.dueDate}${task.assignee ? ` · ${task.assignee}` : ''}`,
          });
        }
      }

      for (const acc of searchableData.accommodations || []) {
        if (!acc) continue;
        if ((acc.name || '').toLowerCase().includes(q) || (acc.roomNumber || '').toLowerCase().includes(q)) {
          results.push({
            id: `acc-${acc.id}`,
            tab: 'accommodations',
            categoryLabel: '숙소',
            title: acc.roomNumber ? `${acc.name} (${acc.roomNumber})` : acc.name,
            subtitle: `${acc.roomType} · ${acc.status}`,
          });
        }
      }

      for (const veh of searchableData.vehicles || []) {
        if (!veh) continue;
        if ((veh.name || '').toLowerCase().includes(q) || (veh.driverName || '').toLowerCase().includes(q)) {
          results.push({
            id: `veh-${veh.id}`,
            tab: 'vehicles',
            categoryLabel: '차량',
            title: mask(veh.name),
            subtitle: `${veh.driverName || '기사 미정'} · ${veh.status}`,
          });
        }
      }

      for (const ven of searchableData.venues || []) {
        if (!ven) continue;
        if ((ven.name || '').toLowerCase().includes(q) || (ven.managerName || '').toLowerCase().includes(q)) {
          results.push({
            id: `ven-${ven.id}`,
            tab: 'venues',
            categoryLabel: '예배·사역지',
            title: mask(ven.name),
            subtitle: `${mask(ven.facilityType)} · ${ven.status}`,
          });
        }
      }

      for (const vnd of searchableData.vendors || []) {
        if (!vnd) continue;
        if ((vnd.name || '').toLowerCase().includes(q) || (vnd.contactPerson || '').toLowerCase().includes(q)) {
          results.push({
            id: `vnd-${vnd.id}`,
            tab: 'vendors',
            categoryLabel: '현지 협력처',
            title: mask(vnd.name),
            subtitle: `${mask(vnd.category)} · ${mask(vnd.contactPerson)}`,
          });
        }
      }
    }

    return results.slice(0, 8);
  }, [globalSearch, searchableData, mask, isTeamMemberOnly]);

  const handleSelectSearchMatch = (match: SearchMatchItem) => {
    onTabChange(match.tab);
    setGlobalSearch('');
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(target)) {
        setIsProjectDropdownOpen(false);
      }
      if (systemMenuRef.current && !systemMenuRef.current.contains(target)) {
        setIsSystemMenuOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setIsSearchOpen(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(target)) {
        setIsMobileSearchOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProjectDropdownOpen(false);
        setIsSystemMenuOpen(false);
        setIsMobileDrawerOpen(false);
        setIsSearchOpen(false);
        setIsMobileSearchOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen]);

  const activeMobileLabel = useMemo(() => {
    if (currentTab === 'permissions') return '통합 콘솔';
    if (currentTab === 'mypage') return isSuperAdmin ? '통합 콘솔' : '내 트립';
    if (currentTab === 'schedule') return '사역 일정';
    if (currentTab === 'attendees') return '선교 팀원';
    if (currentTab === 'documents' && isTeamMemberOnly) return '안내 문서';
    if (currentTab === 'budget') return '선교 재정';
    if (currentLogisticsDocsTab) return currentLogisticsDocsTab.label;
    return activeDashboardLabel;
  }, [currentTab, currentLogisticsDocsTab, activeDashboardLabel, isTeamMemberOnly, isSuperAdmin]);

  return (
    <header className="bg-white dark:bg-canvas sticky top-0 z-40 no-print">
      {/* TIER 1: Sleek Single Utility Bar (max height 44px)
          Merges Project Switcher, Offline Sync, Demo Role Bar, Global Search, and Theme/Camouflage/Account Controls */}
      <div className="bg-sub border-b border-line h-[44px] max-h-[44px] flex items-center">
        <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left Cluster: Scope / Project Switcher + Sync Status + Merged Demo Role Switcher */}
          <div className="flex items-center gap-2 min-w-0">
            {isSuperAdmin && currentTab === 'permissions' ? (
              <div
                className="h-7 flex items-center gap-1.5 px-2.5 bg-elevated border border-line rounded-[4px] text-[12px] font-bold text-ink-secondary shrink-0"
                title="관리자 통합 범위"
              >
                <FolderKanban className="w-3.5 h-3.5 text-accent shrink-0" />
                <span className="truncate">전체 비전트립 · {projects.length}개</span>
              </div>
            ) : activeProject ? (
              <div className="relative min-w-0" ref={projectDropdownRef}>
                <button
                  type="button"
                  id="open-project-selector-header-btn"
                  onClick={() => {
                    if (projects && projects.length > 0) {
                      setIsProjectDropdownOpen((prev) => !prev);
                    } else if (onOpenProjectSelector) {
                      onOpenProjectSelector();
                    }
                  }}
                  className="h-7 flex items-center gap-1.5 px-2 bg-white hover:bg-elevated dark:hover:bg-surface-hover-strong border border-line-strong hover:border-accent/18 dark:hover:border-accent rounded-[4px] transition text-left cursor-pointer max-w-[145px] sm:max-w-[200px] lg:max-w-[240px] min-w-0"
                  title={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 전환)`}
                  aria-label={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 전환)`}
                  aria-expanded={isProjectDropdownOpen}
                >
                  <FolderKanban className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="font-bold text-[12.5px] text-ink truncate min-w-0">
                    {mask(activeProject.name)}
                  </span>
                  {activeProject.country && (
                    <span className="hidden xl:inline px-1.5 py-0.5 text-[11px] font-bold bg-highlight-soft text-highlight border border-highlight-border rounded-[3px] leading-none shrink-0">
                      {mask(activeProject.country)}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-ink-muted dark:text-ink-secondary shrink-0 transition-transform ${
                      isProjectDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isProjectDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-68 sm:w-76 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl p-2 z-50">
                    <div className="max-h-60 overflow-y-auto space-y-1 custom-scrollbar">
                      {projects.map((proj) => {
                        const isActive = proj.id === activeProject.id;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={async () => {
                              if (onActivateProject && proj.id !== activeProject.id) {
                                await onActivateProject(proj.id);
                              }
                              onTabChange(
                                isSuperAdmin
                                  ? currentTab === 'dashboard' || currentTab === 'mypage'
                                    ? 'permissions'
                                    : currentTab
                                  : isTeamMemberOnly
                                  ? 'mypage'
                                  : 'dashboard'
                              );
                              setIsProjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-[4px] transition cursor-pointer flex items-center justify-between gap-2 border ${
                              isActive
                                ? 'bg-accent-soft border-accent-soft-border text-accent dark:bg-elevated dark:border-accent dark:text-ink font-bold'
                                : 'border-transparent text-ink-secondary hover:bg-surface-hover hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink'
                            }`}
                          >
                            <span className="text-[13.5px] truncate flex-1 tracking-tight" title={mask(proj.name)}>
                              {getShortenedProjectTitle(mask(proj.name))}
                            </span>
                            {isActive && <Check className="w-4 h-4 text-accent shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {(onOpenProjectSelector || (canJoinViaCode && onOpenJoinProject)) && (
                      <div className="pt-1.5 mt-1.5 border-t border-line space-y-1">
                        {canJoinViaCode && onOpenJoinProject && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsProjectDropdownOpen(false);
                              onOpenJoinProject();
                            }}
                            className="w-full px-3 py-1.5 rounded-[4px] text-[12.5px] font-bold text-accent bg-accent-soft hover:bg-accent hover:text-accent-ink text-left transition cursor-pointer flex items-center gap-1.5"
                          >
                            <KeyRound className="w-3.5 h-3.5 shrink-0" />
                            <span>+ 참여 코드로 프로젝트 합류</span>
                          </button>
                        )}
                        {onOpenProjectSelector && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsProjectDropdownOpen(false);
                              onOpenProjectSelector();
                            }}
                            className="w-full px-3 py-1.5 rounded-[4px] text-[12.5px] font-bold text-accent hover:bg-surface-hover text-left transition cursor-pointer"
                          >
                            전체 프로젝트 목록 보기
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <span className="text-[12.5px] font-bold text-ink-secondary truncate">
                {terms.brandName}
              </span>
            )}

            {/* Offline Sync Indicator + Manual Sync */}
            <div className="flex items-center gap-1.5 pl-2 border-l border-line-strong shrink-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  !isOnline
                    ? 'bg-status-amber'
                    : isSyncing
                    ? 'bg-status-blue'
                    : 'bg-status-emerald'
                }`}
                title={
                  !isOnline
                    ? `오프라인 (${pendingSyncCount}건 동기화 대기)`
                    : isSyncing
                    ? '동기화 진행 중'
                    : '실시간 동기화됨'
                }
                aria-label={
                  !isOnline
                    ? `오프라인 (${pendingSyncCount}건 동기화 대기)`
                    : isSyncing
                    ? '동기화 진행 중'
                    : '실시간 동기화됨'
                }
              />

              {onManualSync && (
                <button
                  type="button"
                  id="manual-offline-sync-btn"
                  onClick={onManualSync}
                  disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                  className="relative w-7 h-7 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover border border-line-strong hover:border-accent dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-line-strong transition cursor-pointer disabled:opacity-40 flex items-center justify-center shrink-0"
                  title={
                    isSyncing
                      ? '서버와 데이터 동기화 진행 중...'
                      : !isOnline
                      ? `오프라인 모드 (${pendingSyncCount}건 동기화 대기)`
                      : pendingSyncCount > 0
                      ? `온라인: ${pendingSyncCount}건 대기 중 (클릭하여 동기화)`
                      : '온라인: 실시간 연동 완료 (클릭하여 새로고침)'
                  }
                  aria-label={
                    isSyncing
                      ? '서버와 데이터 동기화 진행 중'
                      : !isOnline
                      ? `오프라인 모드 ${pendingSyncCount}건 대기`
                      : '온라인 실시간 연동 완료'
                  }
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-accent' : ''}`} />
                  {!isOnline && pendingSyncCount === 0 && (
                    <span className="xl:hidden absolute -top-1 -right-1 w-2 h-2 rounded-full bg-status-amber" />
                  )}
                  {pendingSyncCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-status-coral text-white dark:text-accent-ink font-bold text-[11px] flex items-center justify-center leading-none tabular-nums">
                      {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Merged Demo Mode Role Switcher (inline inside Utility Bar) */}
            {isDemoMode && onSwitchDemoRole && (
              <div
                role="region"
                aria-label="데모 체험 역할 전환 바"
                className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-line-strong shrink-0"
              >
                <span className="hidden lg:inline text-[11.5px] font-bold text-highlight whitespace-nowrap">
                  데모
                </span>
                <div
                  role="group"
                  aria-label="데모 체험 역할 선택"
                  className="h-7 inline-flex items-center rounded-[4px] border border-line-strong bg-surface dark:bg-elevated overflow-hidden"
                >
                  {DEMO_ROLE_ORDER.map((role) => {
                    const spec = DEMO_PERSONAS[role];
                    const isActive = demoRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => onSwitchDemoRole(role)}
                        aria-pressed={isActive}
                        title={`${spec.shortLabel} 역할로 전환`}
                        className={`h-full px-2 text-[11.5px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-accent text-accent-ink'
                            : 'text-ink-secondary hover:text-ink hover:bg-surface-hover dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover-strong'
                        }`}
                      >
                        {spec.shortLabel}
                      </button>
                    );
                  })}
                </div>
                {(onEnterLoginFromDemo || onOpenLogin) && (
                  <button
                    type="button"
                    onClick={() => (onEnterLoginFromDemo ? onEnterLoginFromDemo() : onOpenLogin?.())}
                    className="w-7 h-7 rounded-[4px] bg-surface hover:bg-surface-hover text-accent border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-accent dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
                    title="실제 계정 로그인"
                    aria-label="실제 계정 로그인"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                )}
                {onBackToPortal && (
                  <button
                    type="button"
                    onClick={onBackToPortal}
                    className="hidden md:flex w-7 h-7 rounded-[4px] bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:hover:text-accent dark:border-line-strong transition cursor-pointer items-center justify-center shrink-0"
                    title="메인 포털로 돌아가기"
                    aria-label="메인 포털로 돌아가기"
                  >
                    <Compass className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Cluster: Global Search + Theme / Camouflage / Account Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop/Tablet Inline Global Search (sm+) */}
            <div className="hidden sm:block relative w-36 md:w-48 lg:w-56 xl:w-64 shrink-0" ref={searchBoxRef}>
              <div className="h-7 flex items-center gap-1.5 px-2.5 bg-surface dark:bg-elevated border border-line-strong focus-within:border-accent rounded-[4px] transition">
                <Search className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                <input
                  type="text"
                  id="global-gnb-search-input"
                  value={globalSearch}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchMatches.length > 0) {
                      e.preventDefault();
                      handleSelectSearchMatch(searchMatches[0]);
                    }
                  }}
                  placeholder={mask('통합 검색...')}
                  aria-label={mask('통합 검색')}
                  className="w-full !bg-transparent !border-0 !shadow-none !p-0 text-[12.5px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:!outline-hidden focus:!shadow-none min-w-0"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalSearch('');
                      setIsSearchOpen(false);
                    }}
                    className="text-ink-muted hover:text-ink dark:text-ink-muted dark:hover:text-ink transition cursor-pointer shrink-0"
                    title="검색어 지우기"
                    aria-label="검색어 지우기"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {isSearchOpen && globalSearch.trim().length > 0 && (
                <div className="absolute top-full right-0 mt-1.5 w-80 sm:w-96 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl z-50 max-h-96 overflow-y-auto custom-scrollbar divide-y divide-line">
                  {searchMatches.length === 0 ? (
                    <div className="px-4 py-6 text-center text-[13.5px] text-ink-muted">
                      '{globalSearch}'에 대한 검색 결과가 없습니다.
                    </div>
                  ) : (
                    searchMatches.map((match) => (
                      <button
                        key={match.id}
                        type="button"
                        onClick={() => handleSelectSearchMatch(match)}
                        className="w-full px-4 py-2.5 text-left hover:bg-surface-hover transition cursor-pointer flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-bold text-ink truncate">{match.title}</p>
                          <p className="text-[12.5px] text-ink-secondary truncate mt-0.5">{match.subtitle}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[11.5px] font-bold bg-highlight-soft border border-highlight-border text-highlight rounded-[3px] shrink-0">
                          {mask(match.categoryLabel)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Mobile (< sm) Compact Search Icon Trigger */}
            <div className="sm:hidden relative" ref={mobileSearchRef}>
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                className="w-7 h-7 rounded-[4px] bg-white text-ink-secondary border border-line-strong hover:border-accent dark:bg-elevated dark:text-ink-secondary dark:border-line-strong transition cursor-pointer flex items-center justify-center"
                title={mask('통합 검색')}
                aria-label={mask('통합 검색')}
                aria-expanded={isMobileSearchOpen}
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              {isMobileSearchOpen && (
                <div className="fixed inset-x-3 top-[48px] bg-surface border border-line rounded-[6px] shadow-xl p-2.5 z-50">
                  <div className="flex items-center gap-2 px-2.5 py-1.5 bg-elevated border border-line-strong rounded-[4px]">
                    <Search className="w-4 h-4 text-ink-muted shrink-0" />
                    <input
                      type="text"
                      autoFocus
                      value={globalSearch}
                      onChange={(e) => setGlobalSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && searchMatches.length > 0) {
                          e.preventDefault();
                          handleSelectSearchMatch(searchMatches[0]);
                        }
                      }}
                      placeholder={mask('일정·팀원·문서 검색...')}
                      aria-label={mask('모바일 통합 검색')}
                      className="w-full !bg-transparent !border-0 !shadow-none !p-0 text-[14px] text-ink placeholder-ink-muted focus:!outline-hidden focus:!shadow-none"
                    />
                    {globalSearch && (
                      <button
                        type="button"
                        onClick={() => setGlobalSearch('')}
                        className="text-ink-muted hover:text-ink dark:text-ink-muted"
                        title="검색어 지우기"
                        aria-label="검색어 지우기"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {globalSearch.trim().length > 0 && (
                    <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-line">
                      {searchMatches.length === 0 ? (
                        <p className="py-4 text-center text-[13px] text-ink-muted">
                          검색 결과가 없습니다.
                        </p>
                      ) : (
                        searchMatches.map((match) => (
                          <button
                            key={match.id}
                            type="button"
                            onClick={() => handleSelectSearchMatch(match)}
                            className="w-full py-2.5 px-2 text-left flex items-center justify-between gap-2 hover:bg-surface-hover rounded-[4px]"
                          >
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-ink truncate">{match.title}</p>
                              <p className="text-[12px] text-ink-secondary truncate">{match.subtitle}</p>
                            </div>
                            <span className="text-[11px] font-bold text-highlight shrink-0">
                              {mask(match.categoryLabel)}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 6-Theme Selector (Icon-Only Popover Trigger) */}
            <ThemeSelector variant="popover" size="sm" id="header-theme-toggle-btn" />

            {/* Security Camouflage Toggle (Icon-Only) */}
            <button
              type="button"
              id="header-camouflage-toggle-btn"
              onClick={toggleCamouflage}
              className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border shrink-0 ${
                isCamouflage
                  ? 'bg-highlight text-white border-highlight dark:bg-accent dark:text-accent-ink dark:border-accent'
                  : 'bg-surface text-ink-secondary border-line-strong hover:border-accent hover:text-ink hover:bg-surface-hover dark:bg-elevated dark:hover:bg-surface-hover-strong'
              }`}
              title={
                isCamouflage
                  ? '보안 모드 활성화됨 (클릭하여 일반 모드로 전환 · Alt+C)'
                  : '보안 모드 비활성화 (민감 선교 용어 마스킹 · Alt+C)'
              }
              aria-label={
                isCamouflage
                  ? '보안 모드 활성화됨 (일반 모드로 전환)'
                  : '보안 모드 활성화 (민감 용어 마스킹)'
              }
              aria-pressed={isCamouflage}
            >
              <Shield className="w-3.5 h-3.5" />
            </button>

            {/* Desktop/Tablet (>= md): System & Account Dropdown Trigger (Icon-Only) */}
            <div className="hidden md:block relative shrink-0" ref={systemMenuRef}>
              <button
                type="button"
                id="header-system-menu-btn"
                onClick={() => setIsSystemMenuOpen((prev) => !prev)}
                className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
                  isSystemMenuOpen
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-white text-ink border-line-strong hover:border-accent hover:bg-elevated dark:text-ink dark:border-line-strong dark:hover:border-line-strong dark:hover:bg-surface-hover-strong'
                }`}
                title="시스템 관리 및 계정 메뉴"
                aria-label="시스템 관리 및 계정 메뉴"
                aria-expanded={isSystemMenuOpen}
                aria-haspopup="true"
              >
                {currentUser ? (
                  <div
                    className={`w-5 h-5 rounded-full font-bold text-[11.5px] flex items-center justify-center leading-none ${
                      isSystemMenuOpen
                        ? 'bg-white text-accent dark:bg-canvas dark:text-accent'
                        : 'bg-accent text-accent-ink'
                    }`}
                  >
                    {currentUser.name.slice(0, 1)}
                  </div>
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
              </button>

              {isSystemMenuOpen && (
                <HeaderSystemMenu
                  currentTab={currentTab}
                  onTabChange={onTabChange}
                  currentUser={currentUser}
                  activeProject={activeProject}
                  effectiveAccess={effectiveAccess}
                  effectiveRoleLabel={effectiveRoleLabel}
                  isSuperAdmin={isSuperAdmin}
                  isTeamMemberOnly={isTeamMemberOnly}
                  canManageProjects={canManageProjects}
                  canJoinViaCode={canJoinViaCode}
                  isDemoMode={isDemoMode}
                  isResetting={isResetting}
                  isInstalled={isInstalled}
                  isInstallable={isInstallable}
                  isIOS={isIOS}
                  onClose={() => setIsSystemMenuOpen(false)}
                  onOpenLogin={onOpenLogin}
                  onEnterLoginFromDemo={onEnterLoginFromDemo}
                  onLogout={onLogout}
                  onTriggerCreateProject={onTriggerCreateProject}
                  onOpenJoinProject={onOpenJoinProject}
                  onSwitchToMobileMode={onSwitchToMobileMode}
                  onOpenSuperAdminConsole={onOpenSuperAdminConsole}
                  onOpenPermissionsManage={onOpenPermissionsManage}
                  onOpenSuperAdminRegister={onOpenSuperAdminRegister}
                  onOpenIntro={onOpenIntro}
                  onResetData={onResetData}
                  onShowIOSGuide={() => setShowIOSGuide(true)}
                  onInstallPWA={install}
                />
              )}
            </div>

            {/* MOBILE (< md): Hamburger Button (Icon-Only per RULE[AGENTS_md]) */}
            <button
              type="button"
              id="mobile-hamburger-btn"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-7 h-7 rounded-[4px] text-ink bg-surface hover:bg-surface-hover border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
              title="전체 사역 및 시스템 메뉴 열기"
              aria-label="전체 사역 및 시스템 메뉴 열기"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TIER 2: Streamlined Primary Navigation Bar (max height 56px, 5 Clear Operational Domains) */}
      <div className="bg-white dark:bg-canvas border-b border-line h-[56px] max-h-[56px] flex items-center">
        <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-3 md:gap-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange(primaryDashboardTab)}
            className="flex items-center text-left group cursor-pointer focus:outline-hidden shrink-0"
            title={`${terms.brandName} 대시보드로 이동`}
            aria-label={`${terms.brandName} 대시보드로 이동`}
          >
            <ViTABrandMark brandName={terms.brandName} brandSub={terms.brandSub} />
          </button>

          {/* Desktop & Tablet (>= md): Grouped, Front-Exposed Icon-Only Primary Navigation */}
          <nav
            className="hidden md:flex items-center gap-2 lg:gap-2.5 h-full"
            aria-label={isTeamMemberOnly ? '팀 멤버 워크스페이스 내비게이션' : mask('주요 메뉴 내비게이션')}
          >
            {primaryNavGroups.map((group) => (
              <div
                key={group.id}
                role="group"
                aria-label={mask(group.label)}
                className="flex items-center gap-0.5 p-0.5 rounded-[7px] bg-sub/80 dark:bg-elevated/60 border border-line"
              >
                {group.items.map((item) => {
                  const isActive = currentTab === item.id;
                  const Icon = item.icon;
                  const label = mask(item.label);
                  return (
                    <button
                      key={item.id}
                      id={`tab-button-${item.id}`}
                      type="button"
                      onClick={() => onTabChange(item.id)}
                      title={label}
                      aria-label={label}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative w-8 h-8 lg:w-9 lg:h-8 rounded-[5px] flex items-center justify-center transition cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-accent text-accent-ink shadow-xs'
                          : 'text-ink-secondary hover:text-ink hover:bg-surface dark:hover:bg-surface-hover-strong'
                      }`}
                    >
                      <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={isActive ? 2.2 : 1.85} />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-100 absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 rounded-[4px] bg-ink text-surface text-[11.5px] font-semibold whitespace-nowrap shadow-md z-50"
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Right Action Slot (Compact Role Label + Icon-Only Actions) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!isSuperAdmin && (
              <span
                id="header-role-status-pill"
                className="hidden xl:inline-flex items-center gap-1 px-1.5 text-[11.5px] font-semibold text-ink-muted whitespace-nowrap shrink-0"
                title={mask(roleStatusPillLabel)}
              >
                {effectiveRole === 'PROJECT_ADMIN' ? (
                  <LayoutDashboard className="w-3.5 h-3.5 shrink-0 text-accent" />
                ) : (
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{mask(effectiveRoleLabel)}</span>
              </span>
            )}

            {/* Mobile (< md): Current Domain Quick Chip opening Drawer */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden h-8 px-2.5 rounded-[6px] bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent dark:border-accent text-[12.5px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="사역 도메인 메뉴 열기"
            >
              <span>{mask(activeMobileLabel)}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isMobileReturnMode && onReturnToMobile ? (
              <button
                type="button"
                onClick={onReturnToMobile}
                className="w-8 h-8 rounded-[6px] bg-highlight hover:opacity-90 text-white dark:bg-accent dark:text-accent-ink transition cursor-pointer shrink-0 inline-flex items-center justify-center"
                title="모바일 뷰 복귀"
                aria-label="모바일 뷰 복귀"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            ) : canManageProjects && !isDemoMode && onTriggerCreateProject ? (
              <button
                type="button"
                onClick={onTriggerCreateProject}
                className="hidden md:inline-flex w-8 h-8 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer shrink-0 items-center justify-center"
                title={mask('새 비전트립 프로젝트 등록')}
                aria-label={mask('새 비전트립 프로젝트 등록')}
              >
                <Plus className="w-4 h-4" />
              </button>
            ) : onSwitchToMobileMode ? (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="hidden lg:inline-flex w-8 h-8 rounded-[6px] bg-elevated hover:bg-surface-hover-strong text-ink-secondary hover:text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:hover:text-ink dark:border-line-strong transition cursor-pointer shrink-0 items-center justify-center"
                title={isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰로 전환' : '모바일 현장 운영 뷰로 전환'}
                aria-label={isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰로 전환' : '모바일 현장 운영 뷰로 전환'}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <HeaderMobileDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        currentTab={currentTab}
        onTabChange={onTabChange}
        currentUser={currentUser}
        activeProject={activeProject}
        effectiveAccess={effectiveAccess}
        effectiveRole={effectiveRole}
        effectiveRoleLabel={effectiveRoleLabel}
        roleStatusPillLabel={roleStatusPillLabel}
        isSuperAdmin={isSuperAdmin}
        isTeamMemberOnly={isTeamMemberOnly}
        canJoinViaCode={canJoinViaCode}
        isDemoMode={isDemoMode}
        demoRole={demoRole}
        onSwitchDemoRole={onSwitchDemoRole}
        dashboardSubTabs={dashboardSubTabs}
        isOnline={isOnline}
        isSyncing={isSyncing}
        isResetting={isResetting}
        isInstalled={isInstalled}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onManualSync={onManualSync}
        onOpenProjectSelector={onOpenProjectSelector}
        onOpenJoinProject={onOpenJoinProject}
        onSwitchToMobileMode={onSwitchToMobileMode}
        onOpenPermissionsManage={onOpenPermissionsManage}
        onOpenSuperAdminRegister={onOpenSuperAdminRegister}
        onOpenIntro={onOpenIntro}
        onResetData={onResetData}
        onShowIOSGuide={() => setShowIOSGuide(true)}
        onInstallPWA={install}
        onEnterLoginFromDemo={onEnterLoginFromDemo}
        onOpenLogin={onOpenLogin}
        onLogout={onLogout}
      />

      {/* iOS PWA Install Guide Modal */}
      <BaseModal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        size="sm"
        icon={<Smartphone className="w-4 h-4" />}
        title="iOS 홈 화면에 앱 추가"
        subtitle="Safari 브라우저에서 간편하게 앱처럼 설치하세요"
        footerActions={
          <ModalIconActionButton
            variant="primary"
            onClick={() => setShowIOSGuide(false)}
            icon={<Check className="w-4 h-4" />}
            label="안내 창 닫기 확인"
          />
        }
      >
        <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
          <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
          <div className="bg-elevated p-4 space-y-2 border border-line rounded-[6px] text-ink">
            <p>1. Safari 하단 툴바의 <strong className="text-accent">공유</strong> 버튼을 탭합니다.</p>
            <p>2. 메뉴에서 <strong className="text-accent">홈 화면에 추가</strong>를 선택합니다.</p>
          </div>
        </div>
      </BaseModal>
    </header>
  );
}
