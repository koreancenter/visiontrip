import { useState, ChangeEvent, RefObject } from 'react';
import { FileSpreadsheet, X, Upload } from 'lucide-react';
import { BudgetItem } from '../../types';

interface BudgetImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBatchImport: (items: Partial<BudgetItem>[], replaceAll: boolean) => Promise<void>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  initialText?: string;
}

export function BudgetImportModal({
  isOpen,
  onClose,
  onBatchImport,
  fileInputRef,
  initialText = '',
}: BudgetImportModalProps) {
  const [importText, setImportText] = useState(initialText);
  const [importReplace, setImportReplace] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleProcessImport = async () => {
    if (!importText.trim()) {
      alert('가져올 텍스트 데이터를 입력해 주세요.');
      return;
    }

    const lines = importText.trim().split(/\r?\n/);
    const parsedItems: Partial<BudgetItem>[] = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      if (line.includes('날짜') && line.includes('내역')) continue;

      let cols: string[];
      if (line.includes('\t')) {
        cols = line.split('\t');
      } else {
        cols = line.split(',');
      }

      cols = cols.map((c) => c.replace(/^["']|["']$/g, '').trim());

      let dateIdx = 0;
      if (cols[0] && /^\d+$/.test(cols[0]) && cols[1] && /^\d{4}-\d{2}-\d{2}$/.test(cols[1])) {
        dateIdx = 1;
      }

      const date = cols[dateIdx] || new Date().toISOString().slice(0, 10);
      const description = cols[dateIdx + 1] || '내역 없음';
      const incomeStr = cols[dateIdx + 2] || '0';
      const expenseStr = cols[dateIdx + 3] || '0';
      const remarks = cols[dateIdx + 5] || cols[dateIdx + 4] || '';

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
      alert('가져올 유효한 데이터 행을 찾을 수 없습니다. 서식을 확인해 주세요.');
      return;
    }

    try {
      setIsProcessing(true);
      await onBatchImport(parsedItems, importReplace);
      onClose();
      setImportText('');
      alert(`${parsedItems.length}건의 예산 데이터가 성공적으로 반영되었습니다.`);
    } catch (err) {
      console.error('Import failed:', err);
      alert('데이터 가져오기 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-300 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold">엑셀 / CSV 데이터 일괄 가져오기</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white transition cursor-pointer"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-900 space-y-1">
            <p className="font-semibold">엑셀(Excel) 데이터를 그대로 복사(Ctrl+C)하여 아래에 붙여넣기(Ctrl+V)하세요.</p>
            <p className="text-emerald-700">
              권장 열 순서: <code>날짜 | 내역 | 수입 | 지출 | 비고</code> (탭 구분 또는 쉼표 구분)
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              데이터 붙여넣기 (텍스트 / TSV / CSV)
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={8}
              placeholder={`2026-09-01\t후원금 수납\t5000000\t0\t지정기탁금\n2026-09-02\t홍보 리플렛 인쇄\t0\t450000\t1000부 인쇄 완료\n2026-09-03\t숙소 예약금 결제\t0\t1200000\t게스트하우스 선입금`}
              className="w-full font-mono text-xs p-3 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            ></textarea>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={importReplace}
                onChange={(e) => setImportReplace(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>기존 예산 데이터를 모두 지우고 새로 덮어쓰기 (전체 교체)</span>
            </label>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium underline flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>CSV 파일 열기</span>
            </button>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleProcessImport}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? '처리 중...' : '데이터 가져와서 적용하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
