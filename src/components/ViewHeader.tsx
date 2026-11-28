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
      className="bg-transparent border-t-2 border-t-accent border-b border-b-[#E2E8F0] dark:border-b-line px-1 sm:px-2 py-7 flex flex-wrap items-center justify-between gap-4 min-h-[72px]"
    >
      {/* Left: Typography Title, Badge, Subtitle & Stats */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 min-w-0">
        <h2 className="text-[28px] sm:text-[34px] font-extrabold text-ink tracking-tight leading-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink text-lg">·</span>
            <span className="text-[12.5px] font-bold text-highlight bg-highlight-soft border border-highlight-border rounded-[4px] px-2.5 py-1 font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline text-[15px] text-ink-secondary font-medium leading-relaxed truncate max-w-md">
              {subtitle}
            </span>
          </>
        )}
        {stats && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink hidden xl:inline">·</span>
            <div className="hidden xl:flex items-center gap-2.5 text-[14px] text-ink-secondary font-mono tabular-nums">
              {stats}
            </div>
          </>
        )}
      </div>

      {/* Right: Actions, Inline Search & Action buttons */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 ml-auto">
        {stats && (
          <div className="flex xl:hidden items-center gap-2.5 text-[14px] text-ink-secondary font-mono tabular-nums w-full sm:w-auto">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
