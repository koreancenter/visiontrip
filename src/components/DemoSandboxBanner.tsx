import { Compass, LogIn, ShieldCheck, LayoutDashboard, User, Eye } from 'lucide-react';
import { DemoPersonaRole } from '../types';
import { DEMO_PERSONAS, ROLE_PERMISSION_STATUS_PILLS } from '../utils/permissions';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface DemoSandboxBannerProps {
  demoRole: DemoPersonaRole;
  onSwitchRole: (role: DemoPersonaRole) => void;
  onOpenLogin: () => void;
  onBackToPortal: () => void;
}

const ROLE_ORDER: DemoPersonaRole[] = ['SUPER_ADMIN', 'PROJECT_ADMIN', 'MEMBER'];

export function DemoSandboxBanner({
  demoRole,
  onSwitchRole,
  onOpenLogin,
  onBackToPortal,
}: DemoSandboxBannerProps) {
  const { mask } = useSecurityCamouflage();
  const statusPillText = ROLE_PERMISSION_STATUS_PILLS[demoRole];

  return (
    <div
      role="region"
      aria-label="데모 체험 역할 전환 바"
      className="w-full bg-accent text-accent-ink dark:bg-[#09090B] dark:text-ink border-b border-accent-hover dark:border-line-strong no-print z-50 h-[44px] max-h-[44px] flex items-center"
    >
      <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 text-[12.5px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center font-bold text-accent-soft-border dark:text-accent whitespace-nowrap shrink-0">
            <span className="sm:hidden">데모</span>
            <span className="hidden sm:inline">데모 체험</span>
          </span>
          <span
            id="demo-banner-role-pill"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-white dark:bg-elevated dark:border-line-strong dark:text-ink text-[11.5px] font-semibold truncate"
          >
            {demoRole === 'SUPER_ADMIN' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : demoRole === 'PROJECT_ADMIN' ? (
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{mask(statusPillText)}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="데모 체험 역할 선택"
            className="inline-flex items-center rounded-[4px] border border-white/20 dark:border-line-strong bg-accent-hover dark:bg-surface overflow-hidden"
          >
            {ROLE_ORDER.map((role) => {
              const spec = DEMO_PERSONAS[role];
              const isActive = demoRole === role;
              const Icon =
                role === 'SUPER_ADMIN'
                  ? ShieldCheck
                  : role === 'PROJECT_ADMIN'
                  ? LayoutDashboard
                  : User;

              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => onSwitchRole(role)}
                  aria-pressed={isActive}
                  title={`${spec.shortLabel} 역할로 전환`}
                  className={`px-2 sm:px-2.5 py-1 min-h-[32px] text-[12px] sm:text-[12.5px] font-bold transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-accent dark:bg-accent dark:text-accent-ink'
                      : 'text-white/80 hover:bg-white/10 hover:text-white dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xs:inline sm:inline">{spec.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenLogin}
            title="실제 계정 로그인"
            aria-label="실제 계정 로그인"
            className="h-8 px-2.5 sm:px-3 rounded-[4px] bg-white hover:bg-[#F8FAFC] text-accent dark:bg-accent dark:hover:bg-accent-hover dark:text-accent-ink text-[12px] sm:text-[12.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">실제 로그인</span>
          </button>

          <button
            type="button"
            onClick={onBackToPortal}
            className="w-8 h-8 rounded-[4px] bg-accent-hover hover:bg-white/15 text-accent-ink/85 hover:text-accent-ink border border-white/20 dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:hover:text-accent dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
            title="메인 화면으로 돌아가기"
            aria-label="메인 화면으로 돌아가기"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
