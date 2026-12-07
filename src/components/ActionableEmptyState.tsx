import { ReactNode } from 'react';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
}

interface ActionableEmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  compact?: boolean;
  className?: string;
}

export function ActionableEmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  compact = false,
  className = '',
}: ActionableEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'px-5 py-8' : 'px-6 py-12 sm:py-16'
      } ${className}`}
    >
      <div
        className={`${
          compact ? 'w-11 h-11 mb-3' : 'w-14 h-14 mb-4'
        } rounded-xl bg-accent-soft dark:bg-elevated border border-accent-soft-border dark:border-line-strong text-accent flex items-center justify-center shadow-xs dark:shadow-none`}
      >
        {icon}
      </div>

      <h3
        className={`${
          compact ? 'text-[16px]' : 'text-[18px] sm:text-[20px]'
        } font-extrabold text-ink tracking-tight`}
      >
        {title}
      </h3>

      <p
        className={`${
          compact ? 'text-[13.5px] mt-1.5 max-w-xs' : 'text-[14.5px] mt-2 max-w-md'
        } text-ink-secondary leading-relaxed break-keep`}
      >
        {description}
      </p>

      {(primaryAction || secondaryAction) && (
        <div
          className={`flex flex-wrap items-center justify-center gap-2.5 ${
            compact ? 'mt-4' : 'mt-6'
          }`}
        >
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              disabled={primaryAction.disabled}
              className={`${
                compact ? 'px-3.5 py-2 text-[13px]' : 'px-4 py-2.5 text-[14px]'
              } rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink font-bold transition cursor-pointer inline-flex items-center gap-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {primaryAction.icon}
              <span>{primaryAction.label}</span>
            </button>
          )}

          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              disabled={secondaryAction.disabled}
              className={`${
                compact ? 'px-3.5 py-2 text-[13px]' : 'px-4 py-2.5 text-[14px]'
              } rounded-[6px] bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent font-semibold transition cursor-pointer inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {secondaryAction.icon}
              <span>{secondaryAction.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
