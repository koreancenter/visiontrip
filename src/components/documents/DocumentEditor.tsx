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
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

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
  const { mask } = useSecurityCamouflage();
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
    <div className="flex-1 min-w-0 bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden">
      {/* Word Processor Action Bar */}
      <div className="p-4 sm:px-6 border-b border-line bg-elevated flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="text-[12px] font-extrabold px-2.5 py-0.5 rounded-[4px] bg-accent-soft text-accent border border-accent-soft-border shrink-0">
              {isNewMode ? '새 공문 작성' : '공문 수정'}
            </span>
            <input
              type="text"
              value={docForm.title || ''}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              placeholder="공문 제목 입력 *"
              className="flex-1 min-w-0 px-3 py-2 text-[15px] font-bold text-ink placeholder-ink-muted dark:placeholder-ink-muted bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] transition"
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
              className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-white hover:bg-[#F1F5F9] border border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer flex items-center justify-center"
              title="수정 취소"
              aria-label="수정 취소"
            >
              <X className="w-4 h-4" />
            </button>
          }
        />
      </div>

      {/* Word Processor Canvas Area */}
      <div className="p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#F1F5F9] dark:bg-canvas flex-1">
        {/* Save feedback banner */}
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-highlight-soft border border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[4px] flex items-center gap-2">
            <Check className="w-4 h-4 text-highlight shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Printable Letterhead Paper Sheet */}
        <div className="bg-white dark:bg-sub rounded-[6px] border border-line-strong border-t-4 border-t-accent shadow-sm dark:shadow-none p-6 sm:p-10 relative">
          {/* Quick Template Presets for New Document */}
          {isNewMode && (
            <div className="mb-6 p-5 bg-elevated border border-line border-t-2 border-t-accent rounded-[6px]">
              <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink mb-3">
                <Layers className="w-4 h-4 text-accent" />
                <span>실무 표준 템플릿 불러오기 (원클릭 자동 완성)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {DOCUMENT_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyTemplate(idx)}
                    className="px-3 py-2 bg-white hover:bg-[#F1F5F9] text-ink border-line-strong hover:border-accent dark:bg-surface dark:hover:bg-surface-hover-strong dark:text-ink text-[13px] font-bold rounded-[4px] border dark:border-line-strong dark:hover:border-accent transition cursor-pointer"
                  >
                    {mask(tmpl.name)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-accent pb-5 mb-6 text-center space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-ink-muted text-[13px] tracking-wider uppercase font-bold">
              <Building2 className="w-4 h-4 text-accent" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <div>
              <input
                type="text"
                value={docForm.senderName || ''}
                onChange={(e) => setDocForm({ ...docForm, senderName: e.target.value })}
                placeholder="발신 명의"
                className="w-full text-center text-[20px] sm:text-[24px] font-extrabold text-ink placeholder-ink-muted dark:placeholder-ink-muted tracking-tight font-serif bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] px-3 py-2"
              />
            </div>
            <div className="max-w-md mx-auto">
              <input
                type="text"
                value={docForm.senderContact || ''}
                onChange={(e) => setDocForm({ ...docForm, senderContact: e.target.value })}
                placeholder="발신 담당자 연락처 / 부서"
                className="w-full text-center text-[13px] text-ink-secondary placeholder-ink-muted dark:placeholder-ink-muted bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] px-3 py-1.5 font-mono"
              />
            </div>
          </div>

          {/* Metadata Table in Word Processor */}
          <div className="border-t-2 border-b-2 border-[#0F172A]/20 dark:border-line-strong py-5 px-5 bg-elevated text-[15px] space-y-4 mb-6 rounded-[4px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">문서번호</label>
                <input
                  type="text"
                  value={docForm.docNumber || ''}
                  onChange={(e) => setDocForm({ ...docForm, docNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] font-mono font-bold text-ink text-[15px]"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">시행일자</label>
                <input
                  type="date"
                  value={docForm.dispatchDate || ''}
                  onChange={(e) => setDocForm({ ...docForm, dispatchDate: e.target.value })}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] font-mono tabular-nums text-ink text-[15px]"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">공문 분류</label>
                <select
                  value={docForm.category || '파견확인서'}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value as any })}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-ink text-[15px] font-medium cursor-pointer"
                >
                  <option value="파견확인서" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('파견확인서')}</option>
                  <option value="선교협조공문" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('선교협조공문')}</option>
                  <option value="부모동의서" className="bg-white text-ink dark:bg-surface dark:text-ink">부모동의서</option>
                  <option value="여행자보험" className="bg-white text-ink dark:bg-surface dark:text-ink">여행자보험</option>
                  <option value="비자/입국서류" className="bg-white text-ink dark:bg-surface dark:text-ink">비자/입국서류</option>
                  <option value="기타" className="bg-white text-ink dark:bg-surface dark:text-ink">기타</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">진행 상태</label>
                <select
                  value={docForm.status || '초안'}
                  onChange={(e) => setDocForm({ ...docForm, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-ink text-[15px] font-bold cursor-pointer"
                >
                  <option value="초안" className="bg-white text-ink dark:bg-surface dark:text-ink">초안</option>
                  <option value="결재완료" className="bg-white text-ink dark:bg-surface dark:text-ink">결재완료</option>
                  <option value="발송완료" className="bg-white text-ink dark:bg-surface dark:text-ink">발송완료</option>
                  <option value="회신완료" className="bg-white text-ink dark:bg-surface dark:text-ink">회신완료</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3 border-t border-line">
              <div className="sm:col-span-1">
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">
                  수신처 / 수신인 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                </label>
                <input
                  type="text"
                  value={docForm.recipientName || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientName: e.target.value })}
                  placeholder="수신처 명칭 입력 *"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-[15px] font-bold text-ink placeholder-ink-muted dark:placeholder-ink-muted"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">수신 이메일</label>
                <input
                  type="email"
                  value={docForm.recipientEmail || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientEmail: e.target.value })}
                  placeholder="head-oia@ugm.ac.id"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-[15px] font-mono text-ink placeholder-ink-muted dark:placeholder-ink-muted"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">수신처 연락처 (WhatsApp)</label>
                <input
                  type="text"
                  value={docForm.recipientPhone || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientPhone: e.target.value })}
                  placeholder="+62-811-987-6543"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-[15px] font-mono tabular-nums text-ink placeholder-ink-muted dark:placeholder-ink-muted"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-line">
              <label className="font-bold text-ink-secondary text-[13px] block mb-1.5">
                제 목 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
              </label>
              <input
                type="text"
                value={docForm.title || ''}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                placeholder="공문 제목 입력 *"
                className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-[16px] font-extrabold text-ink placeholder-ink-muted dark:placeholder-ink-muted"
              />
            </div>
          </div>

          {/* Document Body Editor */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between mb-1">
              <label className="font-extrabold text-ink text-[15px]">공문 본문 내용 *</label>
              <span className="text-[13px] text-ink-muted select-none flex items-center gap-1.5 font-medium">
                <span className="text-accent bg-[#F8FAFC] border-line-strong dark:text-accent dark:bg-elevated border dark:border-line-strong px-2 py-0.5 rounded-[4px] font-mono text-[13px] font-bold">/</span>
                <span>단축키로 멘션</span>
              </span>
            </div>
            <div className="border border-line-strong rounded-[6px] overflow-hidden">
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
          </div>

          {/* Attachments Section */}
          <div className="mt-8 pt-5 border-t border-line text-[15px]">
            <div className="font-extrabold text-ink mb-3 flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-accent" />
              <span>[붙임 서류]</span>
            </div>

            <div className="flex gap-2 mb-4 max-w-lg">
              <input
                type="text"
                value={newAttachmentInput}
                onChange={(e) => setNewAttachmentInput(e.target.value)}
                placeholder="새 첨부 서류 명칭 입력..."
                className="flex-1 px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] text-[15px] text-ink placeholder-ink-muted dark:placeholder-ink-muted"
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
                className="w-10 h-10 text-accent-ink bg-accent hover:bg-accent-hover border-accent rounded-[4px] border dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
                title="첨부파일 추가"
                aria-label="첨부파일 추가"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>

            <div className="space-y-2">
              {(docForm.attachments || []).map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between min-h-[52px] py-2.5 px-4 bg-elevated rounded-[4px] border border-line max-w-lg"
                >
                  <span className="text-ink font-medium text-[15px]">{att}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(idx)}
                    className="text-ink-muted hover:text-[#B91C1C] dark:text-ink-muted dark:hover:text-[#FCA5A5] p-1.5 rounded-[4px] transition cursor-pointer flex items-center justify-center"
                    title="첨부파일 삭제"
                    aria-label="첨부파일 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#0F172A]/20 dark:border-line-strong flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-ink-muted">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-[20px] font-extrabold text-ink mt-1.5">{docForm.senderName}</div>
            </div>

            <div className="relative w-24 h-24 rounded-full border-2 border-[#B91C1C]/70 text-[#B91C1C] bg-[#FEF2F2]/70 dark:border-[#FCA5A5]/70 dark:text-[#FCA5A5] dark:bg-status-coral-soft flex flex-col items-center justify-center p-1.5 font-serif text-[13px] font-bold text-center leading-tight select-none rotate-[-6deg] shrink-0">
              <div className="text-[13px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#B91C1C]/70 dark:border-[#FCA5A5]/70 my-0.5 py-0.5 w-full text-center font-extrabold text-[13px]">
                공 식
              </div>
              <div className="text-[13px] tracking-wider">직 인</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
