import React, { ReactNode, useId, useRef } from 'react';
import { motion } from 'motion/react';

export interface ModalTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
  disabled?: boolean;
  title?: string;
}

export interface ModalTabsProps<T extends string = string> {
  tabs: readonly ModalTabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  variant?: 'underline' | 'segmented';
  rightSlot?: ReactNode;
  ariaLabel?: string;
  className?: string;
  idPrefix?: string;
}

/**
 * Zero-CLS High-Contrast Editorial ModalTabs SubHeader Component
 *
 * Designed to sit inside BaseModal's `subHeader` (`shrink-0`) slot directly below the Header.
 * Guarantees zero horizontal or vertical layout shift and same-frame tab synchronization:
 * - No `layout` / `layoutId` animations anywhere; active indicator and content derive synchronously from `activeTab`
 * - Constant `font-semibold` weight across active/inactive states (zero text reflow)
 * - `tabular-nums` on numeric counters/badges
 * - Fixed vertical padding and crisp editorial contrast (`bg-zinc-900 text-white` active pills or `border-zinc-900` underline)
 */
export function ModalTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = 'segmented',
  rightSlot,
  ariaLabel = '모달 탭 메뉴',
  className = '',
  idPrefix,
}: ModalTabsProps<T>) {
  const reactId = useId();
  const groupId = idPrefix || `modal-tabs-${reactId}`;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndices = tabs
      .map((tab, idx) => (!tab.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let nextIndex: number | undefined;

    if (e.key === 'ArrowRight') {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (e.key === 'ArrowLeft') {
      nextIndex =
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== undefined) {
      e.preventDefault();
      const targetTab = tabs[nextIndex];
      if (targetTab) {
        onChange(targetTab.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  if (variant === 'segmented') {
    return (
      <div
        className={`shrink-0 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] px-6 py-2.5 flex items-center justify-between gap-3 ${className}`}
      >
        <div
          role="tablist"
          aria-label={ariaLabel}
          className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 dark:bg-[#1A1110] border border-[#CBD5E1] dark:border-[#F7F4ED]/16 rounded-xl overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab, index) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`${groupId}-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={idPrefix ? `${idPrefix}-panel-${tab.id}` : undefined}
                aria-disabled={tab.disabled || undefined}
                disabled={tab.disabled}
                tabIndex={isActive ? 0 : -1}
                title={tab.title || tab.label}
                aria-label={tab.title || tab.label}
                onClick={() => {
                  if (!tab.disabled && tab.id !== activeTab) {
                    onChange(tab.id);
                  }
                }}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`relative z-10 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/50 dark:focus-visible:ring-[#E2C38B]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                  isActive
                    ? 'bg-white text-[#1B4332] shadow-xs dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:shadow-none'
                    : 'bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-white/60 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422]'
                }`}
              >
                {tab.icon && <span className="shrink-0 flex items-center">{tab.icon}</span>}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`font-mono tabular-nums text-[11px] leading-none px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110]'
                        : 'bg-white/80 text-[#475569] dark:bg-[#302422] dark:text-[#C7C1B5]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {rightSlot && <div className="shrink-0 flex items-center gap-2">{rightSlot}</div>}
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] px-6 flex items-center justify-between gap-4 ${className}`}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex items-center gap-1 overflow-x-auto min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${groupId}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={idPrefix ? `${idPrefix}-panel-${tab.id}` : undefined}
              aria-disabled={tab.disabled || undefined}
              disabled={tab.disabled}
              tabIndex={isActive ? 0 : -1}
              title={tab.title || tab.label}
              aria-label={tab.title || tab.label}
              onClick={() => {
                if (!tab.disabled && tab.id !== activeTab) {
                  onChange(tab.id);
                }
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative py-3 px-3.5 text-[13px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4332]/50 dark:focus-visible:ring-[#E2C38B]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                isActive
                  ? 'text-[#1B4332] dark:text-[#F7F4ED]'
                  : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#948E82] dark:hover:text-[#F7F4ED]'
              }`}
            >
              {tab.icon && <span className="shrink-0 flex items-center">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`font-mono tabular-nums text-[11px] leading-none px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-[#ECFDF5] text-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110]'
                      : 'bg-[#E2E8F0] text-[#475569] dark:bg-[#302422] dark:text-[#C7C1B5]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
              {/* Synchronous active underline driven by activeTab on the same frame */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 border-b-2 ${
                  isActive ? 'border-[#1B4332] dark:border-[#E2C38B] opacity-100' : 'border-transparent opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
      {rightSlot && <div className="shrink-0 flex items-center gap-2 py-2">{rightSlot}</div>}
    </div>
  );
}

export interface ModalTabPanelProps<T extends string = string> {
  tabId: T;
  activeTab: T;
  idPrefix?: string;
  children: ReactNode;
  className?: string;
  keepMounted?: boolean;
  /** Optional opacity-only fade transition (0 -> 1, duration: 0.12) with zero height transition */
  animateOpacity?: boolean;
}

/**
 * Accessible TabPanel companion for ModalTabs.
 * Driven synchronously by `activeTab` so indicator and panel update on the same frame.
 * Optional transition is strictly opacity-only (0 -> 1, duration: 0.12) with zero height or layout animation.
 */
export function ModalTabPanel<T extends string = string>({
  tabId,
  activeTab,
  idPrefix = 'modal-tabs',
  children,
  className = '',
  keepMounted = false,
  animateOpacity = true,
}: ModalTabPanelProps<T>) {
  const isActive = tabId === activeTab;

  if (!isActive && !keepMounted) {
    return null;
  }

  if (animateOpacity) {
    return (
      <motion.div
        key={tabId}
        role="tabpanel"
        id={`${idPrefix}-panel-${tabId}`}
        aria-labelledby={`${idPrefix}-tab-${tabId}`}
        hidden={!isActive}
        tabIndex={0}
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0.12, ease: 'easeOut' }}
        className={`outline-none ${isActive ? '' : 'hidden'} ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      role="tabpanel"
      id={`${idPrefix}-panel-${tabId}`}
      aria-labelledby={`${idPrefix}-tab-${tabId}`}
      hidden={!isActive}
      tabIndex={0}
      className={`outline-none ${isActive ? '' : 'hidden'} ${className}`}
    >
      {children}
    </div>
  );
}
