import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  X,
  Check,
  Layers,
  Building2,
  Paperclip,
  Plus,
  Trash2,
  FileSearch,
  Stamp,
  Type,
  AlignVerticalSpaceAround,
} from 'lucide-react';
import {
  OfficialDocument,
  Attendee,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  Task,
  ScheduleEvent,
} from '../../types';
import { UniversalRichEditor, EditorSnippetOption } from '../UniversalRichEditor';
import { UniversalActionGroup } from '../UniversalActionGroup';
import { DOCUMENT_TEMPLATES } from './documentTemplates';
import { DocumentA4PreviewModal } from './DocumentA4PreviewModal';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import {
  buildAttendeesTableHtml,
  buildAccommodationsTableHtml,
  buildScheduleTableHtml,
  buildOfficialOutlineTableHtml,
  buildApprovalBoxHtml,
  buildSignatureBlockHtml,
} from '../../utils/documentText';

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
  events?: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  vehicles?: Vehicle[];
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
  events = [],
  attendees = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
  tasks = [],
}) => {
  const { mask } = useSecurityCamouflage();
  const [newAttachmentInput, setNewAttachmentInput] = useState('');
  const [isA4PreviewOpen, setIsA4PreviewOpen] = useState(false);

  const documentSnippets = useMemo<EditorSnippetOption[]>(
    () => [
      {
        id: 'outline',
        label: '공문 개요표 (일시/장소/내용)',
        html: buildOfficialOutlineTableHtml(),
      },
      {
        id: 'attendees',
        label: `팀원 명단표 자동 삽입 (${attendees.length}명)`,
        html: buildAttendeesTableHtml(attendees),
      },
      {
        id: 'accommodations',
        label: `숙소 배정표 자동 삽입 (${accommodations.length}건)`,
        html: buildAccommodationsTableHtml(accommodations),
      },
      {
        id: 'schedule',
        label: `주요 일정표 자동 삽입 (${events.length}건)`,
        html: buildScheduleTableHtml(events),
      },
      {
        id: 'approval',
        label: '결재란 삽입 (담당~최종결재)',
        html: buildApprovalBoxHtml(),
      },
      {
        id: 'signature',
        label: '서명란 블록 삽입',
        html: buildSignatureBlockHtml(docForm.senderName, docForm.dispatchDate),
      },
    ],
    [attendees, accommodations, events, docForm.senderName, docForm.dispatchDate]
  );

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

  const showSeal = docForm.showSeal !== false;
  const sealText = docForm.sealText ?? '공 식';
  const docFontFamily = docForm.docFontFamily || 'sans';
  const docFontSize = docForm.docFontSize || 'md';
  const docLineHeight = docForm.docLineHeight || 'normal';
  const docMarginPreset = docForm.docMarginPreset || 'normal';

  const bodyFontClass = docFontFamily === 'serif' ? 'font-serif' : 'font-sans';
  const bodySizeClass =
    docFontSize === 'sm' ? '!text-[13px]' : docFontSize === 'lg' ? '!text-[16px]' : '!text-[14.5px]';
  const bodyLineClass =
    docLineHeight === 'compact'
      ? '!leading-[1.45]'
      : docLineHeight === 'relaxed'
      ? '!leading-[1.9]'
      : '!leading-[1.65]';

  return (
    <div className="flex-1 min-w-0 bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden">
      {/* Word Processor Action Bar */}
      <div className="p-4 sm:px-6 border-b border-line bg-elevated flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-[4px] text-ink bg-surface hover:bg-surface-hover-strong border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer shrink-0"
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
              className="flex-1 min-w-0 px-3 py-2 text-[15px] font-bold text-ink placeholder-ink-muted bg-surface dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] transition"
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
            <>
              <button
                type="button"
                onClick={() => setIsA4PreviewOpen(true)}
                className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-accent bg-surface hover:bg-surface-hover-strong border border-line-strong dark:text-ink-secondary dark:hover:text-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer flex items-center justify-center"
                title="A4 용지 미리보기"
                aria-label="A4 용지 미리보기"
              >
                <FileSearch className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer flex items-center justify-center"
                title="수정 취소"
                aria-label="수정 취소"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          }
        />
      </div>

      {/* Compact Document Typography & Layout Settings Strip */}
      <div className="px-4 sm:px-6 py-2 bg-surface border-b border-line flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1" title="본문 글꼴">
            <Type className="w-3.5 h-3.5 text-ink-muted" />
            <select
              value={docFontFamily}
              onChange={(e) =>
                setDocForm({ ...docForm, docFontFamily: e.target.value as 'sans' | 'serif' })
              }
              aria-label="본문 글꼴"
              className="h-7 px-2 text-[12px] rounded-[4px] border border-line-strong bg-elevated text-ink cursor-pointer"
            >
              <option value="sans">고딕체 (Sans)</option>
              <option value="serif">명조체 (Serif)</option>
            </select>
          </div>

          <select
            value={docFontSize}
            onChange={(e) =>
              setDocForm({ ...docForm, docFontSize: e.target.value as 'sm' | 'md' | 'lg' })
            }
            aria-label="본문 글자 크기"
            title="본문 글자 크기"
            className="h-7 px-2 text-[12px] font-mono rounded-[4px] border border-line-strong bg-elevated text-ink cursor-pointer"
          >
            <option value="sm">9.5pt</option>
            <option value="md">10.5pt</option>
            <option value="lg">11.5pt</option>
          </select>

          <div className="flex items-center gap-1" title="줄 간격">
            <AlignVerticalSpaceAround className="w-3.5 h-3.5 text-ink-muted" />
            <select
              value={docLineHeight}
              onChange={(e) =>
                setDocForm({
                  ...docForm,
                  docLineHeight: e.target.value as 'compact' | 'normal' | 'relaxed',
                })
              }
              aria-label="줄 간격"
              className="h-7 px-2 text-[12px] font-mono rounded-[4px] border border-line-strong bg-elevated text-ink cursor-pointer"
            >
              <option value="compact">1.45</option>
              <option value="normal">1.65</option>
              <option value="relaxed">1.90</option>
            </select>
          </div>

          <select
            value={docMarginPreset}
            onChange={(e) =>
              setDocForm({
                ...docForm,
                docMarginPreset: e.target.value as 'narrow' | 'normal' | 'wide',
              })
            }
            aria-label="A4 여백"
            title="A4 인쇄 여백"
            className="h-7 px-2 text-[12px] font-mono rounded-[4px] border border-line-strong bg-elevated text-ink cursor-pointer"
          >
            <option value="narrow">여백 14mm</option>
            <option value="normal">여백 20mm</option>
            <option value="wide">여백 25mm</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDocForm({ ...docForm, showSeal: !showSeal })}
            className={`h-7 px-2 rounded-[4px] border transition cursor-pointer flex items-center gap-1 font-semibold ${
              showSeal
                ? 'bg-status-coral-soft text-status-coral border-status-coral-border'
                : 'bg-elevated text-ink-muted border-line-strong'
            }`}
            title={showSeal ? '직인 표시 켜짐' : '직인 표시 꺼짐'}
            aria-label="직인 표시 전환"
          >
            <Stamp className="w-3.5 h-3.5" />
          </button>
          {showSeal && (
            <input
              type="text"
              value={sealText}
              onChange={(e) => setDocForm({ ...docForm, sealText: e.target.value.slice(0, 6) })}
              placeholder="공 식"
              aria-label="직인 중앙 문구"
              title="직인 중앙 문구"
              className="w-16 h-7 px-1.5 text-center text-[12px] font-serif font-bold rounded-[4px] border border-line-strong bg-elevated text-ink"
            />
          )}
        </div>
      </div>

      {/* Word Processor Canvas Area */}
      <div className="p-4 sm:p-6 max-h-[calc(100vh-260px)] overflow-y-auto custom-scrollbar bg-sub dark:bg-canvas flex-1">
        {/* Save feedback banner */}
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-highlight-soft border border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[4px] flex items-center gap-2">
            <Check className="w-4 h-4 text-highlight shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Printable Letterhead Paper Sheet */}
        <div className="bg-surface dark:bg-sub rounded-[6px] border border-line-strong border-t-4 border-t-accent shadow-sm dark:shadow-none p-5 sm:p-9 relative">
          {/* Quick Template Presets for New Document */}
          {isNewMode && (
            <div className="mb-6 p-4 bg-elevated border border-line border-t-2 border-t-accent rounded-[6px]">
              <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink mb-2.5">
                <Layers className="w-4 h-4 text-accent" />
                <span>실무 표준 템플릿 불러오기</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {DOCUMENT_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyTemplate(idx)}
                    className="px-2.5 py-1.5 bg-surface hover:bg-surface-hover-strong text-ink border-line-strong hover:border-accent dark:bg-surface dark:hover:bg-surface-hover-strong dark:text-ink text-[12px] font-bold rounded-[4px] border dark:border-line-strong dark:hover:border-accent transition cursor-pointer"
                  >
                    {mask(tmpl.name)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-accent pb-4 mb-5 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-ink-muted text-[12px] tracking-wider uppercase font-bold">
              <Building2 className="w-3.5 h-3.5 text-accent" />
              <span>Republic of Korea &amp; Global Delegation Operation Headquarters</span>
            </div>
            <input
              type="text"
              value={docForm.senderName || ''}
              onChange={(e) => setDocForm({ ...docForm, senderName: e.target.value })}
              placeholder="발신 명의"
              className="w-full text-center text-[20px] sm:text-[23px] font-extrabold text-ink placeholder-ink-muted tracking-tight font-serif bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] px-3 py-1.5"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
              <input
                type="text"
                value={docForm.senderAddress ?? '우편: 04000 대한민국 서울특별시'}
                onChange={(e) => setDocForm({ ...docForm, senderAddress: e.target.value })}
                placeholder="발신 주소"
                className="w-full text-center text-[12px] text-ink-secondary placeholder-ink-muted bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] px-2.5 py-1.5 font-mono"
              />
              <input
                type="text"
                value={docForm.senderContact || ''}
                onChange={(e) => setDocForm({ ...docForm, senderContact: e.target.value })}
                placeholder="발신 담당자 연락처 / 부서"
                className="w-full text-center text-[12px] text-ink-secondary placeholder-ink-muted bg-elevated border border-line-strong focus:border-accent focus:outline-none rounded-[4px] px-2.5 py-1.5 font-mono"
              />
            </div>
          </div>

          {/* Metadata Table */}
          <div className="border-t-2 border-b-2 border-[#0F172A]/20 dark:border-line-strong py-4 px-4 bg-elevated text-[14px] space-y-3 mb-5 rounded-[4px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">문서번호</label>
                <input
                  type="text"
                  value={docForm.docNumber || ''}
                  onChange={(e) => setDocForm({ ...docForm, docNumber: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] font-mono font-bold text-ink text-[13px]"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">시행일자</label>
                <input
                  type="date"
                  value={docForm.dispatchDate || ''}
                  onChange={(e) => setDocForm({ ...docForm, dispatchDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] font-mono tabular-nums text-ink text-[13px]"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">공문 분류</label>
                <select
                  value={docForm.category || '파견확인서'}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-ink text-[13px] font-medium cursor-pointer"
                >
                  <option value="파견확인서">{mask('파견확인서')}</option>
                  <option value="선교협조공문">{mask('선교협조공문')}</option>
                  <option value="부모동의서">부모동의서</option>
                  <option value="여행자보험">여행자보험</option>
                  <option value="비자/입국서류">비자/입국서류</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">진행 상태</label>
                <select
                  value={docForm.status || '초안'}
                  onChange={(e) => setDocForm({ ...docForm, status: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-ink text-[13px] font-bold cursor-pointer"
                >
                  <option value="초안">초안</option>
                  <option value="결재완료">결재완료</option>
                  <option value="발송완료">발송완료</option>
                  <option value="회신완료">회신완료</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2.5 border-t border-line">
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">
                  수신처 / 수신인 <span className="text-status-coral">*</span>
                </label>
                <input
                  type="text"
                  value={docForm.recipientName || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientName: e.target.value })}
                  placeholder="수신처 명칭 입력 *"
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[13px] font-bold text-ink placeholder-ink-muted"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">수신 이메일</label>
                <input
                  type="email"
                  value={docForm.recipientEmail || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientEmail: e.target.value })}
                  placeholder="head-oia@ugm.ac.id"
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[13px] font-mono text-ink placeholder-ink-muted"
                />
              </div>
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">수신처 연락처</label>
                <input
                  type="text"
                  value={docForm.recipientPhone || ''}
                  onChange={(e) => setDocForm({ ...docForm, recipientPhone: e.target.value })}
                  placeholder="+62-811-987-6543"
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[13px] font-mono tabular-nums text-ink placeholder-ink-muted"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2.5 border-t border-line">
              <div>
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">경유 (선택)</label>
                <input
                  type="text"
                  value={docForm.via ?? '대외협력처 / 선교위원회 사무국'}
                  onChange={(e) => setDocForm({ ...docForm, via: e.target.value })}
                  placeholder="경유 부서 (비우면 미표시)"
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[13px] text-ink placeholder-ink-muted"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-ink-secondary text-[12px] block mb-1">
                  제 목 <span className="text-status-coral">*</span>
                </label>
                <input
                  type="text"
                  value={docForm.title || ''}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  placeholder="공문 제목 입력 *"
                  className="w-full px-2.5 py-1.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[14px] font-extrabold text-ink placeholder-ink-muted"
                />
              </div>
            </div>
          </div>

          {/* Document Body Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-ink text-[14px]">공문 본문 내용 *</label>
              <span className="text-[12px] text-ink-muted select-none flex items-center gap-1 font-medium">
                <kbd className="text-accent bg-elevated border border-line-strong px-1.5 py-0.5 rounded-[3px] font-mono text-[11px] font-bold">
                  /
                </kbd>
                <span>블록·멘션</span>
                <span className="mx-1">·</span>
                <kbd className="text-ink-secondary bg-elevated border border-line-strong px-1.5 py-0.5 rounded-[3px] font-mono text-[11px]">
                  Tab
                </kbd>
                <span>들여쓰기</span>
              </span>
            </div>
            <div className="rounded-[6px]">
              <UniversalRichEditor
                content={docForm.content || ''}
                onChange={(markdown) => setDocForm((prev) => ({ ...prev, content: markdown }))}
                placeholder="공문 본문 내용을 입력하세요..."
                attendees={attendees}
                accommodations={accommodations}
                vehicles={vehicles}
                venues={venues}
                vendors={vendors}
                tasks={tasks}
                snippets={documentSnippets}
                contentClassName={`${bodyFontClass} ${bodySizeClass} ${bodyLineClass}`}
                minHeight="360px"
              />
            </div>
          </div>

          {/* Attachments Section */}
          <div className="mt-7 pt-4 border-t border-line text-[14px]">
            <div className="font-extrabold text-ink mb-2.5 flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-accent" />
              <span>[붙임 서류]</span>
            </div>

            <div className="flex gap-2 mb-3 max-w-lg">
              <input
                type="text"
                value={newAttachmentInput}
                onChange={(e) => setNewAttachmentInput(e.target.value)}
                placeholder="새 첨부 서류 명칭 입력..."
                className="flex-1 px-3 py-2 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[13px] text-ink placeholder-ink-muted"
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
                className="w-9 h-9 text-accent-ink bg-accent hover:bg-accent-hover border-accent rounded-[4px] border transition cursor-pointer flex items-center justify-center shrink-0"
                title="첨부파일 추가"
                aria-label="첨부파일 추가"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>

            <div className="space-y-1.5">
              {(docForm.attachments || []).map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 px-3 bg-elevated rounded-[4px] border border-line max-w-lg"
                >
                  <span className="text-ink font-medium text-[13px]">{att}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(idx)}
                    className="text-ink-muted hover:text-status-coral dark:hover:text-status-coral p-1 rounded-[4px] transition cursor-pointer flex items-center justify-center"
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
          <div className="mt-10 pt-5 border-t-2 border-[#0F172A]/20 dark:border-line-strong flex items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-medium text-ink-muted">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-[19px] font-extrabold text-ink mt-1 font-serif">
                {docForm.senderName}
              </div>
            </div>

            {showSeal && (
              <div className="relative w-20 h-20 rounded-full border-2 border-[#B91C1C]/70 text-[#B91C1C] bg-status-coral-soft/70 dark:border-[#FCA5A5]/70 dark:text-status-coral dark:bg-status-coral-soft flex flex-col items-center justify-center p-1 font-serif text-[11px] font-bold text-center leading-tight select-none rotate-[-6deg] shrink-0">
                <div className="tracking-wider">대한민국</div>
                <div className="border-t border-b border-[#B91C1C]/70 dark:border-[#FCA5A5]/70 my-0.5 py-0.5 w-full text-center font-extrabold">
                  {sealText || '공 식'}
                </div>
                <div className="tracking-wider">직 인</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live A4 Paper Preview Modal */}
      <DocumentA4PreviewModal
        isOpen={isA4PreviewOpen}
        onClose={() => setIsA4PreviewOpen(false)}
        document={docForm}
      />
    </div>
  );
};
