import { ArrowRight, X, Check, AlertTriangle } from 'lucide-react';
import { BaseModal, ModalIconActionButton } from './BaseModal';

export interface UnsavedChangesModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  targetName?: string;
  onStay: () => void;
  onDiscard: () => void;
  onSaveAndProceed?: () => Promise<void> | void;
  zIndexClass?: string;
}

export function UnsavedChangesModal({
  isOpen,
  title = '수정 중인 내용이 있습니다',
  message = '현재 카드에서 편집 중인 내용이 저장되지 않았습니다. 저장하지 않고 다른 항목이나 메뉴로 이동하시면 작성 중인 모든 변경사항이 사라집니다.',
  targetName,
  onStay,
  onDiscard,
  onSaveAndProceed,
  zIndexClass = 'z-[60]',
}: UnsavedChangesModalProps) {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onStay}
      size="sm"
      zIndexClass={zIndexClass}
      icon={<AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#FCD34D]" />}
      title={title}
      closeLabel="편집 계속하기 (취소)"
      footerHint="선택한 동작으로 계속 진행합니다."
      footerActions={
        <>
          <ModalIconActionButton
            variant="secondary"
            onClick={onStay}
            icon={<X className="w-4 h-4" />}
            label="편집 계속하기 (취소)"
          />
          {onSaveAndProceed && (
            <ModalIconActionButton
              variant="primary"
              onClick={onSaveAndProceed}
              icon={<Check className="w-4 h-4" />}
              label="저장 후 이동"
            />
          )}
          <ModalIconActionButton
            variant="danger"
            onClick={onDiscard}
            icon={<ArrowRight className="w-4 h-4" />}
            label="저장하지 않고 이동 (변경사항 취소)"
          />
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-[14px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed">{message}</p>

        {targetName && (
          <div className="bg-[#FFFBEB] dark:bg-[#302422] border border-[#FDE68A] dark:border-[#F7F4ED]/14 border-l-4 border-l-[#B45309] dark:border-l-[#E2C38B] rounded-r-xl px-4 py-3 text-[13px] flex items-center justify-between gap-2">
            <span className="text-[#475569] dark:text-[#C7C1B5] font-medium shrink-0">이동 대상:</span>
            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">{targetName}</span>
          </div>
        )}
      </div>
    </BaseModal>
  );
}
