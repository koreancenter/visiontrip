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
 * Ultra Luxury Minimalist ViewHeader.
 * Embodying pure typography on Sumi Ink black surface,
 * retaining subtle hairline framing and quiet tabular Hanji badge indicators.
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
      className="bg-[#16181D] rounded-xl border border-[#23262F] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 min-h-[44px]"
    >
      {/* Left: Pure Typography Title, Badge, Subtitle & Stats */}
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <h2 className="text-sm font-semibold text-[#ECEEF2] tracking-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#2D313C]">·</span>
            <span className="text-xs font-medium text-[#9BA1AE] font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#2D313C] hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline text-xs text-[#616773] font-normal truncate max-w-xs">
              {subtitle}
            </span>
          </>
        )}
        {stats && (
          <>
            <span aria-hidden="true" className="text-[#2D313C] hidden xl:inline">·</span>
            <div className="hidden xl:flex items-center gap-1.5 text-xs text-[#9BA1AE] font-mono tabular-nums">
              {stats}
            </div>
          </>
        )}
      </div>

      {/* Right: Actions, Inline Search & Action buttons */}
      <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
        {stats && (
          <div className="flex xl:hidden items-center gap-1.5 text-xs text-[#9BA1AE] font-mono tabular-nums w-full sm:w-auto">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}
