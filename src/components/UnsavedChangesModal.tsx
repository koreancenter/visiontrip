import { ArrowRight, X, Check } from 'lucide-react';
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="bg-[#16181D] rounded-2xl max-w-md w-full p-6 border border-[#23262F] space-y-4 shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
        >
          {/* Header - Pure Typography Title without Left Icon */}
          <div className="space-y-1.5">
            <h3 id="unsaved-modal-title" className="text-sm font-semibold text-[#ECEEF2] tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-[#9BA1AE] leading-relaxed">
              {message}
            </p>
          </div>

          {/* Target Info Ribbon */}
          {targetName && (
            <div className="bg-[#131417] rounded-lg px-3 py-2 border border-[#23262F] text-xs flex items-center justify-between gap-2">
              <span className="text-[#616773] font-medium">이동 대상:</span>
              <span className="font-semibold text-[#ECEEF2] truncate">{targetName}</span>
            </div>
          )}

          {/* Icon-Only Action Group with Tooltips & Accessibility Labels per RULE[AGENTS_md] */}
          <div className="pt-3 flex items-center justify-between border-t border-[#23262F]">
            <span className="text-[11px] text-[#616773]">
              선택한 동작으로 계속 진행합니다.
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onStay}
                className="p-2 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="편집 계속하기 (취소)"
                aria-label="편집 계속하기 (취소)"
              >
                <X className="w-4 h-4" />
              </button>

              {onSaveAndProceed && (
                <button
                  type="button"
                  onClick={onSaveAndProceed}
                  className="p-2 rounded-lg text-[#ECEEF2] bg-[#252831] hover:bg-[#303441] border border-[#3A404F] transition cursor-pointer flex items-center justify-center"
                  title="저장 후 이동"
                  aria-label="저장 후 이동"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onDiscard}
                className="p-2 rounded-lg text-[#616773] hover:text-[#EF4444] hover:bg-red-500/10 bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] hover:border-red-500/20 transition cursor-pointer flex items-center justify-center"
                title="저장하지 않고 이동 (변경사항 취소)"
                aria-label="저장하지 않고 이동 (변경사항 취소)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
