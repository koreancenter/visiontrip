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
          className="bg-[#09090B] rounded-2xl max-w-md w-full p-6 border border-[#18181B] space-y-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
        >
          {/* Header - Pure Typography Title without Left Icon */}
          <div className="space-y-1.5">
            <h3 id="unsaved-modal-title" className="text-sm font-semibold text-[#FAFAFA] tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              {message}
            </p>
          </div>

          {/* Target Info Ribbon */}
          {targetName && (
            <div className="bg-white/[0.02] rounded-lg px-3 py-2 border border-[#18181B] text-xs flex items-center justify-between gap-2">
              <span className="text-[#52525B] font-medium">이동 대상:</span>
              <span className="font-semibold text-[#FAFAFA] truncate">{targetName}</span>
            </div>
          )}

          {/* Icon-Only Action Group with Tooltips & Accessibility Labels per RULE[AGENTS_md] */}
          <div className="pt-3 flex items-center justify-between border-t border-[#18181B]">
            <span className="text-[11px] text-[#52525B]">
              선택한 동작으로 계속 진행합니다.
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onStay}
                className="p-2 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
                title="편집 계속하기 (취소)"
                aria-label="편집 계속하기 (취소)"
              >
                <X className="w-4 h-4" />
              </button>

              {onSaveAndProceed && (
                <button
                  type="button"
                  onClick={onSaveAndProceed}
                  className="p-2 rounded-lg text-[#09090B] bg-[#E4E4E7] hover:bg-[#FAFAFA] transition cursor-pointer flex items-center justify-center"
                  title="저장 후 이동"
                  aria-label="저장 후 이동"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onDiscard}
                className="p-2 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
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
