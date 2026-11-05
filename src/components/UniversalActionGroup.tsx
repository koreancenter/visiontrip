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
      className={`inline-flex items-center gap-1 p-0.5 bg-[#16181D] rounded-lg border border-[#23262F] shrink-0 select-none ${className}`}
    >
      {/* Save Feedback Notice (Pure Typography) */}
      {saveFeedback && (
        <span className="text-xs text-[#ECEEF2] font-medium px-2 py-0.5 animate-in fade-in">
          {saveFeedback}
        </span>
      )}

      {/* Extra actions if provided (rendered first or middle) */}
      {extraActions}

      {/* 1. View / Edit Mode Toggle Button (Icon-Only per RULE[AGENTS_md]) */}
      {(onToggleMode || onCancel) && (
        <button
          type="button"
          id="btn-action-mode-toggle"
          onClick={onToggleMode || onCancel}
          title={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          aria-label={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
            mode === 'edit'
              ? 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-transparent hover:border-[#23262F]'
              : 'text-[#ECEEF2] bg-[#23262F] border border-[#2D313D] hover:bg-[#2B2F3A]'
          }`}
        >
          {mode === 'edit' ? (
            <Eye className="w-4 h-4 text-[#9BA1AE]" />
          ) : (
            <Edit3 className="w-4 h-4 text-[#ECEEF2]" />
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
          className="p-1.5 rounded-md bg-[#252831] hover:bg-[#303441] text-[#ECEEF2] border border-[#3A404F] transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
          title={saveLabel}
          aria-label={saveLabel}
        >
          {isSaving ? (
            <RefreshCw className="w-4 h-4 animate-spin text-[#ECEEF2]" />
          ) : (
            <Save className="w-4 h-4 text-[#ECEEF2]" />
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
          className="p-1.5 rounded-md text-[#616773] hover:text-[#EF4444] hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
          title={deleteTitle || deleteLabel}
          aria-label={deleteTitle || deleteLabel}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
