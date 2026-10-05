import React, { ReactNode } from 'react';
import { Eye, Edit3, Save, Trash2, Check, RefreshCw } from 'lucide-react';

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
      className={`inline-flex items-center gap-1 p-0.5 bg-slate-100/90 rounded-lg border border-slate-200/90 shadow-2xs shrink-0 select-none ${className}`}
    >
      {/* Save Feedback Notice */}
      {saveFeedback && (
        <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 px-2 py-0.5 animate-in fade-in">
          <Check className="w-3.5 h-3.5" />
          <span>{saveFeedback}</span>
        </span>
      )}

      {/* Extra actions if provided (rendered first or middle) */}
      {extraActions}

      {/* 1. View / Edit Mode Toggle Button */}
      {(onToggleMode || onCancel) && (
        <button
          type="button"
          id="btn-action-mode-toggle"
          onClick={onToggleMode || onCancel}
          title={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          aria-label={mode === 'edit' ? (cancelLabel || viewModeLabel) : (editLabel || editModeLabel)}
          className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
            mode === 'edit'
              ? 'text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200/80'
              : 'text-slate-700 bg-white border border-slate-200 shadow-2xs hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          {mode === 'edit' ? (
            <Eye className="w-4 h-4 text-slate-500" />
          ) : (
            <Edit3 className="w-4 h-4 text-slate-700" />
          )}
        </button>
      )}

      {/* 2. Save / Action Button */}
      {onSave && (
        <button
          type="button"
          id="btn-action-save"
          onClick={onSave}
          disabled={isSaving || saveDisabled}
          className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white shadow-2xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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

      {/* 3. Delete / Clear Button */}
      {onDelete && (
        <button
          type="button"
          id="btn-action-delete"
          onClick={onDelete}
          disabled={deleteDisabled}
          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title={deleteTitle || deleteLabel}
          aria-label={deleteTitle || deleteLabel}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
