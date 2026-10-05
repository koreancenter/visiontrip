import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export interface ViewHeaderProps {
  icon: LucideIcon;
  title: string;
  badge?: string | ReactNode;
  subtitle?: string;
  stats?: ReactNode;
  actions?: ReactNode;
  id?: string;
}

/**
 * Minimalist, unified header component for all view menus.
 * Designed to minimize vertical footprint while providing consistent typography,
 * count badge, inline key metrics, and icon-only actions.
 */
export function ViewHeader({
  icon: Icon,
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
      className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.02)] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-h-[44px]"
    >
      {/* Left: Icon, Title, Badge, and optional Subtitle */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200/80">
          <Icon className="w-3.5 h-3.5 text-slate-600" />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight whitespace-nowrap">
            {title}
          </h2>
          {badge && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-xs font-medium text-slate-500 font-mono tabular-nums whitespace-nowrap">
                {badge}
              </span>
            </>
          )}
          {subtitle && (
            <>
              <span aria-hidden="true" className="text-slate-300 hidden xl:inline">·</span>
              <span className="hidden xl:inline text-xs text-slate-400 font-normal truncate">
                {subtitle}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right: Quick KPI chips & Action buttons */}
      <div className="flex items-center gap-2.5 shrink-0 ml-auto sm:ml-0">
        {stats && (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-mono tabular-nums">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}
