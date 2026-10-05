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
      className="bg-white rounded-lg border border-slate-200/90 px-3 py-1.5 shadow-2xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 min-h-[42px]"
    >
      {/* Left: Icon, Title, Badge, and optional Subtitle */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200/80">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-bold text-slate-800 tracking-tight whitespace-nowrap">
            {title}
          </h2>
          {badge && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/70 whitespace-nowrap">
              {badge}
            </span>
          )}
          {subtitle && (
            <span className="hidden xl:inline text-xs text-slate-400 font-normal truncate">
              · {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Right: Quick KPI chips & Action buttons */}
      <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
        {stats && (
          <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60">
            {stats}
          </div>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}
