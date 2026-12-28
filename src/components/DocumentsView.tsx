import { useState, useEffect, useCallback } from 'react';
import { FileText, Plus, Sparkles, Eye } from 'lucide-react';
import { useFeedback } from '../context/FeedbackContext';
import {
  OfficialDocument,
  ScheduleEvent,
  Attendee,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  Task,
} from '../types';
import { ViewHeader } from './ViewHeader';
import { ActionableEmptyState } from './ActionableEmptyState';
import { DocumentSidebar } from './documents/DocumentSidebar';
import { DocumentPreview } from './documents/DocumentPreview';
import { DocumentEditor } from './documents/DocumentEditor';
import { DocumentEmailModal, EmailFormState } from './documents/DocumentEmailModal';
import { DOCUMENT_TEMPLATES } from './documents/documentTemplates';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { stripHtmlForPlainText } from '../utils/documentText';

interface DocumentsViewProps {
  documents?: OfficialDocument[];
  events?: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  vehicles?: Vehicle[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
  onAddDocument: (doc: Partial<OfficialDocument>) => Promise<OfficialDocument | void>;
  onUpdateDocument: (id: string, doc: Partial<OfficialDocument>) => Promise<OfficialDocument | void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onSendEmail: (
    id: string,
    payload: {
      toEmail: string;
      ccEmail?: string;
      subject?: string;
      customMessage?: string;
      attachSchedule?: boolean;
      attachAttendees?: boolean;
    }
  ) => Promise<any>;
  onMarkChannel: (id: string, channel: 'whatsapp' | 'kakaotalk') => Promise<void>;
  onDirtyChange?: (isDirty: boolean, saveFn?: () => Promise<void> | void) => void;
  canEdit?: boolean;
}

export function DocumentsView({
  documents = [],
  events = [],
  attendees = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
  tasks = [],
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onSendEmail,
  onMarkChannel,
  onDirtyChange,
  canEdit = true,
}: DocumentsViewProps) {
  const { confirm: confirmDialog, notify } = useFeedback();
  const safeDocs = Array.isArray(documents) ? documents : [];
  const safeEvents = Array.isArray(events) ? events : [];
  const safeAttendees = Array.isArray(attendees) ? attendees : [];
  const safeAccommodations = Array.isArray(accommodations) ? accommodations : [];
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeVenues = Array.isArray(venues) ? venues : [];
  const safeVendors = Array.isArray(vendors) ? vendors : [];
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const { mask } = useSecurityCamouflage();

  const [selectedDocId, setSelectedDocId] = useState<string>(safeDocs[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('전체');
  const [statusFilter, setStatusFilter] = useState('전체');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modal & Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [isNewMode, setIsNewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [editingDoc, setEditingDoc] = useState<OfficialDocument | null>(null);

  // Email modal states
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState<string | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [copiedKakao, setCopiedKakao] = useState(false);

  // Email Form State
  const [emailForm, setEmailForm] = useState<EmailFormState>({
    toEmail: '',
    ccEmail: '',
    subject: '',
    customMessage: '',
    attachSchedule: true,
    attachAttendees: true,
  });

  // Editor Form State
  const [docForm, setDocForm] = useState<Partial<OfficialDocument>>({
    docNumber: '',
    title: '',
    category: '파견확인서',
    targetType: '현지교회/사역지',
    recipientName: '',
    recipientEmail: '',
    recipientPhone: '',
    senderName: '대한예수교장로회 비전교회 청년선교위원회',
    senderContact: '선교국 송지원 간사 (010-9012-7744)',
    dispatchDate: new Date().toISOString().slice(0, 10),
    status: '초안',
    content: '',
    attachments: [],
    notes: '',
  });

  // Selected document
  const selectedDoc = safeDocs.find((d) => d?.id === selectedDocId) || safeDocs[0] || null;

  // Filtered documents
  const filteredDocs = safeDocs.filter((doc) => {
    if (!doc) return false;
    if (categoryFilter !== '전체' && doc.category !== categoryFilter) return false;
    if (statusFilter !== '전체' && doc.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.docNumber || '').toLowerCase().includes(q) ||
        (doc.recipientName || '').toLowerCase().includes(q) ||
        (doc.recipientEmail || '').toLowerCase().includes(q) ||
        stripHtmlForPlainText(doc.content).toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Unsaved changes tracking
  const isDocDirty =
    isEditing &&
    (isNewMode
      ? Boolean(docForm.title || docForm.recipientName || docForm.content)
      : docForm.title !== editingDoc?.title ||
        docForm.content !== editingDoc?.content ||
        docForm.recipientName !== editingDoc?.recipientName ||
        docForm.recipientEmail !== editingDoc?.recipientEmail ||
        docForm.recipientPhone !== editingDoc?.recipientPhone ||
        docForm.senderName !== editingDoc?.senderName ||
        docForm.senderContact !== editingDoc?.senderContact ||
        docForm.senderAddress !== editingDoc?.senderAddress ||
        docForm.via !== editingDoc?.via ||
        docForm.dispatchDate !== editingDoc?.dispatchDate ||
        docForm.category !== editingDoc?.category ||
        docForm.status !== editingDoc?.status ||
        docForm.showSeal !== editingDoc?.showSeal ||
        docForm.sealText !== editingDoc?.sealText ||
        docForm.docFontFamily !== editingDoc?.docFontFamily ||
        docForm.docFontSize !== editingDoc?.docFontSize ||
        docForm.docLineHeight !== editingDoc?.docLineHeight ||
        docForm.docMarginPreset !== editingDoc?.docMarginPreset ||
        JSON.stringify(docForm.attachments || []) !== JSON.stringify(editingDoc?.attachments || []));

  const forwardSaveFn = useCallback(async () => {
    if (isEditing) {
      await handleSaveDoc();
    }
  }, [isEditing, docForm]);

  useEffect(() => {
    onDirtyChange?.(isDocDirty, forwardSaveFn);
  }, [isDocDirty, onDirtyChange, forwardSaveFn]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  // Keep selected document in sync
  useEffect(() => {
    if (selectedDoc) {
      if (!isEditing) {
        setDocForm({ ...selectedDoc });
      }
      setEmailForm((prev) => ({
        ...prev,
        toEmail: selectedDoc.recipientEmail || '',
        subject: `[공식 공문] ${selectedDoc.title} (${selectedDoc.docNumber})`,
        customMessage: `안녕하십니까.\n비전교회 발리 비전트립 선교팀입니다.\n본 공문(${selectedDoc.docNumber})과 첨부 문서를 확인하여 주시기 바랍니다.`,
      }));
    }
  }, [selectedDocId, selectedDoc, isEditing]);

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  // Open Create Mode
  const handleOpenCreate = async () => {
    if (!canEdit) return;
    if (isEditing && isDocDirty) {
      const ok = await confirmDialog({
        title: '작성 취소 확인',
        message: '수정 중인 내용이 저장되지 않았습니다. 신규 공문 작성을 시작하시겠습니까?',
        confirmLabel: '계속 작성',
      });
      if (!ok) {
        return;
      }
    }
    const today = new Date().toISOString().slice(0, 10);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    setEditingDoc(null);
    setDocForm({
      docNumber: `VT-CH-${today.slice(0, 4)}-${randNum}`,
      title: '',
      category: '파견확인서',
      targetType: '현지교회/사역지',
      recipientName: '',
      recipientEmail: '',
      recipientPhone: '',
      senderName: '대한예수교장로회 비전교회 청년선교위원회',
      senderContact: '선교국 송지원 간사 (010-9012-7744)',
      dispatchDate: today,
      status: '초안',
      content: '',
      attachments: ['1. 선교단 참가자 명단 및 여권 사본 1부', '2. 사역 타임테이블 1부'],
      notes: '',
    });
    setIsNewMode(true);
    setIsEditing(true);
    setMobileShowDetail(true);
  };

  // Open Create Mode pre-filled with Standard Template
  const handleOpenCreateFromTemplate = async () => {
    if (isEditing && isDocDirty) {
      const ok = await confirmDialog({
        title: '작성 취소 확인',
        message: '수정 중인 내용이 저장되지 않았습니다. 템플릿으로 새 공문 작성을 시작하시겠습니까?',
        confirmLabel: '템플릿 열기',
      });
      if (!ok) {
        return;
      }
    }
    const tpl = DOCUMENT_TEMPLATES[0];
    const today = new Date().toISOString().slice(0, 10);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    setEditingDoc(null);
    setDocForm({
      docNumber: `VT-CH-${today.slice(0, 4)}-${randNum}`,
      title: tpl.title,
      category: tpl.category,
      targetType: tpl.targetType,
      recipientName: tpl.recipientName,
      recipientEmail: tpl.recipientEmail,
      recipientPhone: '',
      senderName: tpl.senderName,
      senderContact: tpl.senderContact,
      dispatchDate: today,
      status: '초안',
      content: tpl.content,
      attachments: [...tpl.attachments],
      notes: '',
    });
    setIsNewMode(true);
    setIsEditing(true);
    setMobileShowDetail(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('전체');
    setStatusFilter('전체');
  };

  // Open Edit Mode
  const handleOpenEdit = (doc: OfficialDocument) => {
    setEditingDoc(doc);
    setDocForm({ ...doc });
    setIsNewMode(false);
    setIsEditing(true);
    setMobileShowDetail(true);
  };

  // Cancel Edit Mode
  const handleCancelEdit = async () => {
    if (isDocDirty) {
      const ok = await confirmDialog({
        title: '수정 취소 확인',
        message: '수정 중인 내용이 저장되지 않았습니다. 취소하시겠습니까?',
        confirmLabel: '취소하기',
        tone: 'danger',
      });
      if (!ok) {
        return;
      }
    }
    if (editingDoc) {
      setDocForm({ ...editingDoc });
    }
    setIsEditing(false);
    setIsNewMode(false);
  };

  // Save Document
  const handleSaveDoc = async () => {
    if (!docForm.title?.trim() || !docForm.recipientName?.trim()) {
      notify('공문 제목과 수신처는 필수 입력 항목입니다.', 'error');
      return;
    }

    try {
      setIsSaving(true);
      if (isNewMode) {
        const created = await onAddDocument({
          ...docForm,
        });
        if (created && (created as any).id) {
          setSelectedDocId((created as any).id);
        }
        showNotification('새 공식 공문이 성공적으로 등록되었습니다.');
      } else if (editingDoc) {
        await onUpdateDocument(editingDoc.id, {
          ...docForm,
        });
        showNotification('공문 내용이 성공적으로 저장되었습니다.');
      }
      setIsEditing(false);
      setIsNewMode(false);
    } catch (err: any) {
      notify(`저장 실패: ${err.message || '알 수 없는 오류'}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Document
  const handleDeleteDoc = async (id: string) => {
    const ok = await confirmDialog({
      title: '공식 문서 삭제',
      message: '정말로 이 공식 문서를 영구 삭제하시겠습니까?',
      confirmLabel: '삭제',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await onDeleteDocument(id);
      setIsEditing(false);
      setIsNewMode(false);
      const remaining = safeDocs.filter((d) => d.id !== id);
      if (remaining.length > 0) {
        setSelectedDocId(remaining[0].id);
      }
      showNotification('공문이 삭제되었습니다.');
    } catch (err: any) {
      notify(`삭제 실패: ${err.message || '알 수 없는 오류'}`, 'error');
    }
  };

  // Print
  const handlePrint = () => {
    window.print();
  };

  // Duplicate Document
  const handleDuplicateDoc = async (doc: OfficialDocument) => {
    if (!canEdit) return;
    const today = new Date().toISOString().slice(0, 10);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const copyData: Partial<OfficialDocument> = {
      ...doc,
      id: undefined,
      docNumber: `VT-CP-${today.slice(0, 4)}-${randNum}`,
      title: `${doc.title} (사본)`,
      status: '초안',
      dispatchDate: today,
      sentAt: undefined,
      sentChannels: [],
      lastEmailLogs: [],
    };
    try {
      const created = await onAddDocument(copyData);
      if (created && (created as any).id) {
        setSelectedDocId((created as any).id);
      }
      showNotification('공문 사본이 생성되었습니다.');
    } catch (err: any) {
      notify(`복제 실패: ${err.message || '알 수 없는 오류'}`, 'error');
    }
  };

  // Copy Kakao text
  const handleCopyKakao = async () => {
    if (!selectedDoc) return;
    const plainBody = stripHtmlForPlainText(selectedDoc.content);
    const text = mask(
      `[선교 공식 공문 안내]\n\n문서번호: ${selectedDoc.docNumber}\n시행일자: ${selectedDoc.dispatchDate}\n제목: ${selectedDoc.title}\n수신: ${selectedDoc.recipientName}\n발신: ${selectedDoc.senderName} (${selectedDoc.senderContact})\n\n[본문 내용 요약]\n${plainBody.slice(0, 300)}${plainBody.length > 300 ? '...' : ''}\n\n자세한 공문 전문과 첨부파일은 비전트립 선교 행정 시스템에서 확인 가능합니다.`
    );

    try {
      await navigator.clipboard.writeText(text);
      setCopiedKakao(true);
      showNotification('카카오톡 전송용 공문 서식이 클립보드에 복사되었습니다.');
      setTimeout(() => setCopiedKakao(false), 2500);
      onMarkChannel(selectedDoc.id, 'kakaotalk');
    } catch {
      notify('클립보드 복사에 실패했습니다.', 'error');
    }
  };

  // Send WhatsApp
  const handleSendWhatsApp = () => {
    if (!selectedDoc || !selectedDoc.recipientPhone) return;
    const cleanPhone = selectedDoc.recipientPhone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      mask(
        `[Official Document]\nDoc No: ${selectedDoc.docNumber}\nDate: ${selectedDoc.dispatchDate}\nSubject: ${selectedDoc.title}\nTo: ${selectedDoc.recipientName}\nFrom: ${selectedDoc.senderName}\n\nPlease review the official letter sent by Delegation Operation Team.\n\nThank you!`
      )
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank', 'noopener,noreferrer');
    onMarkChannel(selectedDoc.id, 'whatsapp');
  };

  // Send Email Submit
  const handleSendEmailSubmit = async () => {
    if (!selectedDoc) return;
    if (!emailForm.toEmail.trim()) {
      notify('받는 사람 이메일을 입력하세요.', 'error');
      return;
    }

    try {
      setIsSendingEmail(true);
      setEmailSuccessMsg(null);
      await onSendEmail(selectedDoc.id, {
        toEmail: emailForm.toEmail.trim(),
        ccEmail: emailForm.ccEmail.trim() || undefined,
        subject: emailForm.subject.trim(),
        customMessage: emailForm.customMessage.trim(),
        attachSchedule: emailForm.attachSchedule,
        attachAttendees: emailForm.attachAttendees,
      });

      setEmailSuccessMsg(`공문이 ${emailForm.toEmail} 주소로 성공적으로 발송되었습니다.`);
      showNotification(`'${selectedDoc.title}' 이메일 발송 완료`);

      setTimeout(() => {
        setIsEmailModalOpen(false);
        setEmailSuccessMsg(null);
      }, 2000);
    } catch (err: any) {
      notify(`이메일 발송 실패: ${err.message || '네트워크 오류'}`, 'error');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Standard View Header */}
      <ViewHeader
        title={mask('선교 문서 및 대외 공문')}
        subtitle={mask('현지 교회 협조문, 파견 증명서, 참가 서약서, 대사관 비상연락 공문 및 다이렉트 이메일·메신저 행정 시스템')}
        badge={`${safeDocs.length}건`}
        actions={
          !canEdit ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary">
              열람 전용
            </span>
          ) : undefined
        }
      />

      {!canEdit && (
        <div
          role="status"
          id="documents-readonly-notice"
          className="px-4 py-2.5 rounded-[6px] bg-elevated border border-line text-[13px] font-medium text-ink-secondary flex items-center gap-2"
        >
          <Eye className="w-4 h-4 text-ink-muted shrink-0" />
          <span>팀 멤버 열람 전용 화면입니다. 일정이나 배정 수정은 팀 리더에게 문의하세요.</span>
        </div>
      )}

      {/* Empty State vs Master-Detail Split Screen Layout */}
      {safeDocs.length === 0 && (!canEdit || !isEditing) ? (
        <div className="bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none">
          <ActionableEmptyState
            icon={<FileText className="w-6 h-6" />}
            title={mask('등록된 선교 공문이 없습니다')}
            description={mask('현지 교회 협조 공문, 단원 파견확인서, 보호자 동의서, 대사관 비상연락 문서를 작성하고 이메일·메신저로 바로 발송하세요.')}
            primaryAction={
              canEdit
                ? {
                    label: '첫 공문 작성하기',
                    onClick: handleOpenCreate,
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                  }
                : undefined
            }
            secondaryAction={
              canEdit
                ? {
                    label: '표준 공문 템플릿 불러오기',
                    onClick: handleOpenCreateFromTemplate,
                    icon: <Sparkles className="w-4 h-4" />,
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* LEFT PANEL: Master List Sidebar */}
          <DocumentSidebar
            documents={filteredDocs}
            totalCount={safeDocs.length}
            selectedDocId={selectedDoc?.id || ''}
            onSelectDoc={async (doc) => {
              if (isEditing && isDocDirty) {
                const ok = await confirmDialog({
                  title: '작성 취소 확인',
                  message: '수정 중인 내용이 저장되지 않았습니다. 다른 공문을 여시겠습니까?',
                  confirmLabel: '이동',
                });
                if (!ok) {
                  return;
                }
              }
              setSelectedDocId(doc.id);
              setIsEditing(false);
              setIsNewMode(false);
              setMobileShowDetail(true);
            }}
            onOpenCreate={handleOpenCreate}
            onResetFilters={handleResetFilters}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            mobileShowDetail={mobileShowDetail}
            canEdit={canEdit}
          />

          {/* RIGHT PANEL: Word Processor Editor OR Letterhead Preview */}
          {canEdit && isEditing ? (
            <DocumentEditor
              isNewMode={isNewMode}
              docForm={docForm}
              setDocForm={setDocForm}
              onSaveDoc={handleSaveDoc}
              onCancelEdit={handleCancelEdit}
              onDeleteDoc={handleDeleteDoc}
              editingDocId={editingDoc?.id}
              isSaving={isSaving}
              saveNotice={saveNotice}
              onBackToList={() => setMobileShowDetail(false)}
              events={safeEvents}
              attendees={safeAttendees}
              accommodations={safeAccommodations}
              vehicles={safeVehicles}
              venues={safeVenues}
              vendors={safeVendors}
              tasks={safeTasks}
            />
          ) : (
            <DocumentPreview
              document={selectedDoc}
              onOpenEdit={handleOpenEdit}
              onDuplicateDoc={handleDuplicateDoc}
              onDeleteDoc={handleDeleteDoc}
              onOpenEmailModal={() => setIsEmailModalOpen(true)}
              onPrint={handlePrint}
              onCopyKakao={handleCopyKakao}
              onSendWhatsApp={handleSendWhatsApp}
              onBackToList={() => setMobileShowDetail(false)}
              onOpenCreate={handleOpenCreate}
              onOpenCreateFromTemplate={handleOpenCreateFromTemplate}
              copiedKakao={copiedKakao}
              saveNotice={saveNotice}
              canEdit={canEdit}
            />
          )}
        </div>
      )}

      {/* Direct Email Dispatch Modal */}
      {canEdit && selectedDoc && (
        <DocumentEmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          document={selectedDoc}
          emailForm={emailForm}
          setEmailForm={setEmailForm}
          onSendSubmit={handleSendEmailSubmit}
          isSending={isSendingEmail}
          successMessage={emailSuccessMsg}
          attendees={safeAttendees}
          events={safeEvents}
        />
      )}
    </div>
  );
}
