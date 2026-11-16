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
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { useCamouflage } from '../context/CamouflageContext';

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
  const { mask } = useCamouflage();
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

  // Status Badge Helper - Crisp Editorial Light Typography
  const getStatusBadge = (status: Vendor['contractStatus'], inverted = false) => {
    switch (status) {
      case '사역협력확정':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${
              inverted ? 'text-[#FFFFFF]' : 'text-[#111111]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#38A169]" />
            사역협력확정
          </span>
        );
      case '요청서검토':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              inverted ? 'text-[#FFFFFF]' : 'text-[#111111]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#3182CE]" />
            요청서검토
          </span>
        );
      case '사역지원완료':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              inverted ? 'text-[#CBD5E1]' : 'text-[#555555]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#FFFFFF]' : 'bg-[#111111]'}`} />
            사역완료
          </span>
        );
      case '후원조율중':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              inverted ? 'text-[#CBD5E1]' : 'text-[#555555]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#DD6B20]" />
            후원조율중
          </span>
        );
    }
  };

  const totalPartners = vendors.length;
  const confirmedPartners = vendors.filter((v) => v.contractStatus === '사역협력확정').length;
  const totalSupport = vendors.reduce((sum, v) => sum + (v.contractAmount || 0), 0);

  return (
    <div className="space-y-8">
      {/* ViewHeader */}
      <ViewHeader
        id="vendors-view-header"
        icon={Handshake}
        title={mask('협력 선교사 / 현지 동역자 관리')}
        badge={`총 ${totalPartners}개처`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-[#555555]">
            <span>
              협력확정{' '}
              <strong className="text-[#111111] font-extrabold font-mono tabular-nums">
                {confirmedPartners}개처
              </strong>
            </span>
            <span className="text-[#CBD5E1]">|</span>
            <span>
              {mask('사역 지원비/후원금')}{' '}
              <strong className="text-[#111111] font-extrabold font-mono tabular-nums">
                ₩{formatCurrency(totalSupport)}
              </strong>
            </span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-vendor"
            onClick={handleNewClick}
            className="w-9 h-9 rounded-md text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center"
            title={mask('신규 협력 선교사 등록')}
            aria-label={mask('신규 협력 선교사 등록')}
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[400px] lg:shrink-0 bg-[#FFFFFF] rounded-lg border border-[#E2E8F0] border-t-2 border-t-[#111111] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E2E8F0] bg-[#F8F9FA] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#555555] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={mask('선교사명, 단체명, 사역 지원 내용 검색...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] focus:outline-hidden focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <div className="flex items-center gap-1.5 bg-[#FFFFFF] px-2.5 py-2 rounded-md border border-[#CBD5E1]">
                <Filter className="w-3.5 h-3.5 text-[#555555] shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-medium text-[#111111] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체">{mask('사역 구분')}: 전체</option>
                  <option value="파송선교사">{mask('파송선교사')}</option>
                  <option value="현지인목회자">{mask('현지인목회자')}</option>
                  <option value="선교단체/센터">{mask('선교단체/센터')}</option>
                  <option value="현지코디네이터">현지코디네이터</option>
                  <option value="현지통역/스태프">현지통역/스태프</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-[#FFFFFF] px-2.5 py-2 rounded-md border border-[#CBD5E1]">
                <Filter className="w-3.5 h-3.5 text-[#555555] shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-medium text-[#111111] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체">협력 상태: 전체</option>
                  <option value="사역협력확정">{mask('사역협력확정')}</option>
                  <option value="요청서검토">요청서검토</option>
                  <option value="후원조율중">후원조율중</option>
                  <option value="사역지원완료">{mask('사역지원완료')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Vendors List */}
          <div className="flex flex-col divide-y divide-[#E2E8F0] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredVendors.length === 0 ? (
              <div className="p-10 text-center text-[#555555] space-y-3 flex flex-col items-center">
                <Globe className="w-9 h-9 mx-auto text-[#CBD5E1]" />
                <p className="text-[15px] font-semibold text-[#555555]">검색된 협력 선교사가 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="w-9 h-9 rounded-md text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 선교사/동역자 등록하기"
                  aria-label="새 선교사/동역자 등록하기"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                </button>
              </div>
            ) : (
              filteredVendors.map((v) => {
                const isSelected = !isNewMode && selectedId === v.id;

                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleCardClick(v)}
                    className={`w-full min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center ${
                      isSelected
                        ? 'bg-[#111111] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <EditorialCategoryBadge category={v.category} />
                        <span
                          className={`font-bold text-[15px] truncate ${
                            isSelected ? 'text-[#FFFFFF]' : 'text-[#111111]'
                          }`}
                          title={mask(v.name)}
                        >
                          {mask(v.name)}
                        </span>
                        <span
                          className={`text-[13px] font-medium shrink-0 hidden sm:inline ${
                            isSelected ? 'text-[#CBD5E1]' : 'text-[#555555]'
                          }`}
                        >
                          · {mask(v.category)}
                        </span>
                      </div>

                      <div className="shrink-0">{getStatusBadge(v.contractStatus, isSelected)}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Details & Editor */}
        <div
          className={`flex-1 w-full bg-[#FFFFFF] rounded-lg border border-[#E2E8F0] border-t-2 border-t-[#111111] flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedVendor && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#555555] space-y-3">
              <Handshake className="w-12 h-12 text-[#CBD5E1]" />
              <p className="text-[15px] font-bold text-[#111111]">선택된 협력 선교사가 없습니다.</p>
              <button
                type="button"
                onClick={handleStartNew}
                className="w-10 h-10 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] rounded-md transition cursor-pointer flex items-center justify-center"
                title="신규 선교사/동역자 등록"
                aria-label="신규 선교사/동역자 등록"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
              {saveNotice && (
                <div className="shrink-0 px-4 py-3 bg-[#FFE600] border border-[#111111] text-[#111111] text-[14px] font-bold rounded-md flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#111111] shrink-0 stroke-[2.5]" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {error && (
                <div className="shrink-0 px-4 py-3 bg-[#FFF5F5] border border-[#E53E3E] text-[#111111] text-[14px] font-semibold rounded-md flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#E53E3E] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* View / Edit Header */}
              <div className="shrink-0 flex items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden p-2 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] transition cursor-pointer"
                    title="목록으로 돌아가기"
                    aria-label="목록으로 돌아가기"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-3 truncate">
                    {!isNewMode && selectedVendor && (
                      <EditorialCategoryBadge category={selectedVendor.category} />
                    )}
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#111111] tracking-tight truncate">
                      {isNewMode ? mask('신규 협력 선교사 등록') : mask(selectedVendor?.name)}
                    </h2>
                    {!isNewMode && selectedVendor && (
                      <div className="shrink-0">{getStatusBadge(selectedVendor.contractStatus)}</div>
                    )}
                  </div>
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
                  deleteTitle={mask('동역자 삭제')}
                />
              </div>

              {isEditing || isNewMode ? (
                /* EDIT FORM */
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-y-auto custom-scrollbar gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6 bg-[#F8F9FA] border border-[#E2E8F0] rounded-md text-[15px]">
                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">
                        {mask('선교사 / 기관명')} <span className="text-[#E53E3E]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder={mask('예: 박정우 파송선교사')}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] text-[15px] focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">{mask('사역자 구분')}</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as Vendor['category'])}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] focus:outline-hidden focus:border-[#111111] cursor-pointer"
                      >
                        <option value="파송선교사">{mask('파송선교사')}</option>
                        <option value="현지인목회자">{mask('현지인목회자')}</option>
                        <option value="선교단체/센터">{mask('선교단체/센터')}</option>
                        <option value="현지코디네이터">현지코디네이터</option>
                        <option value="현지통역/스태프">현지통역/스태프</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">협력 상태</label>
                      <select
                        value={formContractStatus}
                        onChange={(e) => setFormContractStatus(e.target.value as Vendor['contractStatus'])}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] focus:outline-hidden focus:border-[#111111] cursor-pointer"
                      >
                        <option value="사역협력확정">{mask('사역협력확정')}</option>
                        <option value="요청서검토">요청서검토</option>
                        <option value="후원조율중">후원조율중</option>
                        <option value="사역지원완료">{mask('사역지원완료')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">{mask('담당자/선교사 성명')}</label>
                      <input
                        type="text"
                        value={formContactPerson}
                        onChange={(e) => setFormContactPerson(e.target.value)}
                        placeholder={mask('박정우 선교사')}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] text-[15px] focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">비상 연락망 (WhatsApp)</label>
                      <input
                        type="text"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="+66-81-234-5678"
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">이메일</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="missionary@gmail.com"
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] text-[15px] focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">{mask('사역 지원비 / 감사 후원금 (원)')}</label>
                      <input
                        type="number"
                        value={formContractAmount}
                        onChange={(e) => setFormContractAmount(Number(e.target.value))}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[13px] font-bold text-[#555555] mb-1.5">{mask('주요 협력 사역 지원 내용')}</label>
                      <input
                        type="text"
                        value={formDeliverables}
                        onChange={(e) => setFormDeliverables(e.target.value)}
                        placeholder={mask('예: 현지 선교센터 숙소 배정, VBS 현지 어린이 80명 모집, 현지어 통역 연계')}
                        className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] placeholder-[#718096] text-[15px] focus:outline-hidden focus:border-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[260px] border border-[#CBD5E1] rounded-md overflow-hidden bg-[#FFFFFF]">
                    <UniversalRichEditor
                      content={formMemo}
                      onChange={setFormMemo}
                      placeholder={mask(`# 선교사 기도제목 및 동역 메모\n- 사역지 현안: 현지 센터 신축 허가 및 자녀 교육\n- 건강을 위한 중보기도 요청\n\n### 협조 사항\n- [ ] 입국 당일 공항 픽업 시간 동기화\n- [ ] 사역 지원비 환전 영수증 수령`)}
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      minHeight="260px"
                    />
                  </div>
                </form>
              ) : (
                /* PREVIEW */
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[15px]">
                    <div className="bg-[#F8F9FA] p-4 rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111]">
                      <span className="text-[#555555] block text-[13px] font-bold mb-1.5">{mask('사역 구분')}</span>
                      <span className="font-extrabold text-[#111111] flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-[#555555]" />
                        {mask(selectedVendor?.category)}
                      </span>
                    </div>

                    <div className="bg-[#F8F9FA] p-4 rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111]">
                      <span className="text-[#555555] block text-[13px] font-bold mb-1.5">{mask('선교사 성명')}</span>
                      <span className="font-extrabold text-[#111111] flex items-center gap-1.5">
                        <User className="w-4 h-4 text-[#555555]" />
                        {mask(selectedVendor?.contactPerson)}
                      </span>
                    </div>

                    <div className="bg-[#F8F9FA] p-4 rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111]">
                      <span className="text-[#555555] block text-[13px] font-bold mb-1.5">{mask('사역 지원비')}</span>
                      <span className="font-extrabold text-[#111111] flex items-center gap-1.5 font-mono tabular-nums">
                        <DollarSign className="w-4 h-4 text-[#555555]" />
                        ₩{formatCurrency(selectedVendor?.contractAmount || 0)}
                      </span>
                    </div>

                    <div className="bg-[#F8F9FA] p-4 rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111]">
                      <span className="text-[#555555] block text-[13px] font-bold mb-1.5">협력 상태</span>
                      <div className="pt-0.5">{selectedVendor && getStatusBadge(selectedVendor.contractStatus)}</div>
                    </div>
                  </div>

                  <div className="bg-[#F8F9FA] p-6 rounded-md border border-[#E2E8F0] text-[15px] space-y-3">
                    <div className="flex flex-wrap items-center gap-5 text-[#111111]">
                      {selectedVendor?.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-4 h-4 text-[#555555]" />
                          <a href={`tel:${selectedVendor.phone}`} className="hover:underline font-mono tabular-nums font-semibold">
                            {selectedVendor.phone}
                          </a>
                        </div>
                      )}
                      {selectedVendor?.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-4 h-4 text-[#555555]" />
                          <a href={`mailto:${selectedVendor.email}`} className="hover:underline font-medium">
                            {selectedVendor.email}
                          </a>
                        </div>
                      )}
                    </div>

                    {selectedVendor?.deliverables && (
                      <div className="pt-3 border-t border-[#E2E8F0]">
                        <span className="font-bold text-[#111111] block mb-1.5 text-[14px]">{mask('주요 협력 사역 내용')}:</span>
                        <p className="text-[#333333] leading-relaxed">{mask(selectedVendor.deliverables)}</p>
                      </div>
                    )}
                  </div>

                  {/* Prayer Topic & Notes */}
                  <div className="p-6 bg-[#FFFFFF] rounded-md border border-[#E2E8F0] border-t-2 border-t-[#111111] min-h-[200px]">
                    <h3 className="text-[14px] font-extrabold text-[#111111] mb-4 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#E2E8F0]">
                      <Heart className="w-4 h-4 text-[#E53E3E]" />
                      {mask('선교사 기도제목 및 동역 메모')}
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
                      <p className="text-[15px] text-[#555555] italic">등록된 선교사 기도제목이 없습니다.</p>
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
