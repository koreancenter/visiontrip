import React, { useState, useRef } from 'react';
import { X, Check, FolderOpen } from 'lucide-react';
import { BudgetItem } from '../../types';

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

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-[#FFFFFF] rounded-lg max-w-2xl w-full border-2 border-[#111111] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="bg-[#F8F9FA] border-b border-[#E2E8F0] px-6 py-5 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#111111] tracking-tight">엑셀 / CSV 데이터 일괄 가져오기</h3>
            <p className="text-[13px] text-[#555555] mt-1 font-medium">스프레드시트 원장 데이터를 대량 반영합니다</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md text-[#111111] hover:bg-[#E2E8F0] transition cursor-pointer flex items-center justify-center border border-[#CBD5E1] bg-[#FFFFFF]"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-[15px] flex-1 custom-scrollbar">
          <div className="p-5 bg-[#F8F9FA] rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111] text-[#333333] space-y-2 leading-relaxed text-[13px]">
            <p className="font-bold text-[14px] text-[#111111]">
              데이터 입력 가이드 (엑셀 복사/붙여넣기 또는 CSV 파일)
            </p>
            <p>
              열 순서:{' '}
              <code className="bg-[#FFFFFF] px-2 py-0.5 rounded-sm border border-[#CBD5E1] font-mono text-[#111111] font-semibold">
                일자, 적요(항목), 수입액, 지출액, 비고
              </code>
            </p>
            <p className="text-[13px] text-[#555555]">
              엑셀에서 해당 범위(5개 열)를 그대로 복사(Ctrl+C)하여 아래 텍스트 상자에 붙여넣기(Ctrl+V) 하셔도 자동 인식됩니다.
            </p>
          </div>

          <div>
            <label className="block font-bold text-[14px] text-[#111111] mb-2">
              붙여넣을 데이터 (Tab 또는 쉼표 구분)
            </label>
            <textarea
              rows={8}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="2026-06-15&#9;청년부 후원금&#9;500000&#9;0&#9;지정헌금&#10;2026-06-16&#9;현지 차량 렌트비&#9;0&#9;350000&#9;계약금"
              className="w-full p-4 font-mono text-[14px] bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder:text-[#718096] focus:outline-none focus:border-[#111111] leading-relaxed resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={importReplace}
                onChange={(e) => setImportReplace(e.target.checked)}
                className="rounded-sm border-[#CBD5E1] bg-[#FFFFFF] text-[#111111] focus:ring-0"
              />
              <span className="text-[15px] font-medium text-[#111111]">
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
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-9 h-9 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="CSV 파일 열기"
              aria-label="CSV 파일 열기"
            >
              <FolderOpen className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Footer with Icon-Only Actions per RULE[AGENTS_md] */}
        <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[13px] font-medium text-[#555555]">
            가져오기를 실행하면 즉시 장부에 반영됩니다.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] transition cursor-pointer flex items-center justify-center"
              title="취소"
              aria-label="취소"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleProcessImport}
              disabled={isProcessing}
              className="w-9 h-9 rounded-md text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
              title="데이터 가져와서 적용하기"
              aria-label="데이터 가져와서 적용하기"
            >
              <Check className={`w-4 h-4 stroke-[2.25] ${isProcessing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
