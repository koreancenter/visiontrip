import React, {
  ReactNode,
  useEffect,
  useId,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

/**
 * Standardized modal size presets enforcing vertical anchoring and anti-jitter rules:
 * - `sm` (`max-w-md` / 448px): Confirmation and warning dialogs. Centered (`items-center`), `h-auto`.
 * - `md` (`max-w-lg` / 512px): Standard single-form modals. Top-anchored (`pt-[8vh] sm:pt-[10vh]`, `max-h-[82dvh]`) so validation errors or dynamic fields expand downward without upward layout jump.
 * - `lg` (`max-w-2xl` / 672px): Tabbed modals and detailed multi-section forms. Centered (`items-center`) with a fixed body height (`fixedBodyHeight`, default `h-[min(360px,52dvh)]`) so tab switches never alter outer modal height.
 * - `xl` (`max-w-4xl` / 896px): Document previews and complex workspace modals. Centered (`items-center`) with fixed viewport height (`h-[80dvh]`).
 */
export type BaseModalSize = 'sm' | 'md' | 'lg' | 'xl';

interface SizePresetConfig {
  maxWidth: string;
  backdropLayout: string;
  shellHeight: string;
}

const SIZE_PRESETS: Record<BaseModalSize, SizePresetConfig> = {
  sm: {
    maxWidth: 'max-w-md',
    backdropLayout: 'items-center p-4',
    shellHeight: 'h-auto max-h-[calc(100dvh-2rem)]',
  },
  md: {
    maxWidth: 'max-w-lg',
    backdropLayout: 'items-start px-4 pb-4 pt-[8vh] sm:pt-[10vh]',
    shellHeight: 'h-auto max-h-[82dvh]',
  },
  lg: {
    maxWidth: 'max-w-2xl',
    backdropLayout: 'items-center p-4',
    shellHeight: 'max-h-[calc(100dvh-2rem)]',
  },
  xl: {
    maxWidth: 'max-w-4xl',
    backdropLayout: 'items-center p-4',
    shellHeight: 'h-[80dvh] max-h-[calc(100dvh-2rem)]',
  },
};

const DEFAULT_LG_FIXED_BODY_HEIGHT = 'h-[min(360px,52dvh)]';

// Module-level modal stack for stacked Escape handling & safe body scroll lock
const activeModalStack: string[] = [];
let originalBodyOverflow: string | null = null;

function registerModalInStack(id: string) {
  if (!activeModalStack.includes(id)) {
    if (activeModalStack.length === 0 && typeof document !== 'undefined') {
      originalBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeModalStack.push(id);
  }
}

function unregisterModalFromStack(id: string) {
  const index = activeModalStack.indexOf(id);
  if (index !== -1) {
    activeModalStack.splice(index, 1);
  }
  if (activeModalStack.length === 0 && typeof document !== 'undefined') {
    document.body.style.overflow = originalBodyOverflow ?? '';
    originalBodyOverflow = null;
  }
}

function isTopModalInStack(id: string): boolean {
  return activeModalStack[activeModalStack.length - 1] === id;
}

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;

  /** Header */
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  headerActions?: ReactNode;
  showCloseButton?: boolean;
  closeLabel?: string;

  /** Optional SubHeader / Tabs slot (sits directly below Header without layout shift) */
  subHeader?: ReactNode;

  /** Scrollable Body */
  children: ReactNode;
  disableBodyPadding?: boolean;
  /**
   * Fixed body height (Tailwind height class e.g. `h-[360px]`, `h-[min(360px,52dvh)]` or CSS length).
   * Defaults to `h-[min(360px,52dvh)]` for `size="lg"` to prevent outer height jitter when switching tabs.
   */
  fixedBodyHeight?: string;

  /** Fixed Footer */
  footer?: ReactNode;
  footerHint?: ReactNode;
  footerActions?: ReactNode;

  /** Form support (wraps Body + Footer in <form> while preserving 4-section flex anatomy) */
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
  noValidate?: boolean;

  /**
   * Modal width, vertical anchoring, and height policy preset:
   * - `'sm'`: Confirmation / warning dialogs (`max-w-md`, centered, `h-auto`)
   * - `'md'` (default): Standard single-form modals (`max-w-lg`, top-anchored, `max-h-[82dvh]`)
   * - `'lg'`: Tabbed modals & multi-section forms (`max-w-2xl`, centered, fixed body height)
   * - `'xl'`: Document previews & workspace modals (`max-w-4xl`, centered, `h-[80dvh]`)
   */
  size?: BaseModalSize;
  zIndexClass?: string;
  /** Dismiss modal when clicking the backdrop overlay (default: `true`) */
  closeOnBackdrop?: boolean;
  /** Dismiss modal when pressing the Escape key (default: `true`) */
  closeOnEsc?: boolean;
  preventClose?: boolean;

  /** Optional class overrides */
  backdropClassName?: string;
  shellClassName?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;

  /** Identifiers & Accessibility */
  id?: string;
  ariaLabel?: string;
}

/**
 * Standardized Zero-CLS Modal Foundation
 *
 * Enforces the strict 4-section structural anatomy:
 * 1. Header (`shrink-0`)
 * 2. SubHeader / Tabs (`shrink-0`, optional)
 * 3. Body (`flex-1 min-h-0 overflow-y-auto`, `scrollbar-gutter: stable`) — the ONLY scrollable region
 * 4. Footer (`shrink-0`)
 */
export function BaseModal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  badge,
  headerActions,
  showCloseButton = true,
  closeLabel = '닫기',
  subHeader,
  children,
  disableBodyPadding = false,
  fixedBodyHeight,
  footer,
  footerHint,
  footerActions,
  onSubmit,
  noValidate = false,
  size = 'md',
  zIndexClass = 'z-50',
  closeOnBackdrop = true,
  closeOnEsc = true,
  preventClose = false,
  backdropClassName = '',
  shellClassName = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  id,
  ariaLabel,
}: BaseModalProps) {
  const reactId = useId();
  const modalId = id || `base-modal-${reactId}`;
  const titleId = `${modalId}-title`;
  const subtitleId = `${modalId}-subtitle`;

  const shellRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const mouseDownOnBackdropRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Stack registration, body scroll lock, and focus restoration
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    registerModalInStack(modalId);

    // Move focus into the modal only if an inner element (e.g. autoFocus) hasn't claimed it
    const rafId = window.requestAnimationFrame(() => {
      if (shellRef.current && !shellRef.current.contains(document.activeElement)) {
        shellRef.current.focus({ preventScroll: true });
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      unregisterModalFromStack(modalId);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, modalId]);

  // Escape key dismissal (top-most modal only)
  useEffect(() => {
    if (!isOpen || !closeOnEsc) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !preventClose && isTopModalInStack(modalId)) {
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEsc, preventClose, modalId]);

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseDownOnBackdropRef.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      closeOnBackdrop &&
      !preventClose &&
      e.target === e.currentTarget &&
      mouseDownOnBackdropRef.current
    ) {
      onClose();
    }
    mouseDownOnBackdropRef.current = false;
  };

  const hasFooter = Boolean(footer || footerHint || footerActions);
  const sizePreset = SIZE_PRESETS[size];
  const resolvedBodyHeight =
    fixedBodyHeight !== undefined
      ? fixedBodyHeight
      : size === 'lg'
      ? DEFAULT_LG_FIXED_BODY_HEIGHT
      : undefined;
  const hasFixedBodyHeight = Boolean(resolvedBodyHeight);
  const isTailwindHeightClass =
    hasFixedBodyHeight && /(?:^|\s)h-/.test(resolvedBodyHeight!);

  const bodySection = (
    <div
      className={`${
        hasFixedBodyHeight ? 'flex-initial' : 'flex-1'
      } min-h-0 overflow-y-auto custom-scrollbar ${
        isTailwindHeightClass ? resolvedBodyHeight : ''
      } ${disableBodyPadding ? '' : 'px-6 py-5'} ${bodyClassName}`}
      style={{
        scrollbarGutter: 'stable',
        ...(hasFixedBodyHeight && !isTailwindHeightClass
          ? { height: resolvedBodyHeight }
          : {}),
      }}
    >
      {children}
    </div>
  );

  const footerSection = hasFooter ? (
    <div
      className={`shrink-0 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] px-6 py-3.5 flex items-center justify-between gap-3 ${footerClassName}`}
    >
      {footer ? (
        footer
      ) : (
        <>
          <div className="min-w-0 flex-1 text-xs text-[#64748B] dark:text-[#948E82] truncate">
            {footerHint}
          </div>
          {footerActions && (
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {footerActions}
            </div>
          )}
        </>
      )}
    </div>
  ) : null;

  const modalMarkup = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key={modalId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          onMouseDown={handleBackdropMouseDown}
          onClick={handleBackdropClick}
          className={`fixed inset-0 ${zIndexClass} bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-[3px] flex justify-center overflow-y-auto ${sizePreset.backdropLayout} ${backdropClassName}`}
        >
          <motion.div
            ref={shellRef}
            id={modalId}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : titleId}
            aria-describedby={subtitle ? subtitleId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`w-full ${sizePreset.maxWidth} ${sizePreset.shellHeight} bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/18 rounded-xl shadow-2xl text-[#0F172A] dark:text-[#F7F4ED] flex flex-col overflow-hidden outline-none ${shellClassName}`}
          >
            {/* 1. Header (shrink-0) */}
            <div
              className={`shrink-0 px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] flex items-center justify-between gap-4 ${headerClassName}`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {icon && (
                  <div className="shrink-0 w-9 h-9 rounded-lg bg-[#ECFDF5] dark:bg-[#302422] border border-[#A7F3D0] dark:border-[#F7F4ED]/16 text-[#1B4332] dark:text-[#E2C38B] flex items-center justify-center">
                    {icon}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2
                      id={titleId}
                      className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] truncate leading-snug"
                    >
                      {title}
                    </h2>
                    {badge && <div className="shrink-0">{badge}</div>}
                  </div>
                  {subtitle && (
                    <p
                      id={subtitleId}
                      className="text-xs text-[#64748B] dark:text-[#948E82] truncate mt-0.5 leading-normal"
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              {(headerActions || showCloseButton) && (
                <div className="flex items-center gap-1.5 shrink-0">
                  {headerActions}
                  {showCloseButton && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!preventClose) onClose();
                      }}
                      disabled={preventClose}
                      className="w-8 h-8 rounded-lg text-[#64748B] dark:text-[#C7C1B5] hover:text-[#0F172A] dark:hover:text-[#F7F4ED] hover:bg-[#E2E8F0]/70 dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/20 transition cursor-pointer flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                      title={closeLabel}
                      aria-label={closeLabel}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 2. SubHeader / Tabs (shrink-0, optional) */}
            {subHeader && (
              <div className="shrink-0 bg-[#F8FAFC] dark:bg-[#211715]">
                {subHeader}
              </div>
            )}

            {/* 3. Body (flex-1 overflow-y-auto) & 4. Footer (shrink-0) */}
            {onSubmit ? (
              <form
                onSubmit={onSubmit}
                noValidate={noValidate}
                className="flex flex-col flex-1 min-h-0 overflow-hidden"
              >
                {bodySection}
                {footerSection}
              </form>
            ) : (
              <>
                {bodySection}
                {footerSection}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(modalMarkup, document.body);
}

export interface ModalIconActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'secondary' | 'primary' | 'danger' | 'ghost';
  icon: ReactNode;
  label: string;
}

/**
 * Icon-Only Footer / Header Action Button aligned with RULE[AGENTS_md]
 * and consistent with UniversalActionGroup conventions.
 */
export function ModalIconActionButton({
  variant = 'secondary',
  icon,
  label,
  className = '',
  type = 'button',
  ...props
}: ModalIconActionButtonProps) {
  const variantClasses: Record<
    NonNullable<ModalIconActionButtonProps['variant']>,
    string
  > = {
    secondary:
      'bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] border border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/20 dark:hover:border-[#F7F4ED]/40',
    primary:
      'bg-[#1B4332] hover:bg-[#143326] text-white font-bold border border-[#1B4332] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] dark:border-[#F7F4ED] shadow-sm',
    danger:
      'bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] dark:bg-[#302422] dark:hover:bg-[#2D1919] dark:text-[#FCA5A5] dark:border-[#F7F4ED]/20 dark:hover:border-[#FCA5A5]/50',
    ghost:
      'bg-transparent hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] dark:hover:bg-[#302422] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] border border-transparent',
  };

  return (
    <button
      type={type}
      title={props.title || label}
      aria-label={props['aria-label'] || label}
      className={`w-9 h-9 rounded-lg transition cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-35 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
}
