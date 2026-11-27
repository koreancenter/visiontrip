import React, { useState, useRef } from 'react';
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
}: BudgetImportModalProps) {
  const [importText, setImportText] = useState('');
  const [importReplace, setImportReplace] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        <div className="p-4 bg-[#F8FAFC] dark:bg-[#302422] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 ring-1 ring-inset ring-[#1B4332]/15 dark:ring-[#E2C38B]/20 text-[#475569] dark:text-[#C7C1B5] space-y-1.5 leading-relaxed text-xs">
          <p className="font-bold text-sm text-[#0F172A] dark:text-[#F7F4ED]">
            데이터 입력 가이드 (엑셀 복사/붙여넣기 또는 CSV 파일)
          </p>
          <p>
            열 순서:{' '}
            <code className="bg-white dark:bg-[#211715] px-2 py-0.5 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 font-mono text-[#1B4332] dark:text-[#E2C38B] font-semibold">
              일자, 적요(항목), 수입액, 지출액, 비고
            </code>
          </p>
          <p className="text-[#64748B] dark:text-[#948E82]">
            엑셀에서 해당 범위(5개 열)를 그대로 복사(Ctrl+C)하여 아래 텍스트 상자에 붙여넣기(Ctrl+V) 하셔도 자동 인식됩니다.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
            붙여넣을 데이터 (Tab 또는 쉼표 구분)
          </label>
          <textarea
            rows={7}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="2026-06-15&#9;청년부 후원금&#9;500000&#9;0&#9;지정헌금&#10;2026-06-16&#9;현지 차량 렌트비&#9;0&#9;350000&#9;계약금"
            className="w-full p-3.5 font-mono text-sm bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] leading-relaxed resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={importReplace}
              onChange={(e) => setImportReplace(e.target.checked)}
              className="w-4 h-4 accent-[#1B4332] dark:accent-[#E2C38B] rounded border-[#CBD5E1] dark:border-[#F7F4ED]/25"
            />
            <span className="text-sm font-medium text-[#334155] dark:text-[#C7C1B5]">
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
