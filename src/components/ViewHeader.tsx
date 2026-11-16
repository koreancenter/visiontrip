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
 * Crisp Editorial Light ViewHeader (Sejong Center Style).
 * High-contrast 2px top structural rule, crisp #111111 typography,
 * readable #555555 secondary metadata, and generous spacing.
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
      className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border-b border-b-[#E2E8F0] px-1 sm:px-2 py-3.5 flex flex-wrap items-center justify-between gap-3 min-h-[56px]"
    >
      {/* Left: Crisp Editorial Typography Title, Badge, Subtitle & Stats */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#111111] tracking-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span className="text-[13px] font-semibold text-[#111111] bg-[#5BC2E7] px-2 py-0.5 font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline text-[13px] text-[#555555] font-medium truncate max-w-md">
              {subtitle}
            </span>
          </>
        )}
        {stats && (
          <>
            <span aria-hidden="true" className="text-[#CBD5E1] hidden xl:inline">·</span>
            <div className="hidden xl:flex items-center gap-2 text-[13px] text-[#555555] font-mono tabular-nums">
              {stats}
            </div>
          </>
        )}
      </div>

      {/* Right: Actions, Inline Search & Action buttons */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0 ml-auto">
        {stats && (
          <div className="flex xl:hidden items-center gap-2 text-[13px] text-[#555555] font-mono tabular-nums w-full sm:w-auto">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}
