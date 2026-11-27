import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export interface ViewHeaderProps {
  icon?: LucideIcon;
  title: string;
  badge?: string | ReactNode;
  subtitle?: string;
  stats?: ReactNode;
  actions?: ReactNode;
  id?: string;
}

/**
 * Modern Mission Workspace ViewHeader (Light-First + Night/Field Dark Mode).
 */
export function ViewHeader({
  title,
  badge,
  subtitle,
  stats,
  actions,
  id,
}: ViewHeaderProps) {
  return (
    <div
      id={id}
      className="bg-transparent border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-b border-b-[#E2E8F0] dark:border-b-[#F7F4ED]/16 px-1 sm:px-2 py-7 flex flex-wrap items-center justify-between gap-4 min-h-[72px]"
    >
      {/* Left: Typography Title, Badge, Subtitle & Stats */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 min-w-0">
        <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight leading-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25 text-lg">·</span>
            <span className="text-[12.5px] font-bold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] dark:text-[#E2C38B] dark:bg-[#E2C38B]/15 dark:border-[#E2C38B]/40 rounded-[4px] px-2.5 py-1 font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25 hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline text-[15px] text-[#334155] dark:text-[#C7C1B5] font-medium leading-relaxed truncate max-w-md">
              {subtitle}
            </span>
          </>
        )}
        {stats && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25 hidden xl:inline">·</span>
            <div className="hidden xl:flex items-center gap-2.5 text-[14px] text-[#334155] dark:text-[#C7C1B5] font-mono tabular-nums">
              {stats}
            </div>
          </>
        )}
      </div>

      {/* Right: Actions, Inline Search & Action buttons */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 ml-auto">
        {stats && (
          <div className="flex xl:hidden items-center gap-2.5 text-[14px] text-[#334155] dark:text-[#C7C1B5] font-mono tabular-nums w-full sm:w-auto">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
