import { useMemo } from 'react';
import {
  BookOpen,
  Printer,
  X,
  Calendar,
  Users,
  Bed,
  Car,
  MapPin,
  Handshake,
  CheckSquare,
  Phone,
} from 'lucide-react';
import {
  VisionTripProject,
  ScheduleEvent,
  Attendee,
  Task,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
} from '../types';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import {
  formatDateRangeDot,
  getEffectiveProjectStatus,
} from '../utils/projectShowcase';

interface TripHandbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: VisionTripProject | null;
  events: ScheduleEvent[];
  attendees: Attendee[];
  tasks: Task[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues?: Venue[];
  vendors?: Vendor[];
}

export function TripHandbookModal({
  isOpen,
  onClose,
  project,
  events = [],
  attendees = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
}: TripHandbookModalProps) {
  const { mask } = useSecurityCamouflage();

  const groupedEvents = useMemo(() => {
    const sorted = [...events]
      .filter(Boolean)
      .sort((a, b) => {
        const d = (a.date || '').localeCompare(b.date || '');
        if (d !== 0) return d;
        return (a.startTime || '').localeCompare(b.startTime || '');
      });

    const map = new Map<string, ScheduleEvent[]>();
    for (const evt of sorted) {
      const key = evt.date || '미정';
      const list = map.get(key) || [];
      list.push(evt);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [events]);

  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t?.status === '완료').length,
    [tasks]
  );

  if (!project) return null;

  const statusLabel = getEffectiveProjectStatus(project);
  const dateRangeText =
    project.startDate && project.endDate
      ? formatDateRangeDot(project.startDate, project.endDate)
      : '일정 미정';

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      icon={<BookOpen className="w-4 h-4" />}
      title={mask('출국용 비전트립 핸드북 요약')}
      subtitle={`${mask(project.name)} · ${dateRangeText}`}
      footerActions={
        <div className="flex items-center gap-2 ml-auto no-print">
          <ModalIconActionButton
            variant="secondary"
            onClick={onClose}
            icon={<X className="w-4 h-4" />}
            label="닫기"
          />
          <ModalIconActionButton
            variant="primary"
            onClick={handlePrint}
            icon={<Printer className="w-4 h-4" />}
            label="핸드북 인쇄 및 PDF 저장"
          />
        </div>
      }
    >
      <div id="vita-trip-handbook-print" className="space-y-6 text-ink">
        {/* 1. Overview Banner */}
        <section className="rounded-lg border border-line bg-elevated/60 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[18px] sm:text-[20px] font-bold tracking-tight text-ink">
                  {mask(project.name)}
                </h3>
                <span className="px-2 py-0.5 rounded-[4px] bg-surface border border-line-strong text-[11.5px] font-semibold text-ink-secondary">
                  {statusLabel}
                </span>
              </div>
              <p className="text-[13px] text-ink-secondary">
                {[mask(project.country || ''), mask(project.destination || ''), dateRangeText]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            {(project.leaderName || project.leaderContact) && (
              <div className="text-[12.5px] text-ink-secondary bg-surface border border-line rounded-[6px] px-3 py-2 shrink-0 space-y-0.5">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-accent" />
                  <span>{mask(`인솔: ${project.leaderName || '미지정'}`)}</span>
                </p>
                {project.leaderContact && (
                  <p className="font-mono tabular-nums text-[12px] text-ink-muted">
                    {project.leaderContact}
                  </p>
                )}
              </div>
            )}
          </div>

          {project.theme && (
            <p className="text-[13px] text-ink-secondary border-t border-line pt-2.5">
              <span className="font-semibold text-ink">주제: </span>
              {mask(project.theme)}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="rounded-[6px] bg-surface border border-line px-3 py-2">
              <span className="text-[11px] text-ink-muted block">사역 일정</span>
              <span className="text-[15px] font-bold font-mono tabular-nums text-ink">
                {events.length}건
              </span>
            </div>
            <div className="rounded-[6px] bg-surface border border-line px-3 py-2">
              <span className="text-[11px] text-ink-muted block">선교 팀원</span>
              <span className="text-[15px] font-bold font-mono tabular-nums text-ink">
                {attendees.length}명
              </span>
            </div>
            <div className="rounded-[6px] bg-surface border border-line px-3 py-2">
              <span className="text-[11px] text-ink-muted block">숙소 · 차량</span>
              <span className="text-[15px] font-bold font-mono tabular-nums text-ink">
                {accommodations.length} · {vehicles.length}
              </span>
            </div>
            <div className="rounded-[6px] bg-surface border border-line px-3 py-2">
              <span className="text-[11px] text-ink-muted block">준비 과제</span>
              <span className="text-[15px] font-bold font-mono tabular-nums text-ink">
                {completedTasksCount}/{tasks.length}
              </span>
            </div>
          </div>
        </section>

        {/* 2. Daily Schedule */}
        <section className="space-y-2.5">
          <h4 className="text-[14.5px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
            <Calendar className="w-4 h-4 text-accent" />
            <span>{mask('일자별 사역 일정표')}</span>
          </h4>
          {groupedEvents.length === 0 ? (
            <p className="text-[13px] text-ink-muted py-2">등록된 일정이 없습니다.</p>
          ) : (
            <div className="space-y-3">
              {groupedEvents.map(([date, dayEvents]) => (
                <div key={date} className="rounded-[6px] border border-line overflow-hidden">
                  <div className="bg-sub px-3.5 py-1.5 text-[12.5px] font-bold font-mono tabular-nums text-ink border-b border-line">
                    {date}
                  </div>
                  <div className="divide-y divide-line bg-surface">
                    {dayEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13px]"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="font-mono tabular-nums text-[12px] text-ink-muted shrink-0 w-[92px]">
                            {evt.startTime || '종일'}
                            {evt.endTime ? `–${evt.endTime}` : ''}
                          </span>
                          <span className="font-semibold text-ink break-keep">
                            {mask(evt.title)}
                          </span>
                        </div>
                        {evt.location && (
                          <span className="text-[12px] text-ink-secondary sm:text-right shrink-0 pl-[102px] sm:pl-0">
                            {mask(evt.location)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Team Directory & Emergency Contacts */}
        <section className="space-y-2.5">
          <h4 className="text-[14.5px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
            <Users className="w-4 h-4 text-accent" />
            <span>{mask('선교 팀원 및 비상연락망')}</span>
          </h4>
          {attendees.length === 0 ? (
            <p className="text-[13px] text-ink-muted py-2">등록된 팀원이 없습니다.</p>
          ) : (
            <div className="overflow-x-auto rounded-[6px] border border-line">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-sub border-b border-line text-ink-secondary">
                  <tr>
                    <th className="py-2 px-3 font-semibold">성명</th>
                    <th className="py-2 px-3 font-semibold">역할</th>
                    <th className="py-2 px-3 font-semibold">소속</th>
                    <th className="py-2 px-3 font-semibold">연락처</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                  {attendees.map((att) => (
                    <tr key={att.id}>
                      <td className="py-2 px-3 font-semibold text-ink whitespace-nowrap">
                        {att.name}
                      </td>
                      <td className="py-2 px-3 text-ink-secondary whitespace-nowrap">
                        {mask(att.role || '-')}
                      </td>
                      <td className="py-2 px-3 text-ink-secondary">
                        {mask(att.organization || '-')}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-ink-secondary whitespace-nowrap">
                        {att.phone || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 4. Lodging & Vehicles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="space-y-2">
            <h4 className="text-[14px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
              <Bed className="w-4 h-4 text-accent" />
              <span>숙소 정보</span>
            </h4>
            {accommodations.length === 0 ? (
              <p className="text-[12.5px] text-ink-muted">등록된 숙소가 없습니다.</p>
            ) : (
              <ul className="space-y-1.5 text-[12.5px]">
                {accommodations.map((acc) => (
                  <li
                    key={acc.id}
                    className="rounded-[6px] border border-line bg-surface px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink truncate">
                        {mask(acc.name)}
                        {acc.roomNumber ? ` (${acc.roomNumber})` : ''}
                      </p>
                      <p className="text-[11.5px] text-ink-muted truncate">
                        {mask(acc.roomType || acc.status || '')}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-2">
            <h4 className="text-[14px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
              <Car className="w-4 h-4 text-accent" />
              <span>차량 배차</span>
            </h4>
            {vehicles.length === 0 ? (
              <p className="text-[12.5px] text-ink-muted">등록된 차량이 없습니다.</p>
            ) : (
              <ul className="space-y-1.5 text-[12.5px]">
                {vehicles.map((veh) => (
                  <li
                    key={veh.id}
                    className="rounded-[6px] border border-line bg-surface px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink truncate">{mask(veh.name)}</p>
                      <p className="text-[11.5px] text-ink-muted truncate">
                        {veh.driverName || '기사 미정'}
                        {veh.driverContact ? ` · ${veh.driverContact}` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* 5. Venues & Vendors (optional when available) */}
        {(venues.length > 0 || vendors.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {venues.length > 0 && (
              <section className="space-y-2">
                <h4 className="text-[14px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
                  <MapPin className="w-4 h-4 text-accent" />
                  <span>{mask('예배·사역지')}</span>
                </h4>
                <ul className="space-y-1.5 text-[12.5px]">
                  {venues.map((v) => (
                    <li
                      key={v.id}
                      className="rounded-[6px] border border-line bg-surface px-3 py-2"
                    >
                      <p className="font-semibold text-ink truncate">{mask(v.name)}</p>
                      <p className="text-[11.5px] text-ink-muted truncate">
                        {[mask(v.facilityType || ''), mask(v.managerName || '')]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {vendors.length > 0 && (
              <section className="space-y-2">
                <h4 className="text-[14px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
                  <Handshake className="w-4 h-4 text-accent" />
                  <span>{mask('현지 협력처')}</span>
                </h4>
                <ul className="space-y-1.5 text-[12.5px]">
                  {vendors.map((vnd) => (
                    <li
                      key={vnd.id}
                      className="rounded-[6px] border border-line bg-surface px-3 py-2"
                    >
                      <p className="font-semibold text-ink truncate">{mask(vnd.name)}</p>
                      <p className="text-[11.5px] text-ink-muted truncate">
                        {[mask(vnd.category || ''), mask(vnd.contactPerson || ''), vnd.phone || '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* 6. Preparation Checklist */}
        {tasks.length > 0 && (
          <section className="space-y-2">
            <h4 className="text-[14px] font-bold text-ink flex items-center gap-2 pb-1.5 border-b border-line">
              <CheckSquare className="w-4 h-4 text-accent" />
              <span>출국 전 준비 과제 ({completedTasksCount}/{tasks.length})</span>
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[12.5px]">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="rounded-[6px] border border-line bg-surface px-3 py-1.5 flex items-center justify-between gap-2"
                >
                  <span
                    className={`truncate ${
                      task.status === '완료' ? 'line-through text-ink-muted' : 'text-ink font-medium'
                    }`}
                  >
                    {task.status === '완료' ? '☑ ' : '☐ '}
                    {mask(task.title)}
                  </span>
                  {task.assignee && (
                    <span className="text-[11px] text-ink-muted shrink-0">
                      {task.assignee}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-[11.5px] text-ink-muted pt-3 border-t border-line text-center">
          케이웨이브 미션 선교지원실 · 비전트립 ViTA 현장 핸드북 요약본
        </p>
      </div>
    </BaseModal>
  );
}
