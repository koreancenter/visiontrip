import { AlertTriangle, ArrowRight, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface UnsavedChangesModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  targetName?: string;
  onStay: () => void;
  onDiscard: () => void;
  onSaveAndProceed?: () => Promise<void> | void;
}

export function UnsavedChangesModal({
  isOpen,
  title = '수정 중인 내용이 있습니다',
  message = '현재 카드에서 편집 중인 내용이 저장되지 않았습니다. 저장하지 않고 다른 항목이나 메뉴로 이동하시면 작성 중인 모든 변경사항이 사라집니다.',
  targetName,
  onStay,
  onDiscard,
  onSaveAndProceed,
}: UnsavedChangesModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.15 }}
          className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
        >
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 id="unsaved-modal-title" className="text-base font-bold text-slate-900">
                {title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          {/* Target Info Badge */}
          {targetName && (
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-xs flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">이동하려는 대상:</span>
              <span className="font-bold text-slate-800 truncate">{targetName}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 flex-wrap">
            <button
              type="button"
              onClick={onStay}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer flex items-center gap-1.5"
              title="편집 계속하기"
              aria-label="편집 계속하기"
            >
              <X className="w-3.5 h-3.5" />
              <span>편집 계속하기</span>
            </button>

            {onSaveAndProceed && (
              <button
                type="button"
                onClick={onSaveAndProceed}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition cursor-pointer flex items-center gap-1.5"
                title="저장 후 이동"
                aria-label="저장 후 이동"
              >
                <Check className="w-3.5 h-3.5" />
                <span>저장 후 이동</span>
              </button>
            )}

            <button
              type="button"
              onClick={onDiscard}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition cursor-pointer flex items-center gap-1.5"
              title="저장하지 않고 이동"
              aria-label="저장하지 않고 이동"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>저장하지 않고 이동</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
