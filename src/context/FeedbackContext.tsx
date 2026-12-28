import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Info, Trash2, X } from 'lucide-react';
import { BaseModal, ModalIconActionButton } from '../components/BaseModal';

export type FeedbackTone = 'default' | 'danger';
export type ToastTone = 'info' | 'success' | 'error';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: FeedbackTone;
}

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface FeedbackContextValue {
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
  notify: (message: string, tone?: ToastTone) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
    };
  }, []);

  const closeConfirm = useCallback((result: boolean) => {
    setConfirmState(null);
    if (resolverRef.current) {
      const resolve = resolverRef.current;
      resolverRef.current = null;
      resolve(result);
    }
  }, []);

  const confirm = useCallback((options: ConfirmOptions | string): Promise<boolean> => {
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }
    const normalized: ConfirmOptions =
      typeof options === 'string'
        ? {
            title: '확인',
            message: options,
            confirmLabel: '확인',
            cancelLabel: '취소',
            tone: 'default',
          }
        : {
            title: options.title || (options.tone === 'danger' ? '삭제 확인' : '확인'),
            message: options.message,
            confirmLabel: options.confirmLabel || (options.tone === 'danger' ? '삭제' : '확인'),
            cancelLabel: options.cancelLabel || '취소',
            tone: options.tone || 'default',
          };

    setConfirmState(normalized);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    const timer = window.setTimeout(() => {
      dismissToast(id);
    }, 3600);
    timersRef.current.push(timer);
  }, [dismissToast]);

  const isDanger = confirmState?.tone === 'danger';

  return (
    <FeedbackContext.Provider value={{ confirm, notify }}>
      {children}

      <BaseModal
        isOpen={Boolean(confirmState)}
        onClose={() => closeConfirm(false)}
        size="sm"
        zIndexClass="z-[90]"
        icon={
          isDanger ? (
            <Trash2 className="w-4 h-4 text-status-coral" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-accent" />
          )
        }
        title={confirmState?.title || '확인'}
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => closeConfirm(false)}
              icon={<X className="w-4 h-4" />}
              label={confirmState?.cancelLabel || '취소'}
            />
            <ModalIconActionButton
              variant={isDanger ? 'danger' : 'primary'}
              onClick={() => closeConfirm(true)}
              icon={isDanger ? <Trash2 className="w-4 h-4" /> : <Check className="w-4 h-4" />}
              label={confirmState?.confirmLabel || '확인'}
            />
          </>
        }
      >
        <p className="text-[14.5px] text-ink-secondary leading-relaxed break-keep">
          {confirmState?.message}
        </p>
      </BaseModal>

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          aria-atomic="false"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 right-4 left-4 md:left-auto z-[95] flex flex-col gap-2 pointer-events-none md:max-w-sm"
        >
          {toasts.map((toast) => {
            const toneClass =
              toast.tone === 'error'
                ? 'bg-status-coral-soft border-status-coral-border text-status-coral'
                : toast.tone === 'success'
                ? 'bg-status-emerald-soft border-status-emerald-border text-status-emerald'
                : 'bg-surface border-line-strong text-ink';
            return (
              <div
                key={toast.id}
                role="status"
                className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-[6px] border shadow-sm text-[13.5px] font-medium leading-snug ${toneClass}`}
              >
                {toast.tone === 'error' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : toast.tone === 'success' ? (
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span className="flex-1 break-keep">{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  title="알림 닫기"
                  aria-label="알림 닫기"
                  className="p-0.5 rounded-[4px] hover:bg-sub transition cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </FeedbackContext.Provider>
  );
};

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }
  return ctx;
}
