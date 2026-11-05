import { useState, useMemo, useEffect, FormEvent } from 'react';
import {
  Handshake,
  Plus,
  Phone,
  Mail,
  DollarSign,
  User,
  Search,
  Filter,
  AlertCircle,
  Building2,
  ArrowLeft,
  Globe,
  Heart,
  Check,
} from 'lucide-react';
import { Vendor, ScheduleEvent, Attendee, Accommodation, Venue } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { formatCurrency } from '../utils/format';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';

interface VendorsViewProps {
  vendors: Vendor[];
  events?: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  onAddVendor: (vendor: Partial<Vendor>) => Promise<void>;
  onUpdateVendor: (id: string, vendor: Partial<Vendor>) => Promise<void>;
  onDeleteVendor: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function VendorsView({
  vendors = [],
  events: _events = [],
  attendees = [],
  accommodations = [],
  venues = [],
  onAddVendor,
  onUpdateVendor,
  onDeleteVendor,
  onDirtyChange,
}: VendorsViewProps) {
  const safeVendors = Array.isArray(vendors) ? vendors : [];

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('전체');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<Vendor['category']>('파송선교사');
  const [formContactPerson, setFormContactPerson] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formContractStatus, setFormContractStatus] = useState<Vendor['contractStatus']>('사역협력확정');
  const [formContractAmount, setFormContractAmount] = useState<number>(0);
  const [formDeliverables, setFormDeliverables] = useState('');
  const [formMemo, setFormMemo] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredVendors = useMemo(() => {
    return safeVendors.filter((v) => {
      if (!v) return false;
      const matchesSearch =
        (v.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.contactPerson || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.phone || '').includes(searchTerm) ||
        (v.deliverables || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.category || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = categoryFilter === '전체' || v.category === categoryFilter;
      const matchesStatus = statusFilter === '전체' || v.contractStatus === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [safeVendors, searchTerm, categoryFilter, statusFilter]);

  // Selected vendor
  const selectedVendor = useMemo(() => {
    return safeVendors.find((v) => v?.id === selectedId) || null;
  }, [safeVendors, selectedId]);

  useEffect(() => {
    if (!isNewMode && filteredVendors.length > 0 && !selectedId) {
      setSelectedId(filteredVendors[0].id);
      loadVendor(filteredVendors[0]);
    }
  }, [filteredVendors, isNewMode, selectedId]);

  function loadVendor(v: Vendor) {
    setSelectedId(v.id);
    setIsNewMode(false);
    setIsEditing(false);
    setFormName(v.name);
    setFormCategory(v.category);
    setFormContactPerson(v.contactPerson);
    setFormPhone(v.phone);
    setFormEmail(v.email);
    setFormContractStatus(v.contractStatus);
    setFormContractAmount(v.contractAmount || 0);
    setFormDeliverables(v.deliverables);
    setFormMemo(v.memo || '');
    setError('');
  }

  const handleStartNew = () => {
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
    setFormName('');
    setFormCategory('파송선교사');
    setFormContactPerson('');
    setFormPhone('');
    setFormEmail('');
    setFormContractStatus('사역협력확정');
    setFormContractAmount(500000);
    setFormDeliverables('');
    setFormMemo('');
    setError('');
    setMobileShowDetail(true);
  };

  const handleSelectVendor = (v: Vendor) => {
    loadVendor(v);
    setMobileShowDetail(true);
  };

  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(formName.trim() || formContactPerson.trim() || formDeliverables.trim() || formMemo.trim());
    }
    if (!isEditing || !selectedVendor) return false;
    return (
      formName !== selectedVendor.name ||
      formCategory !== selectedVendor.category ||
      formContactPerson !== selectedVendor.contactPerson ||
      formPhone !== selectedVendor.phone ||
      formEmail !== selectedVendor.email ||
      formContractStatus !== selectedVendor.contractStatus ||
      formContractAmount !== (selectedVendor.contractAmount || 0) ||
      formDeliverables !== selectedVendor.deliverables ||
      formMemo !== (selectedVendor.memo || '')
    );
  }, [
    isNewMode,
    isEditing,
    selectedVendor,
    formName,
    formCategory,
    formContactPerson,
    formPhone,
    formEmail,
    formContractStatus,
    formContractAmount,
    formDeliverables,
    formMemo,
  ]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const [pendingNav, setPendingNav] = useState<{
    type: 'select' | 'new';
    vendor?: Vendor;
    name: string;
  } | null>(null);

  const handleCardClick = (v: Vendor) => {
    if (!isNewMode && v.id === selectedId) {
      setMobileShowDetail(true);
      return;
    }
    if (isDirty) {
      setPendingNav({
        type: 'select',
        vendor: v,
        name: `'${v.name}' 협력자`,
      });
    } else {
      handleSelectVendor(v);
    }
  };

  const handleNewClick = () => {
    if (isNewMode) return;
    if (isDirty) {
      setPendingNav({
        type: 'new',
        name: '신규 협력 선교사 등록',
      });
    } else {
      handleStartNew();
    }
  };

  const handleConfirmDiscard = () => {
    if (!pendingNav) return;
    if (pendingNav.type === 'select' && pendingNav.vendor) {
      handleSelectVendor(pendingNav.vendor);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingNav) return;
    await handleSave();
    if (pendingNav.type === 'select' && pendingNav.vendor) {
      handleSelectVendor(pendingNav.vendor);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('선교사 또는 협력 기관명을 입력해주세요.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      const payload: Partial<Vendor> = {
        name: formName.trim(),
        category: formCategory,
        contactPerson: formContactPerson.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        contractStatus: formContractStatus,
        contractAmount: Number(formContractAmount) || 0,
        deliverables: formDeliverables.trim(),
        memo: formMemo.trim(),
      };

      if (isNewMode) {
        await onAddVendor(payload);
        showNotification(`'${formName}' 협력 선교사가 등록되었습니다.`);
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateVendor(selectedId, payload);
        showNotification(`'${formName}' 선교사 정보가 수정되었습니다.`);
        setIsEditing(false);
      }
    } catch (err: any) {
      setError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedVendor) return;
    if (window.confirm(`'${selectedVendor.name}' 협력 선교사 정보를 삭제하시겠습니까?`)) {
      await onDeleteVendor(selectedVendor.id);
      showNotification(`'${selectedVendor.name}' 선교사가 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Status Badge Helper - Zero-Pill Minimalist Typography
  const getStatusBadge = (status: Vendor['contractStatus']) => {
    switch (status) {
      case '사역협력확정':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECEEF2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ECEEF2]" />
            사역협력확정
          </span>
        );
      case '요청서검토':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ECEEF2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9BA1AE]" />
            요청서검토
          </span>
        );
      case '사역지원완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#616773]" />
            사역완료
          </span>
        );
      case '후원조율중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#616773]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#353A47]" />
            후원조율중
          </span>
        );
    }
  };

  const totalPartners = vendors.length;
  const confirmedPartners = vendors.filter((v) => v.contractStatus === '사역협력확정').length;
  const totalSupport = vendors.reduce((sum, v) => sum + (v.contractAmount || 0), 0);

  return (
    <div className="space-y-4">
      {/* ViewHeader */}
      <ViewHeader
        id="vendors-view-header"
        icon={Handshake}
        title="협력 선교사 / 현지 동역자 관리"
        badge={`총 ${totalPartners}개처`}
        stats={
          <div className="flex items-center gap-2 text-xs text-[#9BA1AE]">
            <span>협력확정 <strong className="text-[#ECEEF2] font-mono tabular-nums">{confirmedPartners}개처</strong></span>
            <span className="text-[#353A47]">·</span>
            <span>사역 지원비/후원금 <strong className="text-[#ECEEF2] font-mono tabular-nums">₩{formatCurrency(totalSupport)}</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-vendor"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#23262F] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
            title="신규 협력 선교사 등록"
            aria-label="신규 협력 선교사 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-[#23262F] bg-[#111215] space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="선교사명, 단체명, 사역 지원 내용 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#1C1E24] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1 bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
                <Filter className="w-3 h-3 text-[#616773] shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="전체">사역 구분: 전체</option>
                  <option value="파송선교사">파송선교사</option>
                  <option value="현지인목회자">현지인목회자</option>
                  <option value="선교단체/센터">선교단체/센터</option>
                  <option value="현지코디네이터">현지코디네이터</option>
                  <option value="현지통역/스태프">현지통역/스태프</option>
                </select>
              </div>

              <div className="flex items-center gap-1 bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
                <Filter className="w-3 h-3 text-[#616773] shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="전체">협력 상태: 전체</option>
                  <option value="사역협력확정">사역협력확정</option>
                  <option value="요청서검토">요청서검토</option>
                  <option value="후원조율중">후원조율중</option>
                  <option value="사역지원완료">사역지원완료</option>
                </select>
              </div>
            </div>
          </div>

          {/* Vendors List */}
          <div className="divide-y divide-[#23262F] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredVendors.length === 0 ? (
              <div className="p-8 text-center text-[#616773] space-y-3 flex flex-col items-center">
                <Globe className="w-8 h-8 mx-auto text-[#353A47]" />
                <p className="text-xs font-medium text-[#9BA1AE]">검색된 협력 선교사가 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="p-2 rounded-md text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 선교사/동역자 등록하기"
                  aria-label="새 선교사/동역자 등록하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredVendors.map((v) => {
                const isSelected = !isNewMode && selectedId === v.id;

                return (
                  <div
                    key={v.id}
                    onClick={() => handleCardClick(v)}
                    className={`p-3 transition cursor-pointer select-none relative ${
                      isSelected
                        ? 'bg-[#1C1E24] border-l-2 border-[#ECEEF2]'
                        : 'hover:bg-[#1C1E24]/60 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-[#ECEEF2]">{v.name}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#111215] text-[#9BA1AE] border border-[#23262F]">
                            {v.category}
                          </span>
                        </div>
                        <div className="text-xs text-[#9BA1AE] mt-0.5 line-clamp-1">
                          {v.deliverables || '사역 내용 미입력'}
                        </div>
                      </div>

                      <div className="shrink-0">{getStatusBadge(v.contractStatus)}</div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#9BA1AE]">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-[#616773]" />
                        <span>{v.contactPerson || '성명 없음'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#ECEEF2] font-medium font-mono tabular-nums">
                        <DollarSign className="w-3 h-3 text-[#616773]" />
                        <span>₩{formatCurrency(v.contractAmount || 0)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Details & Editor */}
        <div
          className={`flex-1 w-full bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedVendor && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#616773] space-y-3">
              <Handshake className="w-12 h-12 text-[#353A47]" />
              <p className="text-sm font-medium text-[#ECEEF2]">선택된 협력 선교사가 없습니다.</p>
              <button
                type="button"
                onClick={handleStartNew}
                className="p-2 text-xs font-semibold bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] rounded-lg transition cursor-pointer flex items-center justify-center"
                title="신규 선교사/동역자 등록"
                aria-label="신규 선교사/동역자 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-4 sm:p-5 gap-3">
              {saveNotice && (
                <div className="shrink-0 px-3.5 py-1.5 bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {error && (
                <div className="shrink-0 px-3.5 py-1.5 bg-[#1C1E24] border border-[#353A47] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* View / Edit Header */}
              <div className="shrink-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition"
                    title="목록으로 돌아가기"
                    aria-label="목록으로 돌아가기"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#ECEEF2] tracking-tight truncate">
                    {isNewMode ? '신규 협력 선교사 등록' : selectedVendor?.name}
                  </h2>
                </div>

                <UniversalActionGroup
                  mode={isEditing ? 'edit' : 'view'}
                  onToggleMode={() => setIsEditing((prev) => !prev)}
                  editModeLabel="수정"
                  onSave={handleSave}
                  isSaving={isSaving}
                  saveLabel="저장"
                  onDelete={!isNewMode && selectedVendor ? handleDelete : undefined}
                  deleteLabel="삭제"
                  deleteTitle="동역자 삭제"
                />
              </div>

              {isEditing || isNewMode ? (
                /* EDIT FORM */
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-y-auto custom-scrollbar gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3 bg-[#111215] border border-[#23262F] rounded-lg text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">선교사 / 기관명 *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="예: 박정우 파송선교사"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역자 구분</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as Vendor['category'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="파송선교사">파송선교사</option>
                        <option value="현지인목회자">현지인목회자</option>
                        <option value="선교단체/센터">선교단체/센터</option>
                        <option value="현지코디네이터">현지코디네이터</option>
                        <option value="현지통역/스태프">현지통역/스태프</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">협력 상태</label>
                      <select
                        value={formContractStatus}
                        onChange={(e) => setFormContractStatus(e.target.value as Vendor['contractStatus'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="사역협력확정">사역협력확정</option>
                        <option value="요청서검토">요청서검토</option>
                        <option value="후원조율중">후원조율중</option>
                        <option value="사역지원완료">사역지원완료</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">담당자/선교사 성명</label>
                      <input
                        type="text"
                        value={formContactPerson}
                        onChange={(e) => setFormContactPerson(e.target.value)}
                        placeholder="박정우 선교사"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">비상 연락망 (WhatsApp)</label>
                      <input
                        type="text"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="+66-81-234-5678"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">이메일</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="missionary@gmail.com"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역 지원비 / 감사 후원금 (원)</label>
                      <input
                        type="number"
                        value={formContractAmount}
                        onChange={(e) => setFormContractAmount(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">주요 협력 사역 지원 내용</label>
                      <input
                        type="text"
                        value={formDeliverables}
                        onChange={(e) => setFormDeliverables(e.target.value)}
                        placeholder="예: 현지 선교센터 숙소 배정, VBS 현지 어린이 80명 모집, 현지어 통역 연계"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[260px] border border-[#23262F] rounded-lg overflow-hidden bg-[#16181D]">
                    <UniversalRichEditor
                      content={formMemo}
                      onChange={setFormMemo}
                      placeholder={`# 선교사 기도제목 및 동역 메모\n- 사역지 현안: 현지 센터 신축 허가 및 자녀 교육\n- 건강을 위한 중보기도 요청\n\n### 협조 사항\n- [ ] 입국 당일 공항 픽업 시간 동기화\n- [ ] 사역 지원비 환전 영수증 수령`}
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      minHeight="260px"
                    />
                  </div>
                </form>
              ) : (
                /* PREVIEW */
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">사역 구분</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#616773]" />
                        {selectedVendor?.category}
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">선교사 성명</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[#616773]" />
                        {selectedVendor?.contactPerson}
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">사역 지원비</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1 font-mono tabular-nums">
                        <DollarSign className="w-3.5 h-3.5 text-[#616773]" />
                        ₩{formatCurrency(selectedVendor?.contractAmount || 0)}
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">협력 상태</span>
                      <div>{selectedVendor && getStatusBadge(selectedVendor.contractStatus)}</div>
                    </div>
                  </div>

                  <div className="bg-[#1C1E24] p-3 rounded-lg border border-[#23262F] text-xs space-y-1.5">
                    <div className="flex items-center gap-4 text-[#ECEEF2]">
                      {selectedVendor?.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-[#616773]" />
                          <a href={`tel:${selectedVendor.phone}`} className="hover:underline font-mono tabular-nums">
                            {selectedVendor.phone}
                          </a>
                        </div>
                      )}
                      {selectedVendor?.email && (
                        <div className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-[#616773]" />
                          <a href={`mailto:${selectedVendor.email}`} className="hover:underline">
                            {selectedVendor.email}
                          </a>
                        </div>
                      )}
                    </div>

                    {selectedVendor?.deliverables && (
                      <div className="pt-2 border-t border-[#23262F]">
                        <span className="font-semibold text-[#ECEEF2] block mb-0.5">주요 협력 사역 내용:</span>
                        <p className="text-[#9BA1AE]">{selectedVendor.deliverables}</p>
                      </div>
                    )}
                  </div>

                  {/* Prayer Topic & Notes */}
                  <div className="p-4 bg-[#111215] rounded-lg border border-[#23262F] min-h-[200px]">
                    <h3 className="text-xs font-bold text-[#9BA1AE] mb-2 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-[#9BA1AE]" />
                      선교사 기도제목 및 동역 메모
                    </h3>
                    {selectedVendor?.memo ? (
                      <UniversalRichEditor
                        content={selectedVendor.memo}
                        editable={false}
                        attendees={attendees}
                        accommodations={accommodations}
                        venues={venues}
                      />
                    ) : (
                      <p className="text-xs text-[#616773] italic">등록된 선교사 기도제목이 없습니다.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <UnsavedChangesModal
        isOpen={Boolean(pendingNav)}
        targetName={pendingNav?.name || '항목'}
        onStay={() => setPendingNav(null)}
        onDiscard={handleConfirmDiscard}
        onSaveAndProceed={handleSaveAndProceed}
      />
    </div>
  );
}
