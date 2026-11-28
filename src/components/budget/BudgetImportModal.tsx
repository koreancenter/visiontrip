import React, { useState, useRef, useEffect } from 'react';
import { X, Check, FolderOpen, FileSpreadsheet } from 'lucide-react';
import { BudgetItem } from '../../types';
import { BaseModal, ModalIconActionButton } from '../BaseModal';

interface BudgetImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBatchImport: (items: any[], replaceExisting?: boolean) => Promise<void>;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  onFileUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  initialText?: string;
}

export function BudgetImportModal({
  isOpen,
  onClose,
  onBatchImport,
  initialText = '',
}: BudgetImportModalProps) {
  const [importText, setImportText] = useState(initialText);
  const [importReplace, setImportReplace] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setImportText(initialText || '');
    }
  }, [isOpen, initialText]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setImportText(content);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleProcessImport = async () => {
    if (!importText.trim()) {
      return;
    }

    const lines = importText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const parsedItems: Omit<BudgetItem, 'id'>[] = [];

    const startIndex = lines[0]?.includes('일자') || lines[0]?.includes('날짜') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      const cols = line.includes('\t') ? line.split('\t') : line.split(',');
      if (cols.length < 2) continue;

      const date = cols[0]?.trim() || new Date().toISOString().slice(0, 10);
      const description = cols[1]?.trim() || '내역 없음';
      const incomeStr = cols[2]?.trim() || '0';
      const expenseStr = cols[3]?.trim() || '0';
      const remarks = cols[4]?.trim() || '';

      const income = Number(incomeStr.replace(/[^0-9]/g, '')) || 0;
      const expense = Number(expenseStr.replace(/[^0-9]/g, '')) || 0;

      if (description && (income > 0 || expense > 0 || description !== '내역 없음')) {
        parsedItems.push({
          date: date.match(/^\d{4}-\d{2}-\d{2}$/) ? date : new Date().toISOString().slice(0, 10),
          description,
          income,
          expense,
          remarks,
          category: income > 0 ? '수입' : '지출',
        });
      }
    }

    if (parsedItems.length === 0) {
      return;
    }

    try {
      setIsProcessing(true);
      await onBatchImport(parsedItems, importReplace);
      onClose();
      setImportText('');
    } catch (err) {
      console.error('Import failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      fixedBodyHeight="h-[min(450px,62dvh)]"
      preventClose={isProcessing}
      icon={<FileSpreadsheet className="w-4 h-4" />}
      title="엑셀 / CSV 데이터 일괄 가져오기"
      subtitle="스프레드시트 원장 데이터를 대량 반영합니다"
      footerHint="가져오기를 실행하면 즉시 장부에 반영됩니다."
      footerActions={
        <>
          <ModalIconActionButton
            variant="secondary"
            onClick={onClose}
            disabled={isProcessing}
            icon={<X className="w-4 h-4" />}
            label="취소"
          />
          <ModalIconActionButton
            variant="primary"
            onClick={handleProcessImport}
            disabled={isProcessing}
            icon={<Check className={`w-4 h-4 stroke-[2.25] ${isProcessing ? 'animate-spin' : ''}`} />}
            label="데이터 가져와서 적용하기"
          />
        </>
      }
    >
      <div className="space-y-4">
        <div className="p-4 bg-elevated rounded-[6px] border border-line ring-1 ring-inset ring-accent/25 dark:ring-accent/30 text-ink-secondary space-y-1.5 leading-relaxed text-xs">
          <p className="font-bold text-sm text-ink">
            데이터 입력 가이드 (엑셀 복사/붙여넣기 또는 CSV 파일)
          </p>
          <p>
            열 순서:{' '}
            <code className="bg-white dark:bg-sub px-2 py-0.5 rounded-[4px] border border-line-strong font-mono text-accent font-semibold">
              일자, 적요(항목), 수입액, 지출액, 비고
            </code>
          </p>
          <p className="text-ink-muted">
            엑셀에서 해당 범위(5개 열)를 그대로 복사(Ctrl+C)하여 아래 텍스트 상자에 붙여넣기(Ctrl+V) 하셔도 자동 인식됩니다.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            붙여넣을 데이터 (Tab 또는 쉼표 구분)
          </label>
          <textarea
            rows={7}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="2026-06-15&#9;청년부 후원금&#9;500000&#9;0&#9;지정헌금&#10;2026-06-16&#9;현지 차량 렌트비&#9;0&#9;350000&#9;계약금"
            className="w-full p-3.5 font-mono text-sm bg-surface dark:bg-elevated border border-line-strong rounded-[6px] text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent leading-relaxed resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={importReplace}
              onChange={(e) => setImportReplace(e.target.checked)}
              className="w-4 h-4 accent-accent rounded border-line-strong"
            />
            <span className="text-sm font-medium text-ink-secondary">
              기존 장부 데이터를 모두 지우고 새로 덮어쓰기 (초기화)
            </span>
          </label>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,.txt"
            className="hidden"
          />
          <ModalIconActionButton
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            icon={<FolderOpen className="w-4 h-4" />}
            label="CSV 파일 열기"
          />
        </div>
      </div>
    </BaseModal>
  );
}
