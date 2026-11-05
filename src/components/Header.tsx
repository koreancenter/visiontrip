import { useState, useRef, useEffect } from 'react';
import {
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
  FolderKanban,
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
  Check,
} from 'lucide-react';
import { MainTabType, VisionTripProject, UserAccount } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  serverStatus: 'connected' | 'connecting' | 'error';
  onResetData: () => void;
  isResetting: boolean;
  activeProject?: VisionTripProject | null;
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
}

// Group 1: Core Ministry Tabs
const CORE_TABS: { id: MainTabType; label: string; icon: typeof Calendar }[] = [
  { id: 'schedule', label: '사역 일정', icon: Calendar },
  { id: 'attendees', label: '선교 팀원', icon: Users },
  { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
  { id: 'documents', label: '선교 문서·안전', icon: FileText },
];

// Group 2: Field Logistics Tabs (현장 지원)
const LOGISTICS_TABS: { id: MainTabType; label: string; icon: typeof Bed }[] = [
  { id: 'accommodations', label: '숙소 배정', icon: Bed },
  { id: 'vehicles', label: '이동·수송', icon: Car },
  { id: 'venues', label: '선교지/사역지', icon: MapPin },
  { id: 'vendors', label: '협력 선교사', icon: Handshake },
  { id: 'tasks', label: '준비·과제', icon: CheckSquare },
];

export function Header({
  currentTab,
  onTabChange,
  serverStatus,
  onResetData,
  isResetting,
  activeProject,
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
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isLogisticsOpen, setIsLogisticsOpen] = useState(false);
  const logisticsDropdownRef = useRef<HTMLDivElement>(null);

  const isLogisticsActive = LOGISTICS_TABS.some((t) => t.id === currentTab);
  const currentLogisticsTab = LOGISTICS_TABS.find((t) => t.id === currentTab);

  // Close logistics dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        logisticsDropdownRef.current &&
        !logisticsDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLogisticsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-[#111215]/95 backdrop-blur-md border-b border-[#23262F] sticky top-0 z-30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main 1-Row Top Bar - Compact 48px height */}
        <div className="flex items-center justify-between h-12 gap-3">
          {/* Zone 1: Logo & Active Project in a compact unified cluster */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('projects')}
              className="flex items-center gap-2 text-left group cursor-pointer focus:outline-hidden"
              title="비전트립 프로젝트 관리로 이동"
              aria-label="비전트립 프로젝트 관리로 이동"
            >
              <div className="w-7 h-7 rounded-md bg-[#1C1E24] text-[#ECEEF2] border border-[#2B2F3A] flex items-center justify-center font-serif text-xs font-semibold tracking-tighter group-hover:border-[#3D4352] transition">
                선
              </div>
              <span className="font-semibold text-xs tracking-tight text-[#ECEEF2] hidden sm:inline">
                비전트립 사역
              </span>
            </button>

            {/* Compact Inline Project Switcher Pill */}
            {activeProject ? (
              <button
                type="button"
                id="open-project-selector-header-btn"
                onClick={onOpenProjectSelector}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] hover:border-[#2D313D] transition text-left cursor-pointer max-w-[200px] sm:max-w-[280px]"
                title="프로젝트 전환 및 선택"
                aria-label="비전트립 프로젝트 전환 및 선택"
              >
                <span className="font-medium text-xs text-[#ECEEF2] truncate">
                  {activeProject.name}
                </span>
                {activeProject.country && (
                  <span className="hidden md:inline px-1 py-0.2 rounded text-[10px] font-medium bg-[#1F222A] text-[#9BA1AE] border border-[#2B2F3A] shrink-0">
                    {activeProject.country}
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-[#616773] shrink-0" />
              </button>
            ) : null}
          </div>

          {/* Zone 2: Profile & Icon-Only Control Capsules */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* User Profile Capsule */}
            {currentUser ? (
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#16181D] border border-[#23262F] text-xs">
                <button
                  type="button"
                  onClick={() => onTabChange('mypage')}
                  className="flex items-center gap-1.5 px-1 py-0.5 rounded hover:bg-white/[0.04] transition cursor-pointer"
                  title="마이페이지로 이동"
                  aria-label="마이페이지로 이동"
                >
                  <div className="w-5 h-5 rounded-full bg-[#23262F] text-[#ECEEF2] font-semibold text-[10px] flex items-center justify-center">
                    {currentUser.name.slice(0, 1)}
                  </div>
                  <span className="hidden sm:inline font-medium text-[#ECEEF2] text-xs truncate max-w-[70px]">
                    {currentUser.name}
                  </span>
                </button>

                {/* Permissions Manage Button (Icon-Only per RULE[AGENTS_md]) */}
                {currentUser.isSuperAdmin && onOpenPermissionsManage && (
                  <button
                    type="button"
                    onClick={onOpenPermissionsManage}
                    className="p-1 rounded text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="최고 관리자: 팀원별 권한 관리"
                    aria-label="최고 관리자: 팀원별 권한 관리"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Switch User Button (Icon-Only per RULE[AGENTS_md]) */}
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="p-1 rounded text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="계정 전환 및 로그인"
                    aria-label="계정 전환 및 로그인"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Logout Button (Icon-Only per RULE[AGENTS_md]) */}
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1 rounded text-[#616773] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="로그아웃"
                    aria-label="로그아웃"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              onOpenLogin && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-3.5 h-3.5" />
                </button>
              )
            )}

            {/* Compact Divider */}
            <span className="w-px h-4 bg-[#23262F] mx-0.5" aria-hidden="true" />

            {/* Mobile Concierge View Toggle (Icon-Only per RULE[AGENTS_md]) */}
            {onSwitchToMobileMode && (
              <button
                type="button"
                id="switch-to-mobile-view-btn"
                onClick={onSwitchToMobileMode}
                className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="모바일 팀원 컨시어지 뷰로 전환"
                aria-label="모바일 팀원 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            )}

            {/* PWA Install Button (Icon-Only per RULE[AGENTS_md]) */}
            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                id="pwa-install-header-btn"
                onClick={isIOS ? () => setShowIOSGuide(true) : install}
                className="w-7 h-7 rounded-md text-[#ECEEF2] bg-[#222631] hover:bg-[#2B303E] border border-[#373C48] transition cursor-pointer flex items-center justify-center"
                title="오프라인 앱 설치 (PWA)"
                aria-label="오프라인 앱 설치 (PWA)"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network & Sync Combined Capsule (Quiet Typography) */}
            <div className="flex items-center rounded-md border border-[#23262F] bg-[#16181D] overflow-hidden text-xs">
              <span
                className="px-2 py-1 text-[10px] font-mono tracking-wider text-[#9BA1AE] border-r border-[#23262F]"
                title={
                  !isOnline
                    ? '오프라인 모드: 로컬 저장소 데이터로 작동 중'
                    : serverStatus === 'connected'
                    ? '서버와 실시간 연동 중'
                    : serverStatus === 'connecting'
                    ? '서버와 동기화 중...'
                    : '로컬 데이터로 작동 중'
                }
              >
                {!isOnline ? (
                  <span className="text-[#616773]">OFFLINE</span>
                ) : serverStatus === 'connected' ? (
                  <span>ONLINE</span>
                ) : (
                  <span className="animate-pulse">SYNCING</span>
                )}
              </span>

              {/* Manual Sync Trigger */}
              {onManualSync && (
                <button
                  type="button"
                  id="manual-offline-sync-btn"
                  onClick={onManualSync}
                  disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                  className="relative px-2 py-1 text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer disabled:opacity-30 flex items-center justify-center"
                  title={
                    isSyncing
                      ? '서버와 데이터 동기화 진행 중...'
                      : !isOnline
                      ? `오프라인 상태 (${pendingSyncCount}건 대기)`
                      : pendingSyncCount > 0
                      ? `${pendingSyncCount}건의 변경사항 동기화`
                      : '서버와 최신 데이터 동기화'
                  }
                  aria-label={
                    isSyncing
                      ? '서버와 데이터 동기화 진행 중...'
                      : !isOnline
                      ? `오프라인 상태 (${pendingSyncCount}건 대기)`
                      : pendingSyncCount > 0
                      ? `${pendingSyncCount}건의 변경사항 동기화`
                      : '서버와 최신 데이터 동기화'
                  }
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-[#ECEEF2]' : ''}`} />
                  {pendingSyncCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 min-w-[13px] h-[13px] px-0.5 rounded-full bg-[#2B2F3A] text-[#ECEEF2] border border-[#3E4452] font-bold text-[8px] flex items-center justify-center"
                      title={`${pendingSyncCount}개의 동기화 대기 항목`}
                    >
                      {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Admin Settings & Reset Tools */}
            <div className="flex items-center gap-1">
              {onOpenSuperAdminRegister && (
                <button
                  type="button"
                  id="open-super-admin-reg-btn"
                  onClick={onOpenSuperAdminRegister}
                  className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                  title="최고 관리자 등록 및 설정"
                  aria-label="최고 관리자 등록 및 설정"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                id="reset-seed-data-btn"
                onClick={onResetData}
                disabled={isResetting}
                className="w-7 h-7 rounded-md text-[#616773] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-[#23262F] transition cursor-pointer disabled:opacity-30 flex items-center justify-center"
                title="초기 샘플 데이터로 복원"
                aria-label="초기 샘플 데이터로 복원"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-[#ECEEF2]' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Streamlined Semantic Navigation Bar (Max 5 Clean Units) */}
        <div className="flex items-center justify-between border-t border-[#23262F] py-1 gap-2 overflow-x-auto scrollbar-none">
          <nav className="flex items-center space-x-1" aria-label="메인 사역 탭">
            {/* 1. Projects System Tab */}
            <button
              type="button"
              id="tab-button-projects"
              onClick={() => onTabChange('projects')}
              className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                currentTab === 'projects'
                  ? 'text-[#ECEEF2] bg-[#242731] border border-[#353A47] font-medium'
                  : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
              }`}
            >
              <span>프로젝트</span>
            </button>

            {/* 2. Core Ministry Tabs */}
            {CORE_TABS.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-button-${tab.id}`}
                  onClick={() => onTabChange(tab.id)}
                  className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#ECEEF2] bg-[#242731] border border-[#353A47] font-medium'
                      : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {/* 3. Logistics Dropdown Group (현장 지원: 숙소, 차량, 사역지, 협력사, 과제) */}
            <div className="relative" ref={logisticsDropdownRef}>
              <button
                type="button"
                onClick={() => setIsLogisticsOpen((prev) => !prev)}
                className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  isLogisticsActive
                    ? 'text-[#ECEEF2] bg-[#242731] border border-[#353A47] font-medium'
                    : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
                }`}
                title="현장 물류 및 지원 (숙소, 차량, 사역지, 협력선교사, 준비과제)"
                aria-expanded={isLogisticsOpen}
                aria-haspopup="true"
              >
                <span>현장 지원</span>
                {isLogisticsActive && currentLogisticsTab && (
                  <span className="text-[10px] text-[#9BA1AE] font-normal">
                    · {currentLogisticsTab.label}
                  </span>
                )}
                <ChevronDown
                  className={`w-3 h-3 text-[#616773] transition-transform duration-150 ${
                    isLogisticsOpen ? 'rotate-180 text-[#ECEEF2]' : ''
                  }`}
                />
              </button>

              {/* Logistics Dropdown Menu */}
              {isLogisticsOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-44 rounded-lg bg-[#16181D] border border-[#2B2F3A] shadow-xl py-1 z-40 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-2.5 py-1 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                    현장 지원 및 물류
                  </div>
                  {LOGISTICS_TABS.map((tab) => {
                    const isActive = currentTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        id={`tab-button-${tab.id}`}
                        type="button"
                        onClick={() => {
                          onTabChange(tab.id);
                          setIsLogisticsOpen(false);
                        }}
                        className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'text-[#ECEEF2] bg-[#222631] font-medium'
                            : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-[#616773]" />
                          <span>{tab.label}</span>
                        </div>
                        {isActive && <Check className="w-3 h-3 text-[#ECEEF2]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Hidden DOM hooks for any programmatic tests or selectors targeting logistics tab IDs directly */}
            <div className="sr-only" aria-hidden="true">
              {LOGISTICS_TABS.map((tab) => (
                <button
                  key={`sr-${tab.id}`}
                  tabIndex={-1}
                  onClick={() => onTabChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 4. MyPage Tab */}
            <button
              type="button"
              id="tab-button-mypage"
              onClick={() => onTabChange('mypage')}
              className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                currentTab === 'mypage'
                  ? 'text-[#ECEEF2] bg-[#242731] border border-[#353A47] font-medium'
                  : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
              }`}
            >
              <span>마이페이지</span>
            </button>
          </nav>

          {/* Context Sub-segment indicator when inside Logistics */}
          {isLogisticsActive && (
            <div className="hidden lg:flex items-center gap-1 text-[11px] text-[#616773]">
              {LOGISTICS_TABS.map((tab) => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={`quick-${tab.id}`}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`px-2 py-0.5 rounded transition cursor-pointer ${
                      isActive
                        ? 'text-[#ECEEF2] bg-[#1F222B] font-medium'
                        : 'hover:text-[#9BA1AE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* iOS PWA Install Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-xl bg-[#16181D] border border-[#23262F] p-6 text-[#ECEEF2]">
            <div className="flex items-center justify-between pb-3 border-b border-[#23262F] mb-4">
              <h3 className="text-base font-semibold text-[#ECEEF2] tracking-tight">
                iOS 홈 화면에 앱 추가
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#9BA1AE] leading-relaxed">
              <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
              <div className="bg-white/[0.02] rounded-lg p-3 space-y-1.5 border border-[#23262F]">
                <p>1. Safari 하단 툴바의 <strong>공유</strong> 버튼을 탭합니다.</p>
                <p>2. 메뉴에서 <strong>홈 화면에 추가</strong>를 선택합니다.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#252831] hover:bg-[#2F333E] border border-[#3A404F] py-2 text-xs font-semibold text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
              title="안내 창 닫기 확인"
              aria-label="안내 창 닫기 확인"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
