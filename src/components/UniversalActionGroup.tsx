import React, { ReactNode } from 'react';
import { Eye, Edit3, Save, Trash2, RefreshCw } from 'lucide-react';

export interface ActionButtonConfig {
  id?: string;
  label: string;
  onClick: () => void | Promise<void>;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface UniversalActionGroupProps {
  // Mode toggle (e.g. Preview <-> Edit)
  mode?: 'view' | 'edit';
  onToggleMode?: () => void;
  viewModeLabel?: string;
  editModeLabel?: string;
  editLabel?: string;
  onCancel?: () => void;
  cancelLabel?: string;

  // Primary action (e.g. Save / Register / Send)
  onSave?: () => void | Promise<void>;
  saveLabel?: string;
  isSaving?: boolean;
  saveDisabled?: boolean;
  saveFeedback?: string | null;

  // Secondary action (e.g. Delete / Reset)
  onDelete?: () => void | Promise<void>;
  deleteLabel?: string;
  deleteDisabled?: boolean;
  deleteTitle?: string;

  // Custom additional action if needed
  extraActions?: ReactNode;

  className?: string;
}

export const UniversalActionGroup: React.FC<UniversalActionGroupProps> = ({
  mode,
  onToggleMode,
  viewModeLabel = '미리보기',
  editModeLabel = '수정',
  editLabel,
  onCancel,
  cancelLabel,
  onSave,
  saveLabel = '저장',
  isSaving = false,
  saveDisabled = false,
  saveFeedback = null,
  onDelete,
  deleteLabel = '삭제',
  deleteDisabled = false,
  deleteTitle,
  extraActions,
  className = '',
}) => {
  return (
    <div
      id="universal-action-group"
      className={`inline-flex items-center gap-1 p-1 bg-[#F8FAFC] dark:bg-[#211715] border border-[#CBD5E1] dark:border-[#F7F4ED]/16 rounded-[6px] shrink-0 select-none ${className}`}
    >
      {/* Save Feedback Notice (Pure Typography) */}
      {saveFeedback && (
        <span className="text-[13px] text-[#1B4332] dark:text-[#E2C38B] font-bold px-2 py-0.5">
          {saveFeedback}
        </span>
      )}

      {/* Extra actions if provided */}
      {extraActions}

      {/* 1. View / Edit Mode Toggle Button (Icon-Only per RULE[AGENTS_md]) */}
      {(onToggleMode || onCancel) && (
        <button
          type="button"
          id="btn-action-mode-toggle"
          onClick={onToggleMode || onCancel}
          title={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          aria-label={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          className={`p-2 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            mode === 'edit'
              ? 'bg-[#ECFDF5] text-[#1B4332] border-[#A7F3D0] hover:bg-[#D1FAE5] dark:bg-[#E2C38B]/20 dark:text-[#E2C38B] dark:border-[#E2C38B]/50 dark:hover:bg-[#E2C38B]/30'
              : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:bg-[#F1F5F9] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:bg-[#3B2D2A]'
          }`}
        >
          {mode === 'edit' ? (
            <Eye className="w-4 h-4" />
          ) : (
            <Edit3 className="w-4 h-4" />
          )}
        </button>
      )}

      {/* 2. Save / Action Button (Icon-Only per RULE[AGENTS_md]) */}
      {onSave && (
        <button
          type="button"
          id="btn-action-save"
          onClick={onSave}
          disabled={isSaving || saveDisabled}
          className="p-2 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-bold"
          title={saveLabel}
          aria-label={saveLabel}
        >
          {isSaving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
        </button>
      )}

      {/* 3. Delete / Clear Button (Icon-Only per RULE[AGENTS_md]) */}
      {onDelete && (
        <button
          type="button"
          id="btn-action-delete"
          onClick={onDelete}
          disabled={deleteDisabled}
          className="p-2 rounded-[4px] bg-white text-[#64748B] border-[#CBD5E1] hover:text-[#B91C1C] hover:bg-[#FEF2F2] hover:border-[#FECACA] dark:bg-[#302422] dark:text-[#C7C1B5] dark:hover:text-[#FCA5A5] dark:hover:bg-[#2D1919] dark:hover:border-[#FCA5A5]/45 border dark:border-[#F7F4ED]/18 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center"
          title={deleteTitle || deleteLabel}
          aria-label={deleteTitle || deleteLabel}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
