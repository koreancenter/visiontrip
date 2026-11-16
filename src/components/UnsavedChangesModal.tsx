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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 6 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="bg-[#FFFFFF] max-w-md w-full p-6 border-2 border-[#111111] space-y-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
        >
          <div className="space-y-2.5 border-b border-[#E2E8F0] pb-4">
            <h3 id="unsaved-modal-title" className="text-[20px] font-extrabold text-[#111111] tracking-tight leading-snug">
              {title}
            </h3>
            <p className="text-[15px] text-[#555555] leading-relaxed">
              {message}
            </p>
          </div>

          {targetName && (
            <div className="bg-[#F8F9FA] px-4 py-3 border border-[#E2E8F0] text-[14px] flex items-center justify-between gap-2">
              <span className="text-[#555555] font-medium">이동 대상:</span>
              <span className="font-bold text-[#111111] truncate">{targetName}</span>
            </div>
          )}

          {/* Icon-Only Action Group per RULE[AGENTS_md] */}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-[13px] text-[#555555]">
              선택한 동작으로 계속 진행합니다.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onStay}
                className="p-2 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
                title="편집 계속하기 (취소)"
                aria-label="편집 계속하기 (취소)"
              >
                <X className="w-4 h-4" />
              </button>

              {onSaveAndProceed && (
                <button
                  type="button"
                  onClick={onSaveAndProceed}
                  className="p-2 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center"
                  title="저장 후 이동"
                  aria-label="저장 후 이동"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onDiscard}
                className="p-2 text-[#E53E3E] hover:bg-[#FEF2F2] bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#E53E3E] transition cursor-pointer flex items-center justify-center"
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
