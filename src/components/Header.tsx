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
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-sm sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Logo & App Title */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold shadow-sm shadow-teal-600/30">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white">비전트립 사역 관리 센터</span>
              <span className="text-xs text-teal-400 ml-2.5 hidden xl:inline-block font-medium">Vision Trip Mission Center</span>
            </div>
          </div>

          {/* Center: Current Active Project Quick Badge */}
          {activeProject && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800/90 border border-slate-700/80 max-w-xs xl:max-w-sm truncate">
              <Compass className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <div className="truncate text-xs">
                <span className="text-slate-400 font-normal mr-1.5">[사역중]</span>
                <span className="font-semibold text-slate-100">{activeProject.name}</span>
              </div>
              {onOpenProjectSelector && (
                <button
                  type="button"
                  onClick={onOpenProjectSelector}
                  className="p-1 rounded text-slate-400 hover:text-teal-300 hover:bg-slate-700 transition cursor-pointer flex items-center justify-center shrink-0 ml-auto"
                  title="다른 비전트립 프로젝트로 전환"
                  aria-label="다른 비전트립 프로젝트로 전환"
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Right Controls: User Profile Chip & Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Logged in User Badge */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-800/90 border border-slate-700 text-xs">
                <div className="w-5 h-5 rounded-full bg-teal-600 text-white font-bold text-[10px] flex items-center justify-center">
                  {currentUser.name.slice(0, 1)}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="font-bold text-slate-100 text-[11px] truncate max-w-[80px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[9px] text-teal-400 font-medium">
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

                {/* My Page Quick Button */}
                <button
                  type="button"
                  onClick={() => onTabChange('mypage')}
                  className={`p-1 rounded transition cursor-pointer flex items-center justify-center ${
                    currentTab === 'mypage' ? 'text-teal-400 bg-slate-700' : 'text-slate-400 hover:text-white'
                  }`}
                  title="마이페이지로 이동"
                  aria-label="마이페이지로 이동"
                >
                  <User className="w-3.5 h-3.5" />
                </button>

                {/* Permissions Manage (Super Admin only) */}
                {currentUser.isSuperAdmin && onOpenPermissionsManage && (
                  <button
                    type="button"
                    onClick={onOpenPermissionsManage}
                    className="p-1 rounded text-purple-400 hover:text-purple-300 hover:bg-slate-700 transition cursor-pointer flex items-center justify-center"
                    title="최고 관리자: 팀원별 권한 관리"
                    aria-label="최고 관리자: 팀원별 권한 관리"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Switch User / Login Modal */}
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer flex items-center justify-center"
                    title="계정 전환 및 로그인"
                    aria-label="계정 전환 및 로그인"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Logout Button */}
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition cursor-pointer flex items-center justify-center"
                    title="로그아웃 및 로그인 화면으로 이동"
                    aria-label="로그아웃 및 로그인 화면으로 이동"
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
                  className="p-1.5 rounded-md text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 transition cursor-pointer flex items-center justify-center shadow-2xs"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-3.5 h-3.5" />
                </button>
              )
            )}

            {/* Super Admin Register Modal Button */}
            {onOpenSuperAdminRegister && (
              <button
                type="button"
                id="open-super-admin-reg-btn"
                onClick={onOpenSuperAdminRegister}
                className="p-1.5 rounded-md text-xs font-medium text-purple-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 등록 및 설정"
                aria-label="최고 관리자 등록 및 설정"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Switch to Mobile Concierge View Button */}
            {onSwitchToMobileMode && (
              <button
                type="button"
                id="switch-to-mobile-view-btn"
                onClick={onSwitchToMobileMode}
                className="p-1.5 rounded-md text-xs font-medium text-teal-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer flex items-center justify-center"
                title="모바일 팀원 컨시어지 뷰로 전환"
                aria-label="모바일 팀원 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Mobile Project Selector Button */}
            {onOpenProjectSelector && (
              <button
                type="button"
                id="open-project-selector-header-btn"
                onClick={onOpenProjectSelector}
                className="p-1.5 rounded-md text-xs font-medium text-teal-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer flex items-center justify-center lg:hidden"
                title="비전트립 프로젝트 전환 및 선택"
                aria-label="비전트립 프로젝트 전환 및 선택"
              >
                <FolderKanban className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network & Offline Status Indicator */}
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border transition ${
                !isOnline
                  ? 'bg-amber-950/60 border-amber-700/60 text-amber-300'
                  : serverStatus === 'connected'
                  ? 'bg-slate-800/80 border-slate-700/80 text-emerald-400'
                  : serverStatus === 'connecting'
                  ? 'bg-slate-800/80 border-slate-700/80 text-amber-400'
                  : 'bg-amber-950/40 border-amber-800/50 text-amber-300'
              }`}
              title={
                !isOnline
                  ? '오프라인 모드: 네트워크가 연결되지 않아 로컬 저장소 데이터로 작동 중입니다.'
                  : serverStatus === 'connected'
                  ? '서버와 실시간 연동 중'
                  : serverStatus === 'connecting'
                  ? '서버와 동기화 중...'
                  : '로컬 데이터로 작동 중'
              }
            >
              {!isOnline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-amber-400 text-[10px] font-semibold hidden sm:inline">오프라인</span>
                </>
              ) : serverStatus === 'connected' ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-400 text-[10px] hidden sm:inline">연동됨</span>
                </>
              ) : serverStatus === 'connecting' ? (
                <>
                  <RefreshCw className="w-3 h-3 text-amber-400 animate-spin" />
                  <span className="text-amber-400 text-[10px]">동기화</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400 text-[10px]">로컬모드</span>
                </>
              )}
            </div>

            {/* Manual Sync Icon-Only Button with Pending Outbox Count */}
            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative p-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
                title={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중...'
                    : !isOnline
                    ? `현재 오프라인 상태입니다 (${pendingSyncCount}건의 대기 변경사항)`
                    : pendingSyncCount > 0
                    ? `${pendingSyncCount}건의 오프라인 변경사항을 서버와 동기화`
                    : '서버와 최신 데이터 동기화'
                }
                aria-label={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중...'
                    : !isOnline
                    ? `현재 오프라인 상태입니다 (${pendingSyncCount}건의 대기 변경사항)`
                    : pendingSyncCount > 0
                    ? `${pendingSyncCount}건의 오프라인 변경사항을 서버와 동기화`
                    : '서버와 최신 데이터 동기화'
                }
              >
                <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${isSyncing ? 'animate-spin' : ''}`} />
                {pendingSyncCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] flex items-center justify-center ring-2 ring-slate-900"
                    title={`${pendingSyncCount}개의 동기화 대기 항목`}
                  >
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* Reset Seed Button */}
            <button
              type="button"
              id="reset-seed-data-btn"
              onClick={onResetData}
              disabled={isResetting}
              className="p-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer disabled:opacity-50 flex items-center justify-center"
              title="초기 비전트립 샘플 데이터로 리셋"
              aria-label="초기 비전트립 샘플 데이터로 리셋"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 border-t border-slate-800/80 -mb-px overflow-x-auto scrollbar-none py-0.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-button-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 py-2 px-3 text-xs sm:text-sm font-medium rounded-t-md transition border-b-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-teal-400 text-white bg-slate-800/70 shadow-sm'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
