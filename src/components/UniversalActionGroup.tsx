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
      className={`inline-flex items-center gap-1 p-1 bg-[#F8F9FA] border border-[#E2E8F0] shrink-0 select-none ${className}`}
    >
      {/* Save Feedback Notice (Pure Typography) */}
      {saveFeedback && (
        <span className="text-[13px] text-[#111111] font-bold px-2 py-0.5">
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
          className={`p-2 transition cursor-pointer flex items-center justify-center border ${
            mode === 'edit'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] hover:bg-[#222222]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111] hover:bg-[#F8F9FA]'
          }`}
        >
          {mode === 'edit' ? (
            <Eye className="w-4 h-4" />
          ) : (
            <Edit3 className="w-4 h-4" />
          )}
        </button>
      )}

      {/* 2. Save / Action Button (Icon-Only per RULE[AGENTS_md], Vivid Yellow CTA) */}
      {onSave && (
        <button
          type="button"
          id="btn-action-save"
          onClick={onSave}
          disabled={isSaving || saveDisabled}
          className="p-2 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-bold"
          title={saveLabel}
          aria-label={saveLabel}
        >
          {isSaving ? (
            <RefreshCw className="w-4 h-4 animate-spin text-[#111111]" />
          ) : (
            <Save className="w-4 h-4 text-[#111111]" />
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
          className="p-2 bg-[#FFFFFF] text-[#555555] hover:text-[#E53E3E] hover:border-[#E53E3E] border border-[#E2E8F0] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center"
          title={deleteTitle || deleteLabel}
          aria-label={deleteTitle || deleteLabel}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
