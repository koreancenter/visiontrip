import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Home,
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
  UserPlus,
  LogIn,
  LogOut,
  Smartphone,
  RotateCcw,
  Download,
  ChevronDown,
  X,
  Menu,
  Check,
  Plus,
  Compass,
  Shield,
  Search,
  Zap,
  FolderKanban,
  KeyRound,
  Eye,
} from 'lucide-react';
import {
  MainTabType,
  VisionTripProject,
  UserAccount,
  ScheduleEvent,
  Attendee,
  Task,
  OfficialDocument,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  DemoPersonaRole,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { useFieldPower } from '../context/FieldPowerContext';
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

interface SearchableData {
  events: ScheduleEvent[];
  attendees: Attendee[];
  tasks: Task[];
  documents: OfficialDocument[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
}

interface SearchMatchItem {
  id: string;
  tab: MainTabType;
  categoryLabel: string;
  title: string;
  subtitle: string;
}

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

function getShortenedProjectTitle(name: string): string {
  if (!name) return '';
  const clean = name.replace(/\.\.\.$/, '').trim();
  if (clean.length <= 22) return clean;
  return `${clean.slice(0, 20).trim()}...`;
}

const DEMO_ROLE_ORDER: DemoPersonaRole[] = ['SUPER_ADMIN', 'PROJECT_ADMIN', 'MEMBER'];

// Domain 5: Logistics & Docs (선교 문서·안내 + 현장 물류 서브메뉴)
const LOGISTICS_DOCS_SUBTABS: {
  id: MainTabType;
  label: string;
  shortLabel: string;
  icon: typeof FileText;
  group: 'docs' | 'logistics';
}[] = [
  { id: 'documents', label: '선교 문서·안내', shortLabel: '문서·안내', icon: FileText, group: 'docs' },
  { id: 'accommodations', label: '숙소', shortLabel: '숙소', icon: Bed, group: 'logistics' },
  { id: 'vehicles', label: '차량', shortLabel: '차량', icon: Car, group: 'logistics' },
  { id: 'vendors', label: '현지 협력처', shortLabel: '현지 협력처', icon: Handshake, group: 'logistics' },
  { id: 'venues', label: '예배·사역지', shortLabel: '예배·사역지', icon: MapPin, group: 'logistics' },
  { id: 'tasks', label: '준비 과제·물품', shortLabel: '준비 과제', icon: CheckSquare, group: 'logistics' },
];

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
  const {
    effectiveType,
    isSlowNetwork,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();

  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isDashboardMenuOpen, setIsDashboardMenuOpen] = useState(false);
  const [isLogisticsOpen, setIsLogisticsOpen] = useState(false);
  const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [showMoreSystemTools, setShowMoreSystemTools] = useState(false);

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

  // Domain 1 sub-views (Unified 통합 콘솔 for SUPER_ADMIN; Dashboard/Home/MyTrip for PROJECT_ADMIN)
  const dashboardSubTabs = useMemo<{ id: MainTabType; label: string; icon: typeof LayoutDashboard }[]>(() => {
    if (isSuperAdmin) {
      return [{ id: 'permissions', label: '통합 콘솔', icon: ShieldCheck }];
    }
    const items: { id: MainTabType; label: string; icon: typeof LayoutDashboard }[] = [
      { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
      { id: 'landing', label: '통합 캘린더 · 홈', icon: Home },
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

  const isDashboardDomainActive =
    currentTab === 'dashboard' ||
    currentTab === 'permissions' ||
    currentTab === 'landing' ||
    currentTab === 'mypage';

  const activeDashboardLabel = useMemo(() => {
    if (currentTab === 'permissions' || isSuperAdmin) return '통합 콘솔';
    if (currentTab === 'landing') return '통합 홈';
    if (currentTab === 'mypage') return isTeamMemberOnly ? '내 트립' : '대시보드';
    return '대시보드';
  }, [currentTab, isSuperAdmin, isTeamMemberOnly]);

  const isLogisticsDocsActive = LOGISTICS_DOCS_SUBTABS.some((t) => t.id === currentTab);
  const currentLogisticsDocsTab = LOGISTICS_DOCS_SUBTABS.find((t) => t.id === currentTab);

  // Global search state
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const dashboardDropdownRef = useRef<HTMLDivElement>(null);
  const logisticsDropdownRef = useRef<HTMLDivElement>(null);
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
      if (dashboardDropdownRef.current && !dashboardDropdownRef.current.contains(target)) {
        setIsDashboardMenuOpen(false);
      }
      if (logisticsDropdownRef.current && !logisticsDropdownRef.current.contains(target)) {
        setIsLogisticsOpen(false);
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
        setIsDashboardMenuOpen(false);
        setIsLogisticsOpen(false);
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
                                  ? currentTab === 'dashboard' || currentTab === 'landing' || currentTab === 'mypage'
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
                                : 'border-transparent text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink'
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
              <div
                className="hidden xl:flex items-center gap-1.5 text-[12px] font-medium text-ink-secondary whitespace-nowrap"
                title={
                  !isOnline
                    ? `오프라인 (${pendingSyncCount}건 동기화 대기)`
                    : isSyncing
                    ? '동기화 진행 중'
                    : '실시간 동기화됨'
                }
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    !isOnline
                      ? 'bg-status-amber'
                      : isSyncing
                      ? 'bg-[#1E3A8A] dark:bg-[#93C5FD]'
                      : 'bg-[#15803D] dark:bg-[#6EE7B7]'
                  }`}
                />
                <span>
                  {!isOnline
                    ? `오프라인(${pendingSyncCount})`
                    : isSyncing
                    ? '동기화 중'
                    : '동기화됨'}
                </span>
              </div>

              {onManualSync && (
                <button
                  type="button"
                  id="manual-offline-sync-btn"
                  onClick={onManualSync}
                  disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                  className="relative w-7 h-7 rounded-[4px] text-ink-secondary hover:text-ink bg-white hover:bg-[#F8FAFC] border border-line-strong hover:border-accent dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-line-strong transition cursor-pointer disabled:opacity-40 flex items-center justify-center shrink-0"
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
                    <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-accent-ink font-bold text-[10px] flex items-center justify-center leading-none">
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
                            : 'text-ink-secondary hover:text-ink hover:bg-[#F8FAFC] dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover-strong'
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
                    className="w-7 h-7 rounded-[4px] bg-white hover:bg-[#F8FAFC] text-accent border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-accent dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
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
                    className="hidden md:flex w-7 h-7 rounded-[4px] bg-white hover:bg-[#F8FAFC] text-ink-secondary hover:text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:hover:text-accent dark:border-line-strong transition cursor-pointer items-center justify-center shrink-0"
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
                <div className="absolute top-full right-0 mt-1.5 w-76 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl py-2 z-50">
                  {currentUser ? (
                    <div className="px-4 py-3 border-b border-line mb-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-accent text-accent-ink font-bold text-[13px] flex items-center justify-center shrink-0">
                            {currentUser.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[15px] text-ink truncate">{currentUser.name}</p>
                            <p className="text-[12.5px] text-ink-secondary truncate">
                              {isDemoMode ? '데모 체험 · ' : ''}
                              {SHORT_ROLE_LABELS[currentUser.role]}
                              {activeProject && !isSuperAdmin
                                ? ` · ${effectiveRoleLabel}${
                                    effectiveAccess?.duty ? ` (${effectiveAccess.duty})` : ''
                                  }`
                                : ''}
                            </p>
                          </div>
                        </div>
                        {isSuperAdmin && (
                          <span className="px-2 py-0.5 text-[11px] font-bold bg-highlight-soft text-highlight border border-highlight-border rounded-[3px]">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    onOpenLogin && (
                      <div className="px-4 py-3 border-b border-line mb-1">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full py-2 text-center text-[14.5px] font-bold bg-accent hover:bg-accent-hover text-accent-ink rounded-[4px] transition cursor-pointer"
                        >
                          팀원 로그인
                        </button>
                      </div>
                    )
                  )}

                  {canManageProjects && !isDemoMode && onTriggerCreateProject && (
                    <div className="px-2 py-1.5 border-b border-line">
                      <button
                        type="button"
                        id="menu-create-project-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          onTriggerCreateProject();
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] font-bold text-accent hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Plus className="w-4 h-4 text-accent" />
                          <span>새 프로젝트 만들기</span>
                        </div>
                      </button>
                    </div>
                  )}

                  <div className="px-2 py-2">
                    {currentUser && !isSuperAdmin && (
                      <button
                        type="button"
                        id="menu-mypage-btn"
                        onClick={() => {
                          onTabChange('mypage');
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <User className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                        <span>내 트립 (마이페이지)</span>
                      </button>
                    )}
                    {canJoinViaCode && onOpenJoinProject && (
                      <button
                        type="button"
                        id="menu-join-project-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          onOpenJoinProject();
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-accent hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-bold"
                      >
                        <KeyRound className="w-4 h-4 text-accent" />
                        <span>+ 참여 코드로 프로젝트 합류</span>
                      </button>
                    )}
                    {onSwitchToMobileMode && (
                      <button
                        type="button"
                        id="menu-switch-mobile-btn"
                        onClick={() => {
                          onSwitchToMobileMode();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Smartphone className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                        <span>{isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰' : '모바일 현장 운영 뷰'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      id="menu-camouflage-toggle-btn"
                      onClick={() => {
                        toggleCamouflage();
                        setIsSystemMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5">
                        <Shield className={`w-4 h-4 ${isCamouflage ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                        <span>보안 모드 (용어 마스킹)</span>
                      </div>
                      <span
                        className={`text-[11px] px-2 py-0.5 font-bold border rounded-[3px] ${
                          isCamouflage
                            ? 'bg-highlight text-white border-highlight dark:bg-accent dark:text-accent-ink dark:border-accent'
                            : 'bg-elevated text-ink-secondary border-line-strong'
                        }`}
                      >
                        {isCamouflage ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      id="menu-datasaver-cycle-btn"
                      onClick={cycleDataSaverPreference}
                      className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Zap className={`w-4 h-4 shrink-0 ${isDataSaverActive ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                        <span className="truncate">
                          데이터 절약
                          {isSlowNetwork && effectiveType !== 'unknown'
                            ? ` (${effectiveType.toUpperCase()})`
                            : ''}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] px-2 py-0.5 font-bold border rounded-[3px] shrink-0 ${
                          isDataSaverActive
                            ? 'bg-accent text-accent-ink border-accent'
                            : 'bg-[#F8FAFC] text-ink-secondary border-line-strong dark:bg-elevated dark:text-ink-secondary dark:border-line-strong'
                        }`}
                      >
                        {dataSaverPreference === 'auto'
                          ? isDataSaverActive
                            ? '자동(ON)'
                            : '자동'
                          : dataSaverPreference === 'on'
                          ? '항상 ON'
                          : '항상 OFF'}
                      </span>
                    </button>
                    {isSuperAdmin && currentTab !== 'permissions' && (
                      <button
                        type="button"
                        id="menu-super-admin-console-btn"
                        onClick={() => {
                          if (onOpenSuperAdminConsole) onOpenSuperAdminConsole();
                          else onTabChange('permissions');
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-accent hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-bold"
                      >
                        <ShieldCheck className="w-4 h-4 text-accent" />
                        <span>통합 콘솔로 이동</span>
                      </button>
                    )}
                    {isSuperAdmin && onOpenPermissionsManage && (
                      <button
                        type="button"
                        id="menu-permissions-manage-btn"
                        onClick={() => {
                          onOpenPermissionsManage();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <ShieldCheck className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                        <span>팀원별 권한 빠른 설정</span>
                      </button>
                    )}
                  </div>

                  <div className="px-2 py-2 border-t border-line">
                    <div className="px-3 py-1 text-[11.5px] font-bold text-ink-muted tracking-wider">
                      워크스페이스 테마 · 사계절
                    </div>
                    <div className="px-1.5 py-1.5">
                      <ThemeSelector
                        variant="grid"
                        onSelect={() => setIsSystemMenuOpen(false)}
                      />
                    </div>
                  </div>

                  {(onOpenIntro || (!isInstalled && (isInstallable || isIOS)) || isSuperAdmin) && (
                    <div className="px-2 py-1.5 border-t border-line">
                      <button
                        type="button"
                        onClick={() => setShowMoreSystemTools((prev) => !prev)}
                        aria-expanded={showMoreSystemTools}
                        className="w-full px-3 py-1.5 rounded-[4px] text-left text-[12.5px] font-bold text-ink-muted hover:text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer"
                      >
                        <span>환경 · 시스템 더보기</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            showMoreSystemTools ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {showMoreSystemTools && (
                        <div className="mt-1 space-y-0.5">
                          {onOpenIntro && (
                            <button
                              type="button"
                              id="menu-open-intro-btn"
                              onClick={() => {
                                onOpenIntro('overview');
                                setIsSystemMenuOpen(false);
                              }}
                              className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                            >
                              <Compass className="w-4 h-4 text-accent" />
                              <span>제품 소개 · 정책 포털</span>
                            </button>
                          )}
                          {!isInstalled && (isInstallable || isIOS) && (
                            <button
                              type="button"
                              id="menu-pwa-install-btn"
                              onClick={() => {
                                setIsSystemMenuOpen(false);
                                if (isIOS) setShowIOSGuide(true);
                                else install();
                              }}
                              className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                            >
                              <Download className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                              <span>홈 화면에 앱 설치 (PWA)</span>
                            </button>
                          )}
                          {isSuperAdmin && onOpenSuperAdminRegister && (
                            <button
                              type="button"
                              id="menu-super-admin-reg-btn"
                              onClick={() => {
                                onOpenSuperAdminRegister();
                                setIsSystemMenuOpen(false);
                              }}
                              className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                            >
                              <UserPlus className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                              <span>관리자 등록/설정</span>
                            </button>
                          )}
                          {isSuperAdmin && !isDemoMode && (
                            <button
                              type="button"
                              id="menu-reset-data-btn"
                              onClick={() => {
                                setIsSystemMenuOpen(false);
                                onResetData();
                              }}
                              disabled={isResetting}
                              className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                            >
                              <RotateCcw className={`w-4 h-4 text-ink-muted dark:text-ink-secondary ${isResetting ? 'animate-spin' : ''}`} />
                              <span>초기 샘플 데이터 복원</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {(onOpenLogin || onEnterLoginFromDemo || onLogout) && (
                    <div className="px-2 py-2 border-t border-line">
                      {(isDemoMode ? onEnterLoginFromDemo || onOpenLogin : isSuperAdmin && onOpenLogin) && (
                        <button
                          type="button"
                          id="menu-switch-login-btn"
                          onClick={() => {
                            if (isDemoMode && onEnterLoginFromDemo) {
                              onEnterLoginFromDemo();
                            } else if (onOpenLogin) {
                              onOpenLogin();
                            }
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                        >
                          <LogIn className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                          <span>{isDemoMode ? '실제 계정 로그인' : '계정 전환'}</span>
                        </button>
                      )}
                      {onLogout && (
                        <button
                          type="button"
                          id="menu-logout-btn"
                          onClick={() => {
                            onLogout();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#271517] flex items-center gap-2.5 transition cursor-pointer font-semibold"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{isDemoMode ? '데모 종료 (로그오프)' : '로그오프'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE (< md): Hamburger Button (Icon-Only per RULE[AGENTS_md]) */}
            <button
              type="button"
              id="mobile-hamburger-btn"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-7 h-7 rounded-[4px] text-ink bg-white hover:bg-[#F8FAFC] border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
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

          {/* Desktop & Tablet (>= md): Role-Tailored Primary Navigation */}
          <nav
            className="hidden md:flex items-center gap-1 lg:gap-2 h-full"
            aria-label={isTeamMemberOnly ? '팀 멤버 워크스페이스 내비게이션' : mask('5대 운영 도메인 내비게이션')}
          >
            {isTeamMemberOnly ? (
              <>
                {[
                  { id: 'mypage' as MainTabType, label: '내 트립', icon: User },
                  { id: 'schedule' as MainTabType, label: mask('사역 일정'), icon: Calendar },
                  { id: 'attendees' as MainTabType, label: mask('선교 팀원'), icon: Users },
                  { id: 'documents' as MainTabType, label: mask('안내 문서'), icon: FileText },
                ].map((tabItem) => {
                  const isActive = currentTab === tabItem.id;
                  const Icon = tabItem.icon;
                  return (
                    <div key={tabItem.id} className="relative h-full flex items-center shrink-0">
                      <button
                        id={`tab-button-${tabItem.id}`}
                        type="button"
                        onClick={() => onTabChange(tabItem.id)}
                        className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                            : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                        <span>{tabItem.label}</span>
                      </button>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                        />
                      )}
                    </div>
                  );
                })}
              </>
            ) : (
              <>
                {/* 1. Unified Console (통합 콘솔 direct button for SUPER_ADMIN; Dashboard + sub-views popover for PROJECT_ADMIN) */}
                {isSuperAdmin ? (
                  <div className="relative h-full flex items-center shrink-0">
                    <button
                      id="tab-button-permissions"
                      type="button"
                      onClick={() => {
                        onTabChange('permissions');
                        setIsDashboardMenuOpen(false);
                      }}
                      className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        isDashboardDomainActive
                          ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                          : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                      <span>{mask('통합 콘솔')}</span>
                    </button>
                    {isDashboardDomainActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                      />
                    )}
                  </div>
                ) : (
                  <div className="relative h-full flex items-center shrink-0" ref={dashboardDropdownRef}>
                    <div
                      className={`relative flex items-center rounded-[6px] transition ${
                        isDashboardDomainActive
                          ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent'
                          : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink'
                      }`}
                    >
                      <button
                        id="tab-button-dashboard"
                        type="button"
                        onClick={() => {
                          onTabChange(primaryDashboardTab);
                          setIsDashboardMenuOpen(false);
                        }}
                        className={`py-1.5 pl-2.5 pr-1 text-[13.5px] lg:text-[14px] cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                          isDashboardDomainActive ? 'font-bold' : 'font-semibold'
                        }`}
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                        <span>{mask(activeDashboardLabel)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsDashboardMenuOpen((prev) => !prev)}
                        className="py-1.5 pr-2 pl-0.5 cursor-pointer flex items-center"
                        title="대시보드 · 홈 · 내 트립 전환"
                        aria-label="대시보드 하위 화면 전환"
                        aria-expanded={isDashboardMenuOpen}
                        aria-haspopup="true"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isDashboardMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {isDashboardDomainActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                      />
                    )}

                    {isDashboardMenuOpen && (
                      <div className="absolute top-full left-0 mt-1 w-56 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl py-1.5 z-50">
                        <div className="px-3.5 py-1.5 text-[11.5px] font-bold text-ink-muted border-b border-line mb-1">
                          {mask('개요 및 콘솔')}
                        </div>
                        {dashboardSubTabs.map((sub) => {
                          const isSubActive = currentTab === sub.id;
                          const Icon = sub.icon;
                          return (
                            <button
                              key={sub.id}
                              id={`tab-button-${sub.id}`}
                              type="button"
                              onClick={() => {
                                onTabChange(sub.id);
                                setIsDashboardMenuOpen(false);
                              }}
                              className={`w-full px-3.5 py-2 text-left text-[13.5px] flex items-center justify-between transition cursor-pointer ${
                                isSubActive
                                  ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                                  : 'text-ink hover:bg-[#F8FAFC] dark:text-ink dark:hover:bg-surface-hover font-medium'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 ${isSubActive ? 'text-accent' : 'text-ink-muted dark:text-ink-secondary'}`} />
                                <span>{mask(sub.label)}</span>
                              </span>
                              {isSubActive && <Check className="w-3.5 h-3.5 text-accent" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Schedule & Ministry (사역 일정) */}
                <div className="relative h-full flex items-center shrink-0">
                  <button
                    id="tab-button-schedule"
                    type="button"
                    onClick={() => onTabChange('schedule')}
                    className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      currentTab === 'schedule'
                        ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                        : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                    <span>{mask('사역 일정')}</span>
                  </button>
                  {currentTab === 'schedule' && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                    />
                  )}
                </div>

                {/* 3. Team & Members (선교 팀원) */}
                <div className="relative h-full flex items-center shrink-0">
                  <button
                    id="tab-button-attendees"
                    type="button"
                    onClick={() => onTabChange('attendees')}
                    className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      currentTab === 'attendees'
                        ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                        : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                    <span>{mask('선교 팀원')}</span>
                  </button>
                  {currentTab === 'attendees' && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                    />
                  )}
                </div>

                {/* 4. Finance & Budget (선교 재정) */}
                <div className="relative h-full flex items-center shrink-0">
                  <button
                    id="tab-button-budget"
                    type="button"
                    onClick={() => onTabChange('budget')}
                    className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      currentTab === 'budget'
                        ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                        : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                    <span>{mask('선교 재정')}</span>
                  </button>
                  {currentTab === 'budget' && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                    />
                  )}
                </div>

                {/* 5. Logistics & Docs (선교 문서·안내 + dropdown for 숙소, 차량, 현지 협력처, 예배·사역지, 준비 과제) */}
                <div className="relative h-full flex items-center shrink-0" ref={logisticsDropdownRef}>
                  <button
                    type="button"
                    id="tab-button-logistics-docs"
                    onClick={() => setIsLogisticsOpen((prev) => !prev)}
                    className={`py-1.5 px-2.5 lg:px-3 rounded-[6px] text-[13.5px] lg:text-[14px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isLogisticsDocsActive
                        ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                        : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-semibold'
                    }`}
                    title={mask('선교 문서·안내 및 현장 물류 (숙소, 차량, 현지 협력처, 예배·사역지, 준비 과제)')}
                    aria-expanded={isLogisticsOpen}
                    aria-haspopup="true"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 hidden lg:inline" />
                    <span>{mask('선교 문서·안내')}</span>
                    {isLogisticsDocsActive && currentLogisticsDocsTab && currentLogisticsDocsTab.id !== 'documents' && (
                      <span className="text-[12px] font-bold text-highlight">
                        · {mask(currentLogisticsDocsTab.shortLabel)}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isLogisticsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isLogisticsDocsActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-t-full"
                    />
                  )}

                  {isLogisticsOpen && (
                    <div className="absolute top-full right-0 lg:left-0 lg:right-auto mt-1 w-60 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl py-1.5 z-50">
                      <div className="px-3.5 py-1.5 text-[11.5px] font-bold text-ink-muted border-b border-line mb-1">
                        {mask('문서 및 현장 물류')}
                      </div>
                      {LOGISTICS_DOCS_SUBTABS.map((tab, idx) => {
                        const isActive = currentTab === tab.id;
                        const Icon = tab.icon;
                        return (
                          <div key={tab.id}>
                            {idx === 1 && (
                              <div className="my-1 border-t border-line" />
                            )}
                            <button
                              id={`tab-button-${tab.id}`}
                              type="button"
                              onClick={() => {
                                onTabChange(tab.id);
                                setIsLogisticsOpen(false);
                              }}
                              className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center justify-between transition cursor-pointer ${
                                isActive
                                  ? 'bg-accent-soft text-accent dark:bg-elevated dark:text-accent font-bold'
                                  : 'text-ink hover:bg-[#F8FAFC] dark:text-ink dark:hover:bg-surface-hover font-medium'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Icon className={`w-4 h-4 ${isActive ? 'text-accent' : 'text-ink-muted dark:text-ink-secondary'}`} />
                                <span>{mask(tab.label)}</span>
                              </div>
                              {isActive && <Check className="w-3.5 h-3.5 text-accent" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </nav>

          {/* Right Action Slot (Role & Permission Status Pill + Primary Action on Desktop/Tablet; Active Domain Pill on Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Role Pill (Hidden for Super Admin to eliminate header redundancy) */}
            {!isSuperAdmin && (
              <span
                id="header-role-status-pill"
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-bold whitespace-nowrap shrink-0 ${
                  effectiveRole === 'PROJECT_ADMIN'
                    ? 'bg-accent-soft text-accent border-accent-soft-border'
                    : 'bg-elevated text-ink-secondary border-line-strong'
                }`}
                title={mask(roleStatusPillLabel)}
              >
                {effectiveRole === 'PROJECT_ADMIN' ? (
                  <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {effectiveRole === 'PROJECT_ADMIN' ? mask(effectiveRoleLabel) : `${mask(effectiveRoleLabel)} · 열람 전용`}
                </span>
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
                className="h-8 px-3 rounded-[6px] bg-highlight hover:opacity-90 text-white dark:bg-accent dark:text-accent-ink text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>모바일 뷰 복귀</span>
              </button>
            ) : canManageProjects && !isDemoMode && onTriggerCreateProject ? (
              <button
                type="button"
                onClick={onTriggerCreateProject}
                className="hidden md:flex h-8 px-3 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink text-[13px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 items-center gap-1.5"
                title={mask('새 비전트립 프로젝트 등록')}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>새 프로젝트</span>
              </button>
            ) : onSwitchToMobileMode ? (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="hidden lg:flex h-8 px-3 rounded-[6px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink-secondary hover:text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:hover:text-ink dark:border-line-strong text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 items-center gap-1.5"
                title={isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰로 전환' : '모바일 현장 운영 뷰로 전환'}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>현장 뷰</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* MOBILE SLIDE-OUT DRAWER (Organized into the 5 Operational Domains) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-[2px] transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed right-0 top-0 bottom-0 w-[300px] sm:w-[340px] bg-surface border-l border-line shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between p-4 border-b border-line">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-[4px] bg-accent text-accent-ink flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight shrink-0">
                    V
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[15px] text-ink truncate">
                      {currentUser?.name || terms.brandName}
                    </p>
                    <p className="text-[12.5px] text-ink-secondary truncate">
                      {currentUser
                        ? `${isDemoMode ? '데모 · ' : ''}${
                            activeProject && !isSuperAdmin
                              ? `${effectiveRoleLabel}${
                                  effectiveAccess?.duty ? ` (${effectiveAccess.duty})` : ''
                                }`
                              : SHORT_ROLE_LABELS[currentUser.role]
                          }`
                        : '데모 체험 모드'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-8 h-8 rounded-[4px] text-ink-muted hover:text-ink hover:bg-[#F1F5F9] border border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover dark:border-line-strong transition cursor-pointer flex items-center justify-center"
                  title="메뉴 닫기"
                  aria-label="메뉴 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 py-2 border-b border-line bg-sub/60">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-bold ${
                    effectiveRole === 'SUPER_ADMIN'
                      ? 'bg-highlight-soft text-highlight border-highlight-border'
                      : effectiveRole === 'PROJECT_ADMIN'
                      ? 'bg-accent-soft text-accent border-accent-soft-border'
                      : 'bg-elevated text-ink-secondary border-line-strong'
                  }`}
                >
                  {effectiveRole === 'SUPER_ADMIN' ? (
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                  ) : effectiveRole === 'PROJECT_ADMIN' ? (
                    <LayoutDashboard className="w-3 h-3 shrink-0" />
                  ) : (
                    <Eye className="w-3 h-3 shrink-0" />
                  )}
                  <span>{mask(roleStatusPillLabel)}</span>
                </span>
              </div>

              {isDemoMode && onSwitchDemoRole && (
                <div className="p-4 border-b border-line bg-highlight-soft dark:border-line-strong dark:bg-sub space-y-2">
                  <p className="text-[11.5px] font-bold text-highlight">데모 역할 전환</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DEMO_ROLE_ORDER.map((role) => {
                      const spec = DEMO_PERSONAS[role];
                      const isActive = demoRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            onSwitchDemoRole(role);
                            setIsMobileDrawerOpen(false);
                          }}
                          className={`py-1.5 rounded-[4px] text-[12px] font-bold border transition cursor-pointer ${
                            isActive
                              ? 'bg-accent text-accent-ink border-accent'
                              : 'bg-white text-ink-secondary border-line-strong dark:bg-elevated dark:text-ink-secondary dark:border-line-strong'
                          }`}
                        >
                          {spec.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeProject && (
                <div className="p-4 border-b border-line bg-[#F8FAFC] dark:border-line-strong dark:bg-sub space-y-2">
                  <p className="text-[11.5px] text-ink-muted font-bold">현재 활성 프로젝트</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTabChange(
                        isSuperAdmin ? 'permissions' : isTeamMemberOnly ? 'mypage' : 'dashboard'
                      );
                      if (onOpenProjectSelector) onOpenProjectSelector();
                    }}
                    className="w-full text-left p-2.5 bg-white hover:bg-[#F1F5F9] border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong rounded-[4px] flex items-center justify-between text-[14px] transition cursor-pointer"
                  >
                    <div className="truncate pr-2">
                      <p className="font-bold text-ink truncate">{mask(activeProject.name)}</p>
                      {activeProject.country && (
                        <p className="text-[12px] text-highlight mt-0.5">{mask(activeProject.country)}</p>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-ink-muted dark:text-ink-secondary shrink-0" />
                  </button>
                  {canJoinViaCode && onOpenJoinProject && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenJoinProject();
                      }}
                      className="w-full px-3 py-2 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[12.5px] font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>+ 참여 코드로 프로젝트 합류</span>
                    </button>
                  )}
                </div>
              )}

              {/* Role-Tailored Domains in Mobile Drawer */}
              {isTeamMemberOnly ? (
                <div className="p-4 border-b border-line space-y-1">
                  <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                    팀 멤버 워크스페이스
                  </div>
                  {[
                    { id: 'mypage' as MainTabType, label: '내 트립', icon: User },
                    { id: 'schedule' as MainTabType, label: '사역 일정', icon: Calendar },
                    { id: 'attendees' as MainTabType, label: '선교 팀원', icon: Users },
                    { id: 'documents' as MainTabType, label: '안내 문서', icon: FileText },
                  ].map((item) => {
                    const isActive = currentTab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onTabChange(item.id);
                          setIsMobileDrawerOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-[4px] text-[14.5px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent dark:border-accent font-bold'
                            : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{mask(item.label)}</span>
                        </span>
                        {isActive && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-line space-y-1">
                    <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                      {mask('5대 운영 도메인')}
                    </div>
                    {dashboardSubTabs.map((sub) => {
                      const isActive = currentTab === sub.id;
                      const Icon = sub.icon;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onTabChange(sub.id);
                            setIsMobileDrawerOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-[4px] text-[14.5px] flex items-center justify-between transition cursor-pointer ${
                            isActive
                              ? 'bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent dark:border-accent font-bold'
                              : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4" />
                            <span>{mask(sub.label)}</span>
                          </span>
                          {isActive && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                    {[
                      { id: 'schedule' as MainTabType, label: '사역 일정', icon: Calendar },
                      { id: 'attendees' as MainTabType, label: '선교 팀원', icon: Users },
                      { id: 'budget' as MainTabType, label: '선교 재정', icon: FileSpreadsheet },
                    ].map((item) => {
                      const isActive = currentTab === item.id;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onTabChange(item.id);
                            setIsMobileDrawerOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-[4px] text-[14.5px] flex items-center justify-between transition cursor-pointer ${
                            isActive
                              ? 'bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent dark:border-accent font-bold'
                              : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4" />
                            <span>{mask(item.label)}</span>
                          </span>
                          {isActive && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 border-b border-line space-y-1">
                    <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                      {mask('선교 문서·안내 및 현장 물류')}
                    </div>
                    {LOGISTICS_DOCS_SUBTABS.map((tab) => {
                      const isActive = currentTab === tab.id;
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            onTabChange(tab.id);
                            setIsMobileDrawerOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-[4px] text-[14.5px] flex items-center justify-between transition cursor-pointer ${
                            isActive
                              ? 'bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent dark:border-accent font-bold'
                              : 'text-ink-secondary hover:bg-[#F8FAFC] hover:text-ink dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4" />
                            <span>{mask(tab.label)}</span>
                          </span>
                          {isActive && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="p-4 border-b border-line space-y-2">
                <div className="px-1 text-[11.5px] font-bold text-ink-muted tracking-wider">
                  워크스페이스 테마 · 사계절
                </div>
                <ThemeSelector variant="grid" />
              </div>

              <div className="p-4 space-y-1">
                <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                  시스템 도구
                </div>
                <button
                  type="button"
                  onClick={() => toggleCamouflage()}
                  className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className={`w-4 h-4 ${isCamouflage ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                    <span>보안 모드 (용어 마스킹)</span>
                  </div>
                  <span
                    className={`text-[11.5px] px-2 py-0.5 font-bold border rounded-[3px] ${
                      isCamouflage
                        ? 'bg-highlight text-white border-highlight dark:bg-accent dark:text-accent-ink dark:border-accent'
                        : 'bg-elevated text-ink-secondary border-line-strong'
                    }`}
                  >
                    {isCamouflage ? 'ON' : 'OFF'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={cycleDataSaverPreference}
                  className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <Zap className={`w-4 h-4 ${isDataSaverActive ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                    <span>
                      데이터 절약
                      {effectiveType !== 'unknown' ? ` (${effectiveType.toUpperCase()})` : ''}
                    </span>
                  </div>
                  <span
                    className={`text-[11.5px] px-2 py-0.5 font-bold border rounded-[3px] ${
                      isDataSaverActive
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-[#F8FAFC] text-ink-secondary border-line-strong dark:bg-elevated dark:text-ink-secondary dark:border-line-strong'
                    }`}
                  >
                    {dataSaverPreference === 'auto'
                      ? isDataSaverActive
                        ? '자동(ON)'
                        : '자동'
                      : dataSaverPreference === 'on'
                      ? '항상 ON'
                      : '항상 OFF'}
                  </span>
                </button>
                {onSwitchToMobileMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onSwitchToMobileMode();
                    }}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
                  >
                    <Smartphone className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                    <span>{isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰' : '모바일 현장 운영 뷰'}</span>
                  </button>
                )}
                {!isInstalled && (isInstallable || isIOS) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      if (isIOS) setShowIOSGuide(true);
                      else install();
                    }}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
                  >
                    <Download className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                    <span>홈 화면에 앱 설치 (PWA)</span>
                  </button>
                )}
                {isSuperAdmin && onOpenPermissionsManage && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenPermissionsManage();
                    }}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
                  >
                    <ShieldCheck className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                    <span>팀원별 권한 빠른 설정</span>
                  </button>
                )}
                {isSuperAdmin && onOpenSuperAdminRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenSuperAdminRegister();
                    }}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
                  >
                    <UserPlus className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                    <span>관리자 등록/설정</span>
                  </button>
                )}
                {onOpenIntro && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenIntro('overview');
                    }}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
                  >
                    <Compass className="w-4 h-4 text-accent" />
                    <span>제품 소개 · 정책 포털</span>
                  </button>
                )}
                {isSuperAdmin && !isDemoMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onResetData();
                    }}
                    disabled={isResetting}
                    className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                  >
                    <RotateCcw className={`w-4 h-4 text-ink-muted dark:text-ink-secondary ${isResetting ? 'animate-spin' : ''}`} />
                    <span>초기 샘플 데이터 복원</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-line bg-[#F8FAFC] dark:border-line-strong dark:bg-sub space-y-3">
              <div className="flex items-center justify-between text-[12.5px] text-ink-secondary px-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-status-amber' : 'bg-[#15803D] dark:bg-[#6EE7B7]'}`} />
                  {!isOnline ? '오프라인 모드' : '서버 실시간 연동'}
                </span>
                {onManualSync && (
                  <button
                    type="button"
                    onClick={onManualSync}
                    disabled={isSyncing}
                    className="text-accent font-bold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {isSyncing ? '동기화 중...' : '지금 동기화'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-line">
                {(isDemoMode ? onEnterLoginFromDemo || onOpenLogin : isSuperAdmin && onOpenLogin) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      if (isDemoMode && onEnterLoginFromDemo) {
                        onEnterLoginFromDemo();
                      } else if (onOpenLogin) {
                        onOpenLogin();
                      }
                    }}
                    className="flex-1 py-2 bg-white hover:bg-[#F1F5F9] border border-line-strong text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong rounded-[4px] text-[14px] font-bold dark:text-ink text-center transition cursor-pointer"
                  >
                    {isDemoMode ? '실제 로그인' : '계정 전환'}
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onLogout();
                    }}
                    className="flex-1 py-2 text-[14px] font-bold text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#FECACA] dark:text-[#FCA5A5] dark:hover:bg-[#271517] dark:border-[#FCA5A5]/35 rounded-[4px] text-center transition cursor-pointer"
                  >
                    {isDemoMode ? '데모 종료' : '로그오프'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
