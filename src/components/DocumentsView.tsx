import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  FileText,
  Send,
  Mail,
  Share2,
  Printer,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Paperclip,
  Copy,
  Check,
  Trash2,
  Edit3,
  Building2,
  ExternalLink,
  Phone,
  CheckCircle,
  FileCheck,
  AlertCircle,
  Calendar,
  Layers,
  X,
  RefreshCw,
  Stamp,
  Users,
  Filter,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { OfficialDocument, ScheduleEvent, Attendee, Accommodation, Venue, Vendor, Task } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { UniversalRichEditor } from './UniversalRichEditor';

interface DocumentsViewProps {
  documents: OfficialDocument[];
  events: ScheduleEvent[];
  attendees: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
  onAddDocument: (doc: Partial<OfficialDocument>) => Promise<OfficialDocument>;
  onUpdateDocument: (id: string, doc: Partial<OfficialDocument>) => Promise<OfficialDocument>;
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
  ) => Promise<{ success: boolean; message: string; document: OfficialDocument }>;
  onMarkChannel: (id: string, channel: 'whatsapp' | 'kakaotalk') => Promise<void>;
  onDirtyChange?: (isDirty: boolean, saveFn?: () => Promise<void> | void) => void;
}

// 실무 표준 템플릿 프리셋
const DOCUMENT_TEMPLATES = [
  {
    name: '[파견확인서] 인도네시아 발리 케이웨이브 미션 선교단 정식 파견 증명서 및 입국 협조 요청서',
    category: '파견확인서' as const,
    targetType: '현지교회/사역지' as const,
    recipientName: '발리 케이웨이브 미션 선교센터 김동혁 선교사 및 현지 출입국 관리국 귀하',
    recipientEmail: 'dhkim.mission@gmail.com',
    senderName: '대한예수교장로회 비전교회 담임목사 및 단기선교위원장',
    senderContact: '선교국 송지원 간사 (02-555-7799 / 010-9012-7744)',
    title: '2026 비전교회 청년단기선교단 현지 파견 확인 및 입국 협조의 건',
    content: `1. 주님의 평강이 귀 선교지 위에 늘 함께하시기를 기도합니다.
2. 본 교회는 선교적 사명을 감당하고 현지 복음화 및 지역사회를 섬기기 위하여 아래와 같이 단기선교단을 귀 사역지로 정식 파견함을 증명합니다.

[선교단 파견 개요]
가. 파견 사역지: 인도네시아 발리 케이웨이브 미션 선교센터 및 짐바란 미션스쿨
나. 파견 기간: 2026년 9월 7일(월) ~ 2026년 9월 12일(토) [5박 6일]
다. 파견 인원: 인솔 목회자 1인, 실무 간사 1인, 청년 사역팀 8인 (총 10인)
라. 주요 사역 내용: K-Wave 청소년 복음 문화사역, 어린이 여름성경학교(VBS), 지역 소외계층 가정 심방 및 기초 보건 지원, 한-인니 연합 찬양예배

3. 본 선교단은 현지 법규와 선교지 문화를 철저히 준수하며 선교사님의 지도에 적극 순종할 것을 서약하오니, 현지 체류 및 사역 협조에 만전을 기해 주시기를 부탁드립니다.`,
    attachments: [
      '1. 단기선교단 참가자 명단 및 여권 정보 1부',
      '2. 세부 사역 타임테이블 1부',
      '3. 단체 여행자보험 가입증명서 1부',
    ],
  },
  {
    name: '[선교협조] 짐바란 미션스쿨 어린이 성경학교(VBS) 및 K-Wave 문화사역 협조 공문',
    category: '선교협조공문' as const,
    targetType: '현지교회/사역지' as const,
    recipientName: '발리 은혜 협력교회 담임 와얀 수디르만 목사 귀하',
    recipientEmail: 'pastor.wayan@gkpb.org',
    senderName: '비전교회 청년선교단 인솔단장 이진우 목사',
    senderContact: '박소연 VBS 팀장 (010-8831-2311)',
    title: '짐바란 미션스쿨 어린이 성경학교(VBS) 및 K-Wave 문화사역 협조 요청의 건',
    content: `1. 그리스도 안에서 동역하는 발리 은혜 협력교회와 성도님들께 문안드립니다.
2. 귀 교회의 다음 세대를 축복하고 복음의 기쁨을 나누고자 다음과 같이 어린이 여름성경학교(VBS) 및 K-Wave 청소년 문화 페스티벌을 준비하여 방문하고자 하오니 협조를 부탁드립니다.

가. 일시: 2026년 9월 9일(수) 09:00 ~ 14:00
나. 장소: 짐바란 어린이 미션 스쿨 예배당 및 야외 마당
다. 대상: 마을 어린이 및 청소년 약 100명
라. 프로그램: K-Pop 가스펠 찬양과 율동, 성경 스킷드라마, 복음 팔찌 공과활동, 레크리에이션 및 점심식사 나눔
마. 준비물: 선물, 문구류, 간식 등 일체 본 선교단에서 지참

3. 원활한 진행을 위해 현지어 통역 및 어린이 인솔 보조 교사 3~4명의 동역을 정중히 요청드립니다.`,
    attachments: [
      '1. VBS 프로그램 세부 시간표 및 찬양 목록 1부',
      '2. 선물 및 간식 지원 내역서 1부',
    ],
  },
  {
    name: '[부모동의] 비전트립 참가 서약서 및 보호자(학부모) 동의서',
    category: '부모동의서' as const,
    targetType: '전체팀원/학부모' as const,
    recipientName: '비전트립 참가 청년 및 보호자 귀하',
    recipientEmail: 'parents@visionchurch.kr',
    senderName: '비전교회 청년선교위원회',
    senderContact: '선교위원회 총무 (02-555-7799)',
    title: '2026 비전트립 참가 서약서 및 보호자 동의서 확인의 건',
    content: `본인은 2026 비전교회 인도네시아 발리 케이웨이브 미션 선교센터 단기선교에 참여함에 있어 다음 사항을 성실히 이행할 것을 서약합니다.

1. 인솔 목회자와 실무 간사의 지시에 전적으로 순종하며, 단독 행동을 절대 하지 않는다.
2. 선교지의 문화와 종교적 규범을 존중하며 모범적인 크리스천으로서 품위를 지킨다.
3. 사역 중 발생하는 모든 안전 수칙을 준수하고 건강 관리에 유의한다.
4. 팀원 간에 서로 사랑과 배려로 화합하며 그리스도의 몸 된 공동체를 세운다.`,
    attachments: [
      '1. 참가자 서약서 서명 원본 10부',
      '2. 비상연락망 및 응급처치 동의서 1부',
    ],
  },
  {
    name: '[보험/안전] 단체 해외선교 여행자보험 가입증명 및 재외공관 비상연락망',
    category: '여행자보험' as const,
    targetType: '재외공관/대사관' as const,
    recipientName: '주인도네시아 대한민국 대사관(발리 분관) 및 비전트립 운영본부 귀하',
    recipientEmail: 'bali@mofa.go.kr',
    senderName: '비전교회 선교안전관리팀',
    senderContact: '송지원 간사 (010-9012-7744)',
    title: '비전교회 단기선교단 단체 여행자보험 가입 증명 및 비상연락망 등록의 건',
    content: `1. 재외국민 보호와 권익 신장을 위해 진력하시는 공관의 노고에 감사드립니다.
2. 본 교회 발리 비전트립 파견단(10인)의 안전한 사역 진행을 위하여 단체 해외여행자보험 가입 증권 및 현지 비상 대응 연락망을 아래와 같이 등록하오니 긴급 상황 시 협조를 부탁드립니다.

[보험 가입 현황]
가. 보험사: 현대해상 단체 해외여행보험 (보장금액: 상해/질병 치료비 각 1억원)
나. 보장기간: 2026.09.07 00:00 ~ 2026.09.12 24:00
다. 피보험자: 이진우 외 9인 (명부 별첨)
라. 현지 비상연락망: 주인도네시아 대사관 발리분관 (+62-361-229-990), 김동혁 선교사 (+62-812-3456-7890)`,
    attachments: [
      '1. 단체 여행자보험 증권 사본 1부',
      '2. 현지 긴급 이송 및 영사 협력 연락망 1부',
    ],
  },
  {
    name: '[비자/입국] 비전트립 단원 e-VOA 및 입국 목적 보증서',
    category: '비자/입국서류' as const,
    targetType: '재외공관/대사관' as const,
    recipientName: '인도네시아 이민국(Imigrasi) 및 공관 귀하',
    recipientEmail: 'consular@indonesia.kr',
    senderName: '대한예수교장로회 비전교회',
    senderContact: '선교행정실 (02-555-7799)',
    title: '단기 종교문화탐방단 입국 목적 및 신원보증서',
    content: `1. 본 교회는 대한민국 서울특별시에 소재한 정식 종교단체로서, 금번 인도네시아 발리를 방문하는 청년 탐방단 10인의 신원 및 체류 경비 일체를 전액 보증합니다.
2. 방문 목적은 현지 케이웨이브 미션 선교센터 방문 및 문화교류이며 체류 기간 중 현지 법규를 엄수하고 정해진 일정(5박 6일) 내에 전원 귀국할 것을 보증합니다.`,
    attachments: ['1. 교회 정관 및 단체등록증 사본 1부', '2. 귀국 항공권 E-티켓 사본 1부'],
  },
];

export function DocumentsView({
  documents,
  events,
  attendees,
  accommodations,
  venues,
  vendors,
  tasks,
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onSendEmail,
  onMarkChannel,
  onDirtyChange,
}: DocumentsViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('전체');
  const [statusFilter, setStatusFilter] = useState('전체');
  const [targetFilter, setTargetFilter] = useState('전체');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modal & Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [isNewMode, setIsNewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [editingDoc, setEditingDoc] = useState<OfficialDocument | null>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState<string | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [copiedKakao, setCopiedKakao] = useState(false);

  // Email Form State
  const [emailForm, setEmailForm] = useState({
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
  const [newAttachmentInput, setNewAttachmentInput] = useState('');

  // Selected document
  const selectedDoc = documents.find((d) => d.id === selectedDocId) || documents[0] || null;

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    if (categoryFilter !== '전체' && doc.category !== categoryFilter) return false;
    if (statusFilter !== '전체' && doc.status !== statusFilter) return false;
    if (targetFilter !== '전체' && doc.targetType !== targetFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        doc.title.toLowerCase().includes(q) ||
        doc.docNumber.toLowerCase().includes(q) ||
        doc.recipientName.toLowerCase().includes(q) ||
        doc.recipientEmail.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Summary counts
  const sentCount = documents.filter((d) => d.status === '발송완료' || d.status === '회신완료').length;
  const pendingCount = documents.filter((d) => d.status === '초안' || d.status === '결재완료').length;

  // Notification banner
  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  // Open In-Place Create Mode
  const handleOpenCreate = () => {
    if (isEditing && isDocDirty) {
      if (!confirm('수정 중인 내용이 저장되지 않았습니다. 신규 공문 작성을 시작하시겠습니까?')) {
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
    setNewAttachmentInput('');
    setIsNewMode(true);
    setIsEditing(true);
    setMobileShowDetail(true);
  };

  // Open In-Place Edit Mode
  const handleOpenEdit = (doc: OfficialDocument) => {
    setEditingDoc(doc);
    setDocForm({ ...doc });
    setNewAttachmentInput('');
    setIsNewMode(false);
    setIsEditing(true);
    setMobileShowDetail(true);
  };

  // Cancel Edit Mode
  const handleCancelEdit = () => {
    if (isDocDirty) {
      if (!confirm('수정 중인 내용이 저장되지 않았습니다. 취소하시겠습니까?')) {
        return;
      }
    }
    if (editingDoc) {
      setDocForm({ ...editingDoc });
    }
    setIsEditing(false);
    setIsNewMode(false);
  };

  // Apply template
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

  // Save document in-place
  const handleSaveDoc = async () => {
    if (!docForm.title?.trim() || !docForm.recipientName?.trim()) {
      alert('공문 제목과 수신처는 필수 입력 항목입니다.');
      return;
    }

    try {
      setIsSaving(true);
      if (editingDoc) {
        const updated = await onUpdateDocument(editingDoc.id, docForm);
        setSelectedDocId(updated.id);
        setEditingDoc(updated);
        showNotification(`'${updated.title}' 공문이 수정되었습니다.`);
      } else {
        const created = await onAddDocument(docForm);
        setSelectedDocId(created.id);
        setEditingDoc(created);
        showNotification(`'${created.title}' 공문이 성공적으로 등록되었습니다.`);
      }
      setIsEditing(false);
      setIsNewMode(false);
    } catch (err) {
      console.error(err);
      alert('공문 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const isDocDirty = useMemo(() => {
    if (!isEditing) return false;
    if (editingDoc) {
      return (
        docForm.title !== editingDoc.title ||
        docForm.category !== editingDoc.category ||
        docForm.targetType !== editingDoc.targetType ||
        docForm.recipientName !== editingDoc.recipientName ||
        docForm.recipientEmail !== (editingDoc.recipientEmail || '') ||
        docForm.recipientPhone !== (editingDoc.recipientPhone || '') ||
        docForm.senderName !== editingDoc.senderName ||
        docForm.senderContact !== editingDoc.senderContact ||
        docForm.dispatchDate !== editingDoc.dispatchDate ||
        docForm.docNumber !== editingDoc.docNumber ||
        docForm.content !== editingDoc.content ||
        docForm.status !== editingDoc.status ||
        JSON.stringify(docForm.attachments) !== JSON.stringify(editingDoc.attachments)
      );
    }
    return Boolean(
      docForm.title?.trim() ||
      docForm.recipientName?.trim() ||
      (docForm.content && docForm.content.length > 20)
    );
  }, [isEditing, editingDoc, docForm]);

  const handleSaveDocRef = useRef(handleSaveDoc);
  handleSaveDocRef.current = handleSaveDoc;

  const stableSaveDoc = useCallback(() => {
    return handleSaveDocRef.current();
  }, []);

  useEffect(() => {
    onDirtyChange?.(isDocDirty, stableSaveDoc);
  }, [isDocDirty, onDirtyChange, stableSaveDoc]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  // Delete document
  const handleDeleteDoc = async (id: string) => {
    if (!confirm('정말로 이 공문을 삭제하시겠습니까?')) return;
    try {
      await onDeleteDocument(id);
      if (selectedDocId === id) {
        const remaining = documents.filter((d) => d.id !== id);
        setSelectedDocId(remaining[0]?.id || '');
      }
    } catch (err) {
      console.error(err);
      alert('공문 삭제 중 오류가 발생했습니다.');
    }
  };

  // Open Direct Email Modal
  const handleOpenEmailModal = (doc: OfficialDocument) => {
    setEmailForm({
      toEmail: doc.recipientEmail || '',
      ccEmail: '',
      subject: `[선교공문] ${doc.title} (${doc.docNumber})`,
      customMessage: `${doc.recipientName}\n\n안녕하십니까. 비전트립 단기선교 파견본부입니다.\n본 공문 및 첨부 서류를 송부하오니 확인 후 회신 부탁드립니다.\n\n감사합니다.\n${doc.senderName}`,
      attachSchedule: true,
      attachAttendees: true,
    });
    setEmailSuccessMsg(null);
    setIsEmailModalOpen(true);
  };

  // Submit Direct Email
  const handleSendEmailSubmit = async () => {
    if (!selectedDoc) return;
    if (!emailForm.toEmail.trim()) {
      alert('받는 사람 이메일을 입력해 주세요.');
      return;
    }

    try {
      setIsSendingEmail(true);
      const res = await onSendEmail(selectedDoc.id, {
        toEmail: emailForm.toEmail.trim(),
        ccEmail: emailForm.ccEmail.trim() || undefined,
        subject: emailForm.subject.trim(),
        customMessage: emailForm.customMessage.trim(),
        attachSchedule: emailForm.attachSchedule,
        attachAttendees: emailForm.attachAttendees,
      });

      setEmailSuccessMsg(res.message);
      setTimeout(() => {
        setIsEmailModalOpen(false);
        setEmailSuccessMsg(null);
      }, 1600);
    } catch (err: any) {
      console.error(err);
      alert(err.message || '이메일 발송에 실패했습니다.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Open WhatsApp Link
  const handleOpenWhatsApp = (doc: OfficialDocument) => {
    const rawPhone = (doc.recipientPhone || '').replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.startsWith('0') ? '82' + rawPhone.slice(1) : rawPhone;

    const summaryText = `[선교 공식 문서 안내]
문서번호: ${doc.docNumber}
시행일자: ${doc.dispatchDate}
수신: ${doc.recipientName}
발신: ${doc.senderName}

제목: ${doc.title}

${doc.content.slice(0, 250)}...

※ 세부 사역 일정표 및 선교단 명단이 첨부된 정식 공문 이메일이 발송되었습니다.
문의: ${doc.senderContact}`;

    const encoded = encodeURIComponent(summaryText);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');

    if (confirm('WhatsApp으로 공문 요약본을 전송하셨습니까? 공문 상태에 전송 이력을 기록할까요?')) {
      onMarkChannel(doc.id, 'whatsapp');
    }
  };

  // Copy KakaoTalk Text
  const handleCopyKakaoText = (doc: OfficialDocument) => {
    const text = `[공문 공유: ${doc.title}]
• 문서번호: ${doc.docNumber}
• 시행일자: ${doc.dispatchDate}
• 수신처: ${doc.recipientName}
• 발신명의: ${doc.senderName}

[주요 내용]
${doc.content}

[붙임 서류]
${doc.attachments.join('\n')}

담당자 연락처: ${doc.senderContact}`;

    navigator.clipboard.writeText(text);
    setCopiedKakao(true);
    setTimeout(() => setCopiedKakao(false), 2000);

    onMarkChannel(doc.id, 'kakaotalk');
  };

  // Quick recipient fill from attendees
  const handleQuickFillEmail = (email: string) => {
    setEmailForm((prev) => ({ ...prev, toEmail: email }));
  };

  // Print document
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="documents-view-header"
        icon={FileText}
        title="선교 문서 및 안전 관리"
        badge={`총 ${documents.length}건`}
        stats={
          <div className="flex items-center gap-2">
            <span>발송완료 <strong className="text-emerald-700">{sentCount}건</strong></span>
            <span className="text-slate-300">|</span>
            <span>초안/대기 <strong className="text-teal-700">{pendingCount}건</strong></span>
          </div>
        }
        actions={
          <button
            id="create-document-btn"
            type="button"
            onClick={handleOpenCreate}
            className="p-1.5 rounded-md text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-2xs transition cursor-pointer flex items-center justify-center"
            title="신규 선교 문서 작성"
            aria-label="신규 선교 문서 작성"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Screen Layout (Identical to AttendeesView & AccommodationsView) */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* ============================================================ */}
        {/* LEFT PANEL: Master List */}
        {/* ============================================================ */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar: Search & Filters */}
          <div className="p-3 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="문서번호, 공문 제목, 수신처 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200">
                <Filter className="w-3 h-3 text-slate-400 shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="전체">분류: 전체</option>
                  <option value="파견확인서">파견확인서</option>
                  <option value="선교협조공문">선교협조공문</option>
                  <option value="부모동의서">부모동의서</option>
                  <option value="여행자보험">여행자보험</option>
                  <option value="비자/입국서류">비자/입국서류</option>
                  <option value="기타">기타</option>
                </select>
              </div>

              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200">
                <Filter className="w-3 h-3 text-slate-400 shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="전체">상태: 전체</option>
                  <option value="초안">초안</option>
                  <option value="결재완료">결재완료</option>
                  <option value="발송완료">발송완료</option>
                  <option value="회신완료">회신완료</option>
                </select>
              </div>
            </div>
          </div>

          {/* Documents Scrollable List */}
          <div className="divide-y divide-slate-100 max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredDocs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium">검색 조건에 일치하는 공문이 없습니다.</p>
                <button
                  onClick={handleOpenCreate}
                  className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700"
                >
                  <Plus className="w-3.5 h-3.5" /> 새 공문 작성
                </button>
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      if (isEditing && isDocDirty) {
                        if (!confirm('수정 중인 내용이 저장되지 않았습니다. 다른 공문을 선택하시겠습니까?')) {
                          return;
                        }
                      }
                      setSelectedDocId(doc.id);
                      setEditingDoc(doc);
                      setDocForm({ ...doc });
                      setIsEditing(false);
                      setIsNewMode(false);
                      setMobileShowDetail(true);
                    }}
                    className={`p-3 transition cursor-pointer text-left ${
                      isSelected
                        ? 'bg-slate-100/90 border-l-3 border-l-slate-900 shadow-2xs'
                        : 'hover:bg-slate-50 border-l-3 border-l-transparent'
                    }`}
                  >
                    {/* Header Row: Title & Status */}
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        className={`text-xs font-semibold leading-snug line-clamp-2 flex-1 ${
                          isSelected ? 'text-slate-950 font-bold' : 'text-slate-800'
                        }`}
                      >
                        {doc.title}
                      </h4>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 border ${
                          doc.status === '발송완료'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : doc.status === '결재완료'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : doc.status === '회신완료'
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    {/* Metadata Row: Doc Number, Recipient, Date */}
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="font-mono text-[10px] text-slate-400 shrink-0 font-medium">
                          {doc.docNumber}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="truncate text-slate-600 font-medium">
                          {doc.recipientName}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {doc.dispatchDate}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT PANEL: Official Letterhead Viewer & Direct Dispatch Panel */}
        {/* ============================================================ */}
        <div
          className={`flex-1 w-full bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {isEditing ? (
            /* ========================================================== */
            /* IN-PLACE WORD PROCESSOR EDITOR (본 화면 직접 수정/작성)       */
            /* ========================================================== */
            <>
              {/* Word Processor Action Bar */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 transition cursor-pointer shrink-0"
                    title="목록으로 돌아가기"
                    aria-label="목록으로 돌아가기"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                      {isNewMode ? '새 공문 작성' : '공문 수정'}
                    </span>
                    <input
                      type="text"
                      value={docForm.title || ''}
                      onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                      placeholder="공문 제목 입력 *"
                      className="flex-1 min-w-0 px-2.5 py-1 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1.5 focus:ring-indigo-500/20 rounded-md transition"
                    />
                  </div>
                </div>

                <UniversalActionGroup
                  mode="edit"
                  onSave={handleSaveDoc}
                  saveLabel="저장"
                  isSaving={isSaving}
                  onToggleMode={handleCancelEdit}
                  viewModeLabel="수정 취소"
                  onDelete={!isNewMode && editingDoc ? () => handleDeleteDoc(editingDoc.id) : undefined}
                  deleteLabel="삭제"
                  deleteTitle="공문 삭제"
                  extraActions={
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  }
                />
              </div>

              {/* Word Processor Canvas Area */}
              <div className="p-4 sm:p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-slate-100/70 flex-1">
                {/* Save feedback banner */}
                {saveNotice && (
                  <div className="mb-4 px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-lg flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{saveNotice}</span>
                  </div>
                )}

                {/* Printable Letterhead Paper Sheet */}
                <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-6 sm:p-10 relative">
                  {/* Quick Template Presets for New Document */}
                  {isNewMode && (
                    <div className="mb-6 p-3 bg-indigo-50/60 border border-indigo-200/70 rounded-lg">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900 mb-2">
                        <Layers className="w-3.5 h-3.5 text-indigo-600" />
                        <span>실무 표준 템플릿 불러오기 (원클릭 자동 완성)</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {DOCUMENT_TEMPLATES.map((tmpl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleApplyTemplate(idx)}
                            className="px-2.5 py-1 bg-white hover:bg-indigo-100/70 text-indigo-800 text-[11px] font-medium rounded-md border border-indigo-200 transition cursor-pointer shadow-2xs"
                          >
                            {tmpl.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Header: Organization Letterhead */}
                  <div className="border-b-2 border-slate-900 pb-4 mb-6 text-center space-y-1.5">
                    <div className="flex items-center justify-center gap-1.5 text-slate-500 text-[11px] tracking-wider uppercase font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={docForm.senderName || ''}
                        onChange={(e) => setDocForm({ ...docForm, senderName: e.target.value })}
                        placeholder="발신 명의 (예: 한국대학교 국제교류협력위원회 위원장 이형진 교수)"
                        className="w-full text-center text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-serif bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded px-3 py-1"
                      />
                    </div>
                    <div className="max-w-md mx-auto">
                      <input
                        type="text"
                        value={docForm.senderContact || ''}
                        onChange={(e) => setDocForm({ ...docForm, senderContact: e.target.value })}
                        placeholder="발신 담당자 연락처 / 부서 (예: 국제교류팀 정민우 팀장 (02-555-1201 / intl@univ.ac.kr))"
                        className="w-full text-center text-xs text-slate-500 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded px-2 py-0.5 font-mono"
                      />
                    </div>
                  </div>

                  {/* Metadata Table in Word Processor */}
                  <div className="border border-slate-200 py-3 px-4 rounded-lg bg-slate-50/70 text-xs space-y-2 mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      <div>
                        <label className="font-bold text-slate-700 block mb-0.5">문서번호</label>
                        <input
                          type="text"
                          value={docForm.docNumber || ''}
                          onChange={(e) => setDocForm({ ...docForm, docNumber: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded font-mono font-bold text-indigo-900 text-xs"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-0.5">시행일자</label>
                        <input
                          type="date"
                          value={docForm.dispatchDate || ''}
                          onChange={(e) => setDocForm({ ...docForm, dispatchDate: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-0.5">공문 분류</label>
                        <select
                          value={docForm.category || '파견확인서'}
                          onChange={(e) => setDocForm({ ...docForm, category: e.target.value as any })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium"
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
                        <label className="font-bold text-slate-700 block mb-0.5">진행 상태</label>
                        <select
                          value={docForm.status || '초안'}
                          onChange={(e) => setDocForm({ ...docForm, status: e.target.value as any })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-semibold"
                        >
                          <option value="초안">초안</option>
                          <option value="결재완료">결재완료</option>
                          <option value="발송완료">발송완료</option>
                          <option value="회신완료">회신완료</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-200/80">
                      <div className="sm:col-span-1">
                        <label className="font-bold text-slate-700 block mb-0.5">수신처 / 수신인 *</label>
                        <input
                          type="text"
                          value={docForm.recipientName || ''}
                          onChange={(e) => setDocForm({ ...docForm, recipientName: e.target.value })}
                          placeholder="수신처 명칭 입력 *"
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-0.5">수신 이메일</label>
                        <input
                          type="email"
                          value={docForm.recipientEmail || ''}
                          onChange={(e) => setDocForm({ ...docForm, recipientEmail: e.target.value })}
                          placeholder="head-oia@ugm.ac.id"
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-0.5">수신처 연락처 (WhatsApp)</label>
                        <input
                          type="text"
                          value={docForm.recipientPhone || ''}
                          onChange={(e) => setDocForm({ ...docForm, recipientPhone: e.target.value })}
                          placeholder="+62-811-987-6543"
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="pt-1 border-t border-slate-200/80">
                      <label className="font-bold text-slate-700 block mb-0.5">제 목 *</label>
                      <input
                        type="text"
                        value={docForm.title || ''}
                        onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                        placeholder="공문 제목 입력 *"
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-xs sm:text-sm font-extrabold text-slate-950"
                      />
                    </div>
                  </div>

                  {/* Document Body Editor using UniversalRichEditor (Tiptap + Markdown + Bubble Menu + Toolbar) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800 text-xs">공문 본문 내용 *</label>
                      <span className="text-[11px] text-slate-500 font-medium select-none flex items-center gap-1.5">
                        <span className="text-teal-600 bg-teal-50 border border-teal-200/60 px-1.5 py-0.5 rounded font-mono text-[10px]">/</span>
                        <span>단축키로 팀원·숙소·선교지·동역자·과제 멘션</span>
                      </span>
                    </div>
                    <UniversalRichEditor
                      content={docForm.content || ''}
                      onChange={(markdown) => setDocForm((prev) => ({ ...prev, content: markdown }))}
                      placeholder="공문 본문 내용을 입력하세요... (단락 첫머리에 '/' 입력 시 팀원, 숙소, 사역지, 협력선교사, 준비과제 멘션 가능)"
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      vendors={vendors}
                      tasks={tasks}
                      minHeight="360px"
                    />
                  </div>

                  {/* Attachments Section */}
                  <div className="mt-8 pt-4 border-t border-slate-200 text-xs">
                    <div className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                      <span>[붙임 서류]</span>
                    </div>

                    <div className="flex gap-2 mb-2 max-w-lg">
                      <input
                        type="text"
                        value={newAttachmentInput}
                        onChange={(e) => setNewAttachmentInput(e.target.value)}
                        placeholder="예: 1. 한국대표단 파견 명단 1부"
                        className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newAttachmentInput.trim()) {
                              setDocForm({
                                ...docForm,
                                attachments: [...(docForm.attachments || []), newAttachmentInput.trim()],
                              });
                              setNewAttachmentInput('');
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newAttachmentInput.trim()) {
                            setDocForm({
                              ...docForm,
                              attachments: [...(docForm.attachments || []), newAttachmentInput.trim()],
                            });
                            setNewAttachmentInput('');
                          }
                        }}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        추가
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {docForm.attachments?.map((att, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-800 rounded-md text-[11px] border border-slate-200 font-medium"
                        >
                          <span>{att}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDocForm({
                                ...docForm,
                                attachments: docForm.attachments?.filter((_, idx) => idx !== i),
                              })
                            }
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="삭제"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Administrative Notes */}
                  <div className="mt-6 pt-4 border-t border-slate-200 text-xs">
                    <label className="font-bold text-slate-700 block mb-1">비고 / 내부 행정 메모</label>
                    <input
                      type="text"
                      value={docForm.notes || ''}
                      onChange={(e) => setDocForm({ ...docForm, notes: e.target.value })}
                      placeholder="내부 전달 사항 및 특이점 (수신처에는 노출되지 않음)"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                    />
                  </div>
                </div>
              </div>
            </>
          ) : selectedDoc ? (
            <>
              {/* Direct Action Control Bar */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {/* Mobile Back to List Button */}
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 transition cursor-pointer shrink-0"
                    title="목록으로 돌아가기"
                    aria-label="목록으로 돌아가기"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <h3 className="text-sm font-bold text-slate-800 truncate" title={selectedDoc.title}>
                    {selectedDoc.title}
                  </h3>
                </div>

                {/* Universal Action Buttons */}
                <UniversalActionGroup
                  mode="view"
                  onToggleMode={() => handleOpenEdit(selectedDoc)}
                  editModeLabel="수정"
                  onDelete={() => handleDeleteDoc(selectedDoc.id)}
                  deleteLabel="삭제"
                  deleteTitle="공문 삭제"
                  extraActions={
                    <>
                      {/* 이메일 발송 아이콘 버튼 */}
                      <button
                        type="button"
                        id="direct-send-email-btn"
                        onClick={() => handleOpenEmailModal(selectedDoc)}
                        className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
                        title="다이렉트 이메일 발송"
                        aria-label="다이렉트 이메일 발송"
                      >
                        <Mail className="w-4 h-4" />
                      </button>

                      {/* WhatsApp 전송 아이콘 버튼 */}
                      <button
                        type="button"
                        id="direct-send-whatsapp-btn"
                        onClick={() => handleOpenWhatsApp(selectedDoc)}
                        className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
                        title="WhatsApp 다이렉트 전송 (현지 코디네이터/교수진)"
                        aria-label="WhatsApp 전송"
                      >
                        <Phone className="w-4 h-4" />
                      </button>

                      {/* 카카오톡 서식 복사 아이콘 버튼 */}
                      <button
                        type="button"
                        id="direct-copy-kakao-btn"
                        onClick={() => handleCopyKakaoText(selectedDoc)}
                        className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
                        title={copiedKakao ? '카카오톡 서식 복사 완료!' : '카카오톡 공유 서식 복사'}
                        aria-label="카카오톡 서식 복사"
                      >
                        {copiedKakao ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>

                      {/* 공문 정식 인쇄 및 PDF 저장 아이콘 버튼 */}
                      <button
                        type="button"
                        id="print-document-btn"
                        onClick={handlePrint}
                        className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
                        title="공문 정식 인쇄 및 PDF 저장"
                        aria-label="공문 정식 인쇄 및 PDF 저장"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </>
                  }
                />
              </div>

              {/* Scrollable Official Letterhead Paper View */}
              <div className="p-4 sm:p-6 max-h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar bg-slate-50/40">
                {/* Official Letterhead Paper UI (대한민국 정식 공문 레터헤드 양식) */}
                <div
                  id="printable-official-document"
                  className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs relative overflow-hidden"
                >
                {/* Header: Organization Letterhead */}
                <div className="border-b-2 border-slate-900 pb-4 mb-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-slate-600 text-xs tracking-widest font-semibold uppercase mb-1">
                    <Building2 className="w-4 h-4 text-teal-600" />
                    <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-serif">
                    {selectedDoc.senderName}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    우편: 04000 대한민국 서울특별시 / 전화: {selectedDoc.senderContact}
                  </p>
                </div>

                {/* Metadata Table */}
                <div className="border-t border-b border-slate-200 py-3 text-xs text-slate-700 space-y-1.5 font-sans mb-6 bg-slate-50/50 px-4 rounded-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <span className="font-bold text-slate-900 w-20 inline-block">문서번호 :</span>
                      <span className="font-mono font-semibold text-teal-800">{selectedDoc.docNumber}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 w-20 inline-block">시행일자 :</span>
                      <span>{selectedDoc.dispatchDate}</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 w-20 inline-block">수 신 처 :</span>
                    <span className="font-bold text-slate-900">{selectedDoc.recipientName}</span>
                    {selectedDoc.recipientEmail && (
                      <span className="text-slate-500 ml-2 font-mono">({selectedDoc.recipientEmail})</span>
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 w-20 inline-block">경 유 :</span>
                    <span className="text-slate-500">대외협력처 / 선교위원회 사무국</span>
                  </div>
                  <div className="pt-1 border-t border-slate-200/80">
                    <span className="font-bold text-slate-900 w-20 inline-block">제 목 :</span>
                    <span className="font-extrabold text-slate-950 text-sm">{selectedDoc.title}</span>
                  </div>
                </div>

                {/* Main Content Body (Rich Markdown Rendering) */}
                <div className="py-2 min-h-[220px]">
                  <UniversalRichEditor
                    content={selectedDoc.content || ''}
                    onChange={() => {}}
                    editable={false}
                    className="border-0 shadow-none bg-transparent"
                    minHeight="220px"
                  />
                </div>

                {/* Attachments Section */}
                {selectedDoc.attachments && selectedDoc.attachments.length > 0 && (
                  <div className="mt-8 pt-4 border-t border-slate-200 text-xs">
                    <div className="font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-teal-600" />
                      <span>[붙임 서류]</span>
                    </div>
                    <ul className="space-y-1 text-slate-700 pl-5 list-disc">
                      {selectedDoc.attachments.map((att, idx) => (
                        <li key={idx} className="font-medium">
                          {att}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Footer Sign-off & Stamp Seal */}
                <div className="mt-12 pt-6 border-t-2 border-slate-900 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">위와 같이 정식 공문을 발송합니다.</div>
                    <div className="text-lg font-bold text-slate-900 mt-1">{selectedDoc.senderName}</div>
                  </div>

                  {/* Red Official Seal Stamp (붉은색 정식 직인 도장 그래픽) */}
                  <div className="relative w-20 h-20 rounded-full border-2 border-rose-600/90 text-rose-600 flex flex-col items-center justify-center p-1 font-serif text-[11px] font-bold text-center leading-tight shadow-sm select-none rotate-[-6deg] bg-rose-50/20">
                    <div className="text-[10px] tracking-wider">대한민국</div>
                    <div className="border-t border-b border-rose-600/70 my-0.5 py-0.5 w-full text-center font-extrabold text-xs">
                      공 식
                    </div>
                    <div className="text-[10px] tracking-wider">직 인</div>
                  </div>
                </div>

                {/* Email Dispatch Audit Log & Status History (공문 하단 발송 로그) */}
                <div className="mt-8 pt-4 border-t border-dashed border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">발송 현황:</span>
                    <span className="font-medium">
                      {selectedDoc.status === '발송완료'
                        ? `이메일 발송 완료 (${selectedDoc.sentAt ? new Date(selectedDoc.sentAt).toLocaleString('ko-KR') : ''})`
                        : '미발송 (초안 검토중)'}
                    </span>
                  </div>

                  {selectedDoc.lastEmailLogs && selectedDoc.lastEmailLogs.length > 0 && (
                    <div className="text-[11px] text-teal-700 font-mono">
                      최근 발송처: {selectedDoc.lastEmailLogs[0].sentTo}
                    </div>
                  )}
                </div>
              </div>
            </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium">선택된 공문이 없습니다. 좌측에서 공문을 선택해 주세요.</p>
            </div>
          )}
        </div>
      </div>

      {/* Direct Email Dispatch Modal */}
      {isEmailModalOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">공문 다이렉트 이메일 발송</h3>
                  <p className="text-xs text-slate-500">
                    문서번호: <span className="font-mono font-semibold text-slate-700">{selectedDoc.docNumber}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEmailModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {emailSuccessMsg ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <h4 className="text-base font-bold text-slate-900">발송 완료</h4>
                <p className="text-xs text-slate-600">{emailSuccessMsg}</p>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-xs">
                {/* To Email with quick selector */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">받는 사람 이메일 (To) *</label>
                    {/* Quick fill from attendees */}
                    <div className="flex items-center gap-1 text-[11px] text-teal-600">
                      <Users className="w-3 h-3" />
                      <span>참석자에서 빠른 채우기:</span>
                      <select
                        onChange={(e) => {
                          if (e.target.value) handleQuickFillEmail(e.target.value);
                        }}
                        className="bg-teal-50 text-teal-800 border border-teal-200 rounded px-1.5 py-0.5 text-[11px]"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          명단 선택
                        </option>
                        {attendees.map((a) => (
                          <option key={a.id} value={a.email}>
                            {a.name} ({a.position} - {a.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <input
                    type="email"
                    value={emailForm.toEmail}
                    onChange={(e) => setEmailForm({ ...emailForm, toEmail: e.target.value })}
                    placeholder="예: head-oia@ugm.ac.id, pastor@jktchurch.org"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-xs font-mono"
                  />
                </div>

                {/* CC Email */}
                <div>
                  <label className="font-bold text-slate-800 block mb-1">참조 이메일 (CC - 선택사항)</label>
                  <input
                    type="text"
                    value={emailForm.ccEmail}
                    onChange={(e) => setEmailForm({ ...emailForm, ccEmail: e.target.value })}
                    placeholder="참조할 담당자 이메일 (쉼표 구분)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-xs font-mono"
                  />
                </div>

                {/* Subject */}
                <div>
                  <label className="font-bold text-slate-800 block mb-1">이메일 제목</label>
                  <input
                    type="text"
                    value={emailForm.subject}
                    onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-xs font-semibold"
                  />
                </div>

                {/* Custom Message / Body */}
                <div>
                  <label className="font-bold text-slate-800 block mb-1">이메일 본문 전달 메시지</label>
                  <textarea
                    rows={4}
                    value={emailForm.customMessage}
                    onChange={(e) => setEmailForm({ ...emailForm, customMessage: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-xs leading-relaxed"
                  />
                </div>

                {/* Attachment options */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-800 block">시스템 자동 연계 첨부 파일:</span>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={emailForm.attachSchedule}
                      onChange={(e) => setEmailForm({ ...emailForm, attachSchedule: e.target.checked })}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>전체 세부 여정 타임테이블 1부 (총 {events.length}개 일정 자동 변환)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={emailForm.attachAttendees}
                      onChange={(e) => setEmailForm({ ...emailForm, attachAttendees: e.target.checked })}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>공식 파견 대표단 명단 및 인적사항 1부 (총 {attendees.length}명)</span>
                  </label>
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  {/* Native Mail Client Mailto Fallback */}
                  <a
                    href={`mailto:${encodeURIComponent(emailForm.toEmail)}?subject=${encodeURIComponent(
                      emailForm.subject
                    )}&body=${encodeURIComponent(
                      `${emailForm.customMessage}\n\n[공문 본문]\n${selectedDoc.content}`
                    )}`}
                    className="text-slate-500 hover:text-slate-800 text-[11px] underline flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    기본 메일 앱으로 열기(mailto)
                  </a>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsEmailModalOpen(false)}
                      className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 font-semibold"
                    >
                      취소
                    </button>
                    <button
                      id="submit-send-email-btn"
                      onClick={handleSendEmailSubmit}
                      disabled={isSendingEmail}
                      className="flex items-center gap-1.5 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                    >
                      {isSendingEmail ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>다이렉트 발송 중...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>지금 다이렉트 발송</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
