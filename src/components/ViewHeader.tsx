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
 * Luminous Sumi & Champagne Editorial ViewHeader.
 * Architectural champagne top rule, warm alabaster typography,
 * readable stone secondary metadata, and generous spacing.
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
      className="bg-transparent border-t-2 border-t-[#E2C38B]/80 border-b border-b-[#F7F4ED]/16 px-1 sm:px-2 py-7 flex flex-wrap items-center justify-between gap-4 min-h-[72px]"
    >
      {/* Left: Editorial Typography Title, Badge, Subtitle & Stats */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 min-w-0">
        <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#F7F4ED] tracking-tight leading-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#F7F4ED]/25 text-lg">·</span>
            <span className="text-[12.5px] font-bold text-[#E2C38B] bg-[#E2C38B]/15 border border-[#E2C38B]/40 rounded-[4px] px-2.5 py-1 font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#F7F4ED]/25 hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline text-[15px] text-[#C7C1B5] font-medium leading-relaxed truncate max-w-md">
              {subtitle}
            </span>
          </>
        )}
        {stats && (
          <>
            <span aria-hidden="true" className="text-[#F7F4ED]/25 hidden xl:inline">·</span>
            <div className="hidden xl:flex items-center gap-2.5 text-[14px] text-[#C7C1B5] font-mono tabular-nums">
              {stats}
            </div>
          </>
        )}
      </div>

      {/* Right: Actions, Inline Search & Action buttons */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 ml-auto">
        {stats && (
          <div className="flex xl:hidden items-center gap-2.5 text-[14px] text-[#C7C1B5] font-mono tabular-nums w-full sm:w-auto">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
