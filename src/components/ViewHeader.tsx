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
      className="bg-white/[0.02] rounded-xl border border-[#18181B] px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-h-[44px]"
    >
      {/* Left: Pure Typography Title, Badge, and Subtitle without leading icon */}
      <div className="flex items-center gap-2 min-w-0">
        <h2 className="text-sm font-semibold text-[#FAFAFA] tracking-tight whitespace-nowrap">
          {title}
        </h2>
        {badge && (
          <>
            <span aria-hidden="true" className="text-[#27272A]">·</span>
            <span className="text-xs font-medium text-[#A1A1AA] font-mono tabular-nums whitespace-nowrap">
              {badge}
            </span>
          </>
        )}
        {subtitle && (
          <>
            <span aria-hidden="true" className="text-[#27272A] hidden xl:inline">·</span>
            <span className="hidden xl:inline text-xs text-[#52525B] font-normal truncate">
              {subtitle}
            </span>
          </>
        )}
      </div>

      {/* Right: Quick KPI chips & Icon-Only Action buttons */}
      <div className="flex items-center gap-2.5 shrink-0 ml-auto sm:ml-0">
        {stats && (
          <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA] font-mono tabular-nums">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}
