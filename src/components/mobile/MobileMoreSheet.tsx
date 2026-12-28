import {
  Check,
  Download,
  KeyRound,
  LogIn,
  LogOut,
  Monitor,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import { UserAccount, VisionTripProject } from '../../types';
import { ThemeSelector } from '../ThemeSelector';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { useFieldPower } from '../../context/FieldPowerContext';
import { IntroPageId } from '../ViTAFooter';
import { EffectiveProjectAccess } from '../../utils/permissions';

interface MobileMoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  activeProject: VisionTripProject | null;
  projects: VisionTripProject[];
  onActivateProject?: (projectId: string) => Promise<void>;
  isDemoMode: boolean;
  isAdminFieldView: boolean;
  effectiveAccess?: EffectiveProjectAccess;
  mobileRoleBadge: string;
  isOnline: boolean;
  lastSyncTime: number | null;
  pendingSyncCount: number;
  canJoinViaCode: boolean;
  onOpenJoinProject?: () => void;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onInstallPWA: () => void;
  onShowIOSGuide: () => void;
  onSwitchToDesktopMode: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  onOpenLogin: () => void;
  onLogout?: () => void;
}

export function MobileMoreSheet({
  isOpen,
  onClose,
  currentUser,
  activeProject,
  projects,
  onActivateProject,
  isDemoMode,
  isAdminFieldView,
  effectiveAccess,
  mobileRoleBadge,
  isOnline,
  lastSyncTime,
  pendingSyncCount,
  canJoinViaCode,
  onOpenJoinProject,
  isInstalled,
  isInstallable,
  isIOS,
  onInstallPWA,
  onShowIOSGuide,
  onSwitchToDesktopMode,
  onOpenIntro,
  onOpenLogin,
  onLogout,
}: MobileMoreSheetProps) {
  const { isCamouflage, toggleCamouflage, mask } = useSecurityCamouflage();
  const {
    effectiveType,
    isSlowNetwork,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 dark:bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="현장 컨시어지 메뉴 및 설정"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface border-t-2 border-t-accent border-x border-line rounded-t-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle & Header */}
        <div className="pt-2.5 pb-3 px-4 border-b border-line bg-elevated shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-line-strong dark:bg-accent mx-auto mb-3" />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-ink-secondary">
                {currentUser ? `${currentUser.name} (${isDemoMode ? '체험 · ' : ''}${mobileRoleBadge})` : '현장 게스트'}
              </p>
              <p className="text-[15px] font-extrabold text-ink truncate">
                {mask(activeProject?.name) || mask('현장 컨시어지 설정')}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 rounded-xl border border-line-strong hover:border-accent bg-surface text-ink-secondary dark:bg-elevated dark:text-ink flex items-center justify-center shrink-0 cursor-pointer transition"
              title="닫기"
              aria-label="메뉴 닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] font-medium text-ink-secondary">
            <span className={!isOnline ? 'text-status-coral font-bold' : 'text-status-emerald font-bold'}>
              {!isOnline ? '오프라인 캐시 모드' : '네트워크 연결됨'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {lastSyncTime
                ? `최근 동기화 ${new Date(lastSyncTime).toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : '로컬 캐시 대기'}
            </span>
            {pendingSyncCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-status-coral font-bold tabular-nums">
                  미전송 {pendingSyncCount}건
                </span>
              </>
            )}
            {isDataSaverActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-accent">
                  데이터 절약{isSlowNetwork && dataSaverPreference === 'auto' ? ` (${effectiveType})` : ''}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 space-y-5 overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Theme Selector Grid (6 Themes) */}
          <section className="space-y-2">
            <h2 className="text-[12.5px] font-extrabold text-ink-secondary tracking-wider">
              워크스페이스 테마 · 한국의 사계절
            </h2>
            <ThemeSelector variant="grid" />
          </section>

          {/* Top 2-Column 1-Tap Field Controls */}
          <section className="space-y-2">
            <h2 className="text-[12.5px] font-extrabold text-ink-secondary tracking-wider">
              현장 모드 빠른 전환
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleCamouflage}
                aria-pressed={isCamouflage}
                className={`min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[12px] font-bold transition cursor-pointer ${
                  isCamouflage
                    ? 'bg-highlight border-highlight text-white dark:bg-accent dark:border-accent dark:text-accent-ink'
                    : 'bg-elevated border-line-strong hover:border-accent text-ink'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>보안 마스킹</span>
                <span className="text-[11px] font-mono">{isCamouflage ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={cycleDataSaverPreference}
                className={`min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[12px] font-bold transition cursor-pointer ${
                  isDataSaverActive
                    ? 'bg-accent border-accent text-accent-ink'
                    : 'bg-elevated border-line-strong hover:border-accent text-ink'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>데이터 절약</span>
                <span className="text-[11px] font-mono">
                  {dataSaverPreference === 'auto'
                    ? isDataSaverActive
                      ? '자동(ON)'
                      : '자동'
                    : dataSaverPreference === 'on'
                    ? '항상 ON'
                    : '항상 OFF'}
                </span>
              </button>
            </div>
          </section>

          {/* Project Switcher */}
          {(projects.length > 0 || (canJoinViaCode && onOpenJoinProject)) && (
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[12.5px] font-extrabold text-ink-secondary tracking-wider">
                  {mask('소속 프로젝트 전환')}
                </h2>
                {canJoinViaCode && onOpenJoinProject && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenJoinProject();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-accent-soft text-accent border border-accent-soft-border text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>+ 참여 코드 합류</span>
                  </button>
                )}
              </div>
              {onActivateProject && projects.length > 0 && (
                <div className="space-y-1.5">
                  {projects.map((proj) => {
                    const isActive = proj.id === activeProject?.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={async () => {
                          if (!isActive) {
                            await onActivateProject(proj.id);
                          }
                          onClose();
                        }}
                        className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          isActive
                            ? 'bg-accent-soft border-accent font-bold text-ink dark:bg-highlight-soft'
                            : 'bg-elevated border-line hover:bg-surface-hover-strong font-medium text-ink-secondary dark:bg-sub dark:border-line-strong dark:hover:bg-surface-hover'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] truncate text-ink">{mask(proj.name)}</p>
                          {proj.destination && (
                            <p className="text-[13px] text-ink-secondary truncate">{mask(proj.destination)}</p>
                          )}
                        </div>
                        {isActive && <Check className="w-4 h-4 text-accent shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* App Install & Mode Switch */}
          <section className="space-y-2">
            <h2 className="text-[12.5px] font-extrabold text-ink-secondary tracking-wider">
              앱 환경 전환
            </h2>
            <div className="space-y-1.5">
              {!isInstalled && (isInstallable || isIOS) && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (isInstallable) {
                      onInstallPWA();
                    } else if (isIOS) {
                      onShowIOSGuide();
                    }
                  }}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-accent bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-between text-[14.5px] font-bold transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Download className="w-4 h-4" />
                    <span>오프라인 현장 앱 설치 (홈 화면 추가)</span>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToDesktopMode();
                }}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-line-strong hover:border-accent bg-elevated hover:bg-surface-hover-strong text-ink flex items-center justify-between text-[14.5px] font-bold transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Monitor className="w-4 h-4 text-accent" />
                  <span>
                    {effectiveAccess?.isSuperAdmin
                      ? '통합 콘솔 데스크탑 모드로 전환'
                      : isAdminFieldView
                      ? '팀 리더 데스크탑 모드로 전환'
                      : '데스크탑 모드로 전환'}
                  </span>
                </span>
              </button>
            </div>
          </section>

          {/* Compact Portal & Policy Links */}
          {onOpenIntro && (
            <section className="space-y-2">
              <h2 className="text-[12.5px] font-extrabold text-ink-secondary tracking-wider">
                서비스 안내 및 정책
              </h2>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'overview', label: '앱 소개·특징' },
                    { id: 'privacy', label: '개인정보처리방침' },
                    { id: 'terms', label: '이용약관' },
                    { id: 'opensource', label: '오픈소스(MIT)' },
                    { id: 'techstack', label: '인프라·기술 스택' },
                    { id: 'developer', label: '개발자·운영사' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenIntro(item.id);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-line hover:border-accent bg-elevated hover:bg-surface-hover-strong text-[13.5px] font-semibold text-ink-secondary hover:text-ink dark:border-line-strong text-left cursor-pointer transition"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Account Actions */}
          <section className="pt-2 border-t border-line flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="flex-1 min-h-[48px] px-3.5 py-2.5 rounded-xl border border-accent bg-accent hover:bg-accent-hover text-accent-ink dark:border-line-strong text-[14.5px] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <LogIn className="w-4 h-4" />
              <span>{currentUser ? '계정 전환' : '로그인'}</span>
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-line-strong hover:border-status-coral-border bg-elevated hover:bg-status-coral-soft text-ink-secondary hover:text-status-coral dark:text-ink text-[14.5px] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                <span>로그오프</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
