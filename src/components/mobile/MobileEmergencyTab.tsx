import { useMemo, useState } from 'react';
import { Copy, MessageCircle, Phone, Search, Users } from 'lucide-react';
import { Attendee, Vendor, Venue, VisionTripProject } from '../../types';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface MobileEmergencyTabProps {
  isAdminFieldView: boolean;
  activeProject: VisionTripProject | null;
  attendees: Attendee[];
  vendors: Vendor[];
  venues: Venue[];
  onCopy: (text: string, label: string) => void;
}

export function MobileEmergencyTab({
  isAdminFieldView,
  activeProject,
  attendees,
  vendors,
  venues,
  onCopy,
}: MobileEmergencyTabProps) {
  const { mask } = useSecurityCamouflage();
  const [memberContactQuery, setMemberContactQuery] = useState('');

  const filteredDirectoryAttendees = useMemo(() => {
    const q = memberContactQuery.trim().toLowerCase();
    const list = (attendees || []).filter(Boolean);
    if (!q) return list;
    return list.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.role || '').toLowerCase().includes(q) ||
        (a.position || '').toLowerCase().includes(q) ||
        (a.phone || '').toLowerCase().includes(q)
    );
  }, [attendees, memberContactQuery]);

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-line">
        <h2 className="text-[20px] font-bold text-ink">
          {isAdminFieldView ? '팀 연락망 & 현지 비상망' : '현지 비상 연락망'}
        </h2>
        <span className="text-[13.5px] font-medium text-ink-secondary">
          {isAdminFieldView
            ? '현장 팀원·협력 선교사·사역지 연락처에 즉시 연결합니다'
            : '위급 상황 발생 시 즉시 연락 바랍니다'}
        </span>
      </div>

      {/* Admin Quick Team Member Contact Directory */}
      {isAdminFieldView && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-extrabold text-accent flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>프로젝트 팀원 연락망 ({attendees.length}명)</span>
            </span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={memberContactQuery}
              onChange={(e) => setMemberContactQuery(e.target.value)}
              placeholder="이름, 직책, 연락처 검색..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-surface border border-line-strong text-[13.5px] text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
            {filteredDirectoryAttendees.length === 0 ? (
              <p className="text-[13px] text-ink-muted py-3 text-center">검색 결과가 없습니다.</p>
            ) : (
              filteredDirectoryAttendees.map((att) => (
                <div
                  key={att.id}
                  className="p-3 rounded-xl bg-surface border border-line flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14.5px] font-bold text-ink truncate">{att.name}</span>
                      <span className="text-[11.5px] font-semibold text-accent shrink-0">
                        {mask(att.position || att.role)}
                      </span>
                    </div>
                    <p className="text-[12.5px] font-mono text-ink-secondary truncate mt-0.5">
                      {att.phone || '연락처 미등록'}
                    </p>
                  </div>
                  {att.phone && (
                    <a
                      href={`tel:${att.phone}`}
                      className="w-10 h-10 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center shrink-0 transition"
                      title={`${att.name} 전화 걸기`}
                      aria-label={`${att.name} 전화 걸기`}
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Leader Emergency Card */}
      {activeProject?.leaderName && (
        <div className="p-4 rounded-xl bg-accent-soft dark:bg-highlight-soft border border-accent-soft-border border-t-2 border-t-accent space-y-2.5 shadow-xs dark:shadow-none">
          <span className="text-[13.5px] font-extrabold text-accent tracking-wide">
            {mask('인솔 단장 / 책임 교역자')}
          </span>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-extrabold text-ink">
                {activeProject.leaderName}
              </h3>
              <p className="text-[14px] font-bold text-ink-secondary font-mono tabular-nums mt-0.5">
                {activeProject.leaderContact}
              </p>
            </div>
            {activeProject.leaderContact && (
              <a
                href={`tel:${activeProject.leaderContact}`}
                className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center transition shrink-0"
                title="단장님께 전화 걸기"
                aria-label="단장님께 전화 걸기"
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Mission Vendors / Missionaries Card */}
      <div className="space-y-3">
        <span className="text-[13.5px] font-extrabold text-accent px-0.5 block">
          {mask('협력 선교사 및 현지 동역자')} ({vendors.length}명)
        </span>
        {vendors.map((vnd) => (
          <div
            key={vnd.id}
            className="p-4 min-h-[60px] rounded-xl bg-surface border border-line flex items-center justify-between gap-2 shadow-xs dark:shadow-none"
          >
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <EditorialCategoryBadge category={vnd.category} />
              <div className="min-w-0">
                <h4 className="text-[15px] font-bold text-ink truncate">
                  {mask(vnd.name)}
                </h4>
                <p className="text-[13.5px] text-ink-secondary font-medium truncate">
                  {mask(vnd.category)}{vnd.contactPerson ? ` · ${vnd.contactPerson}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {vnd.phone && (
                <a
                  href={`https://wa.me/${vnd.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-11 h-11 rounded-xl bg-elevated text-ink-secondary border border-line-strong hover:border-accent hover:text-accent dark:text-ink flex items-center justify-center transition"
                  title="WhatsApp 대화"
                  aria-label="WhatsApp 대화"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              {vnd.phone && (
                <a
                  href={`tel:${vnd.phone}`}
                  className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center transition"
                  title="전화 통화"
                  aria-label="전화 통화"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mission Venues List */}
      <div className="space-y-3 pt-2">
        <span className="text-[13.5px] font-extrabold text-accent px-0.5 block">
          {mask('사역지 및 현지 교회 위치')} ({venues.length}곳)
        </span>
        {venues.map((venue) => (
          <div
            key={venue.id}
            className="p-4 min-h-[60px] rounded-xl bg-surface border border-line space-y-2 shadow-xs dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-[15px] font-bold text-ink">{mask(venue.name)}</h4>
              <button
                type="button"
                onClick={() => onCopy(venue.address, mask('사역지 주소'))}
                className="w-11 h-11 rounded-xl bg-elevated hover:bg-surface-hover-strong text-ink-secondary border border-line-strong dark:text-ink flex items-center justify-center cursor-pointer shrink-0 transition"
                title="주소 복사"
                aria-label="주소 복사"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13.5px] font-medium text-ink-secondary">{mask(venue.address)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
