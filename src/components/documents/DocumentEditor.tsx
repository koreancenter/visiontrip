import React, { useState } from 'react';
import {
  ArrowLeft,
  X,
  Check,
  Layers,
  Building2,
  Paperclip,
  Plus,
  Trash2,
} from 'lucide-react';
import { OfficialDocument, Attendee, Accommodation, Venue, Vendor, Task } from '../../types';
import { UniversalRichEditor } from '../UniversalRichEditor';
import { UniversalActionGroup } from '../UniversalActionGroup';
import { DOCUMENT_TEMPLATES } from './documentTemplates';

interface DocumentEditorProps {
  isNewMode: boolean;
  docForm: Partial<OfficialDocument>;
  setDocForm: React.Dispatch<React.SetStateAction<Partial<OfficialDocument>>>;
  onSaveDoc: () => void;
  onCancelEdit: () => void;
  onDeleteDoc?: (id: string) => void;
  editingDocId?: string;
  isSaving: boolean;
  saveNotice: string | null;
  onBackToList: () => void;
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  isNewMode,
  docForm,
  setDocForm,
  onSaveDoc,
  onCancelEdit,
  onDeleteDoc,
  editingDocId,
  isSaving,
  saveNotice,
  onBackToList,
  attendees = [],
  accommodations = [],
  venues = [],
  vendors = [],
  tasks = [],
}) => {
  const [newAttachmentInput, setNewAttachmentInput] = useState('');

  const handleApplyTemplate = (idx: number) => {
    const tmpl = DOCUMENT_TEMPLATES[idx];
    if (!tmpl) return;
    const today = new Date().toISOString().slice(0, 10);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const prefix =
      tmpl.category === '파견확인서'
        ? 'VT-DOC'
        : tmpl.category === '선교협조공문'
        ? 'VT-COOP'
        : tmpl.category === '부모동의서'
        ? 'VT-AGREE'
        : 'VT-SAFE';

    setDocForm((prev) => ({
      ...prev,
      docNumber: `${prefix}-${today.slice(0, 4)}-${randNum}`,
      title: tmpl.title,
      category: tmpl.category,
      targetType: tmpl.targetType,
      recipientName: tmpl.recipientName,
      recipientEmail: tmpl.recipientEmail,
      senderName: tmpl.senderName,
      senderContact: tmpl.senderContact,
      dispatchDate: today,
      content: tmpl.content,
      attachments: [...tmpl.attachments],
    }));
  };

  const handleAddAttachment = () => {
    if (!newAttachmentInput.trim()) return;
    const current = docForm.attachments || [];
    setDocForm({
      ...docForm,
      attachments: [...current, newAttachmentInput.trim()],
    });
    setNewAttachmentInput('');
  };

  const handleRemoveAttachment = (idx: number) => {
    const current = docForm.attachments || [];
    setDocForm({
      ...docForm,
      attachments: current.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="flex-1 min-w-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden">
      {/* Word Processor Action Bar */}
      <div className="p-3 border-b border-[#23262F] bg-[#111215] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#1C1E24] text-[#9BA1AE] border border-[#23262F] shrink-0">
              {isNewMode ? '새 공문 작성' : '공문 수정'}
            </span>
            <input
              type="text"
              value={docForm.title || ''}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              placeholder="공문 제목 입력 *"
              className="flex-1 min-w-0 px-2.5 py-1 text-xs sm:text-sm font-bold text-[#ECEEF2] bg-[#1C1E24] border border-[#23262F] focus:border-[#ECEEF2] focus:ring-1 focus:ring-[#ECEEF2] rounded-md transition"
            />
          </div>
        </div>

        <UniversalActionGroup
          mode="edit"
          onSave={onSaveDoc}
          saveLabel="저장"
          isSaving={isSaving}
          onToggleMode={onCancelEdit}
          viewModeLabel="수정 취소"
          onDelete={!isNewMode && editingDocId && onDeleteDoc ? () => onDeleteDoc(editingDocId) : undefined}
          deleteLabel="삭제"
          deleteTitle="공문 삭제"
          extraActions={
            <button
              type="button"
              onClick={onCancelEdit}
              className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-[#23262F]"
              title="수정 취소"
              aria-label="수정 취소"
            >
              <X className="w-4 h-4" />
            </button>
          }
        />
      </div>

      {/* Word Processor Canvas Area */}
      <div className="p-4 sm:p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#111215] flex-1">
        {/* Save feedback banner */}
        {saveNotice && (
          <div className="mb-4 px-3.5 py-2 bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-[#ECEEF2] shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Printable Letterhead Paper Sheet */}
        <div className="bg-[#16181D] rounded-xl border border-[#23262F] p-6 sm:p-10 relative">
          {/* Quick Template Presets for New Document */}
          {isNewMode && (
            <div className="mb-6 p-3 bg-[#1C1E24] border border-[#23262F] rounded-lg">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#ECEEF2] mb-2">
                <Layers className="w-3.5 h-3.5 text-[#9BA1AE]" />
                <span>실무 표준 템플릿 불러오기 (원클릭 자동 완성)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DOCUMENT_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyTemplate(idx)}
                    className="px-2.5 py-1 bg-[#111215] hover:bg-[#23262F] text-[#ECEEF2] text-[11px] font-medium rounded-md border border-[#23262F] transition cursor-pointer"
                  >
                    {tmpl.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-[#23262F] pb-4 mb-6 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-1.5 text-[#616773] text-[11px] tracking-wider uppercase font-semibold">
              <Building2 className="w-3.5 h-3.5 text-[#9BA1AE]" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <div>
              <input
                type="text"
                value={docForm.senderName || ''}
                onChange={(e) => setDocForm({ ...docForm, senderName: e.target.value })}
                placeholder="발신 명의"
                className="w-full text-center text-xl sm:text-2xl font-extrabold text-[#ECEEF2] tracking-tight font-serif bg-[#1C1E24] border border-[#23262F] focus:border-[#ECEEF2] rounded px-3 py-1"
              />
            </div>
            <div className="max-w-md mx-auto">
              <input
                type="text"
                value={docForm.senderContact || ''}
                onChange={(e) => setDocForm({ ...docForm, senderContact: e.target.value })}
                placeholder="발신 담당자 연락처 / 부서"
                className="w-full text-center text-xs text-[#9BA1AE] bg-[#1C1E24] border border-[#23262F] focus:border-[#ECEEF2] rounded px-2 py-0.5 font-mono"
              />
            </div>
          </div>

          {/* Metadata Table in Word Processor */}
          <div className="border border-[#23262F] py-3 px-4 rounded-lg bg-[#111215] text-xs space-y-2 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">문서번호</label>
                <input
                  type="text"
                  value={docForm.docNumber || ''}
                  onChange={(e) => setDocForm({ ...docForm, docNumber: e.target.value })}
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded font-mono font-bold text-[#ECEEF2] text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">시행일자</label>
                <input
                  type="date"
                  value={docForm.dispatchDate || ''}
                  onChange={(e) => setDocForm({ ...docForm, dispatchDate: e.target.value })}
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">공문 분류</label>
                <select
                  value={docForm.category || '파견확인서'}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value as any })}
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs font-medium [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="파견확인서">파견확인서</option>
                  <option value="선교협조공문">선교협조공문</option>
                  <option value="부모동의서">부모동의서</option>
                  <option value="여행자보험">여행자보험</option>
                  <option value="비자/입국서류">비자/입국서류</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">진행 상태</label>
                <select
                  value={docForm.status || '초안'}
                  onChange={(e) => setDocForm({ ...docForm, status: e.target.value as any })}
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs font-semibold [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="초안">초안</option>
                  <option value="결재완료">결재완료</option>
                  <option value="발송완료">발송완료</option>
                  <option value="회신완료">회신완료</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-[#23262F]">
              <div className="sm:col-span-1">
                <label className="font-bold text-[#9BA1AE] block mb-0.5">수신처 / 수신인 *</label>
                <input
                  type="text"
                  value={docForm.recipientName || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientName: e.target.value })}
                  placeholder="수신처 명칭 입력 *"
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-xs font-bold text-[#ECEEF2]"
                />
              </div>
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">수신 이메일</label>
                <input
                  type="email"
                  value={docForm.recipientEmail || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientEmail: e.target.value })}
                  placeholder="head-oia@ugm.ac.id"
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-xs font-mono text-[#ECEEF2]"
                />
              </div>
              <div>
                <label className="font-bold text-[#9BA1AE] block mb-0.5">수신처 연락처 (WhatsApp)</label>
                <input
                  type="text"
                  value={docForm.recipientPhone || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientPhone: e.target.value })}
                  placeholder="+62-811-987-6543"
                  className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-xs font-mono text-[#ECEEF2]"
                />
              </div>
            </div>

            <div className="pt-1 border-t border-[#23262F]">
              <label className="font-bold text-[#9BA1AE] block mb-0.5">제 목 *</label>
              <input
                type="text"
                value={docForm.title || ''}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                placeholder="공문 제목 입력 *"
                className="w-full px-2 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded text-xs sm:text-sm font-extrabold text-[#ECEEF2]"
              />
            </div>
          </div>

          {/* Document Body Editor */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-[#ECEEF2] text-xs">공문 본문 내용 *</label>
              <span className="text-[11px] text-[#9BA1AE] select-none flex items-center gap-1.5">
                <span className="text-[#ECEEF2] bg-[#1C1E24] border border-[#23262F] px-1.5 py-0.5 rounded font-mono text-[10px]">/</span>
                <span>단축키로 멘션</span>
              </span>
            </div>
            <UniversalRichEditor
              content={docForm.content || ''}
              onChange={(markdown) => setDocForm((prev) => ({ ...prev, content: markdown }))}
              placeholder="공문 본문 내용을 입력하세요..."
              attendees={attendees}
              accommodations={accommodations}
              venues={venues}
              vendors={vendors}
              tasks={tasks}
              minHeight="360px"
            />
          </div>

          {/* Attachments Section */}
          <div className="mt-8 pt-4 border-t border-[#23262F] text-xs">
            <div className="font-bold text-[#ECEEF2] mb-2 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-[#9BA1AE]" />
              <span>[붙임 서류]</span>
            </div>

            <div className="flex gap-2 mb-2 max-w-lg">
              <input
                type="text"
                value={newAttachmentInput}
                onChange={(e) => setNewAttachmentInput(e.target.value)}
                placeholder="새 첨부 서류 명칭 입력..."
                className="flex-1 px-3 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] placeholder-[#616773]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddAttachment();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddAttachment}
                className="p-1.5 bg-[#1C1E24] hover:bg-[#23262F] text-[#ECEEF2] rounded-lg border border-[#23262F] transition cursor-pointer flex items-center justify-center shrink-0"
                title="첨부파일 추가"
                aria-label="첨부파일 추가"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              {(docForm.attachments || []).map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-1 px-2.5 bg-[#111215] rounded border border-[#23262F] max-w-lg"
                >
                  <span className="text-[#9BA1AE]">{att}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(idx)}
                    className="text-[#616773] hover:text-[#ECEEF2] p-1 rounded transition cursor-pointer flex items-center justify-center"
                    title="첨부파일 삭제"
                    aria-label="첨부파일 삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#23262F] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#616773]">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-lg font-bold text-[#ECEEF2] mt-1">{docForm.senderName}</div>
            </div>

            <div className="relative w-20 h-20 rounded-full border-2 border-[#ECEEF2] text-[#ECEEF2] flex flex-col items-center justify-center p-1 font-serif text-[11px] font-bold text-center leading-tight shadow-sm select-none rotate-[-6deg] bg-[#1C1E24]">
              <div className="text-[10px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#ECEEF2] my-0.5 py-0.5 w-full text-center font-extrabold text-xs">
                공 식
              </div>
              <div className="text-[10px] tracking-wider">직 인</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
