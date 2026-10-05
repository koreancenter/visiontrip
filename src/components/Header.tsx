import {
  Calendar,
  Users,
  Bed,
  Car,
  MapPin,
  Handshake,
  CheckSquare,
  RefreshCw,
  AlertCircle,
  FileText,
  FileSpreadsheet,
  Compass,
  FolderKanban,
  User,
  ShieldCheck,
  UserPlus,
  LogIn,
  LogOut,
  WifiOff,
  Smartphone,
  RotateCcw,
} from 'lucide-react';
import { MainTabType, VisionTripProject, UserAccount } from '../types';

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
  const tabs: { id: MainTabType; label: string; icon: typeof Calendar }[] = [
    { id: 'projects', label: '프로젝트 관리', icon: FolderKanban },
    { id: 'mypage', label: '마이페이지', icon: User },
    { id: 'schedule', label: '사역 일정', icon: Calendar },
    { id: 'documents', label: '선교 문서·안전', icon: FileText },
    { id: 'attendees', label: '팀원 관리', icon: Users },
    { id: 'accommodations', label: '숙소 배정', icon: Bed },
    { id: 'vehicles', label: '이동·수송', icon: Car },
    { id: 'venues', label: '선교지/사역지', icon: MapPin },
    { id: 'vendors', label: '협력 선교사', icon: Handshake },
    { id: 'tasks', label: '준비·과제', icon: CheckSquare },
    { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main 1-Row Top Bar */}
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Zone 1: Logo & Clean Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-baseline">
              <span className="font-semibold text-sm sm:text-base tracking-tight text-slate-900">
                비전트립 사역 관리 센터
              </span>
              <span className="text-xs text-slate-400 font-normal ml-2.5 hidden xl:inline-block">
                Vision Trip Mission Center
              </span>
            </div>
          </div>

          {/* Center: Active Project Indicator */}
          {activeProject && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200/70 max-w-xs xl:max-w-sm">
              <Compass className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <div className="truncate text-xs">
                <span className="text-slate-400 mr-1.5 font-normal">사역</span>
                <span className="font-medium text-slate-800">{activeProject.name}</span>
              </div>
              {onOpenProjectSelector && (
                <button
                  type="button"
                  onClick={onOpenProjectSelector}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition cursor-pointer flex items-center justify-center shrink-0 ml-auto"
                  title="다른 비전트립 프로젝트로 전환"
                  aria-label="다른 비전트립 프로젝트로 전환"
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Zone 3: Profile & Icon-Only Action Group */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Logged in User Profile Strip */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-semibold text-[10px] flex items-center justify-center">
                  {currentUser.name.slice(0, 1)}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight pr-1">
                  <span className="font-medium text-slate-900 text-[11px] truncate max-w-[85px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {currentUser.role === 'SUPER_ADMIN'
                      ? '최고관리자'
                      : currentUser.role === 'PROJECT_ADMIN'
                      ? '팀장'
                      : currentUser.role === 'FINANCE_ADMIN'
                      ? '회계'
                      : currentUser.role === 'LOGISTICS_ADMIN'
                      ? '물류'
                      : '팀원'}
                  </span>
                </div>

                {/* My Page Quick Button (Icon-Only) */}
                <button
                  type="button"
                  onClick={() => onTabChange('mypage')}
                  className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
                    currentTab === 'mypage'
                      ? 'text-slate-900 bg-slate-200/70'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                  title="마이페이지로 이동"
                  aria-label="마이페이지로 이동"
                >
                  <User className="w-3.5 h-3.5" />
                </button>

                {/* Permissions Manage Button (Icon-Only, Super Admin) */}
                {currentUser.isSuperAdmin && onOpenPermissionsManage && (
                  <button
                    type="button"
                    onClick={onOpenPermissionsManage}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 transition cursor-pointer flex items-center justify-center"
                    title="최고 관리자: 팀원별 권한 관리"
                    aria-label="최고 관리자: 팀원별 권한 관리"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Switch User / Login Button (Icon-Only) */}
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 transition cursor-pointer flex items-center justify-center"
                    title="계정 전환 및 로그인"
                    aria-label="계정 전환 및 로그인"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Logout Button (Icon-Only) */}
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer flex items-center justify-center"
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
                  className="w-8 h-8 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )
            )}

            {/* Super Admin Register Modal Button (Icon-Only) */}
            {onOpenSuperAdminRegister && (
              <button
                type="button"
                id="open-super-admin-reg-btn"
                onClick={onOpenSuperAdminRegister}
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 등록 및 설정"
                aria-label="최고 관리자 등록 및 설정"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Switch to Mobile Concierge View Button (Icon-Only) */}
            {onSwitchToMobileMode && (
              <button
                type="button"
                id="switch-to-mobile-view-btn"
                onClick={onSwitchToMobileMode}
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition cursor-pointer flex items-center justify-center"
                title="모바일 팀원 컨시어지 뷰로 전환"
                aria-label="모바일 팀원 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Mobile Project Selector Button (Icon-Only, lg:hidden) */}
            {onOpenProjectSelector && (
              <button
                type="button"
                id="open-project-selector-header-btn"
                onClick={onOpenProjectSelector}
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition cursor-pointer flex items-center justify-center lg:hidden"
                title="비전트립 프로젝트 전환 및 선택"
                aria-label="비전트립 프로젝트 전환 및 선택"
              >
                <FolderKanban className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network & Offline Status Indicator */}
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border transition ${
                !isOnline
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : serverStatus === 'connected'
                  ? 'bg-slate-50 border-slate-200/80 text-slate-600'
                  : serverStatus === 'connecting'
                  ? 'bg-slate-50 border-slate-200/80 text-amber-600'
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              }`}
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
                <>
                  <WifiOff className="w-3 h-3 text-amber-600 shrink-0" />
                  <span className="text-amber-700 text-[10px] hidden sm:inline font-normal">오프라인</span>
                </>
              ) : serverStatus === 'connected' ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-500 text-[10px] hidden sm:inline font-normal">연동됨</span>
                </>
              ) : serverStatus === 'connecting' ? (
                <>
                  <RefreshCw className="w-3 h-3 text-amber-600 animate-spin" />
                  <span className="text-amber-700 text-[10px]">동기화</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  <span className="text-amber-700 text-[10px]">로컬</span>
                </>
              )}
            </div>

            {/* Manual Sync Button (Icon-Only) */}
            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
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
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-indigo-600' : ''}`} />
                {pendingSyncCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-slate-900 text-white font-bold text-[9px] flex items-center justify-center ring-2 ring-white"
                    title={`${pendingSyncCount}개의 동기화 대기 항목`}
                  >
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* Reset Seed Button (Icon-Only) */}
            <button
              type="button"
              id="reset-seed-data-btn"
              onClick={onResetData}
              disabled={isResetting}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 border border-slate-200/80 transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
              title="초기 샘플 데이터로 복원"
              aria-label="초기 샘플 데이터로 복원"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-slate-700' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs - Refined Single-Line Horizon */}
        <nav className="flex space-x-1 border-t border-slate-100 -mb-px overflow-x-auto scrollbar-none py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-button-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 py-1.5 px-3 text-xs font-medium rounded-md transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-slate-950 bg-slate-100 font-semibold shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
