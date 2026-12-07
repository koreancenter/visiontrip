import { useState, useMemo } from 'react';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Users,
  Bed,
  Car,
  MapPin,
  CheckSquare,
  Wallet,
  FileText,
  ArrowRight,
  Shield,
  KeyRound,
} from 'lucide-react';
import { MainTabType, MultiProjectCalendarEntry, VisionTripProject } from '../types';
import { ProjectWithStats } from '../services/api';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { useFieldPower } from '../context/FieldPowerContext';
import { ViTAMultiProjectCalendar } from './ViTAMultiProjectCalendar';
import { IntroPageId } from './ViTAFooter';
import {
  SHOWCASE_IMAGES,
  getProjectShowcaseImage,
  getProjectColor,
  formatDateDot,
  formatDateRangeDot,
  computeDDay,
} from '../utils/projectShowcase';

interface ViTALandingViewProps {
  allProjectsCalendar: MultiProjectCalendarEntry[];
  projects: ProjectWithStats[];
  activeProject: ProjectWithStats | VisionTripProject | null;
  activeProjectId: string;
  onActivateProject: (projectId: string) => Promise<void>;
  onNavigateTab: (tab: MainTabType) => void;
  onTriggerCreateProject: () => void;
  onOpenJoinProject?: () => void;
  onOpenIntro: (page?: IntroPageId) => void;
  canManageProjects?: boolean;
  canJoinViaCode?: boolean;
}

interface BriefingSlide {
  id: string;
  kicker: string;
  title: string;
  description: string;
  ctaLabel: string;
  action: () => void;
}

export function ViTALandingView({
  allProjectsCalendar,
  projects,
  activeProjectId,
  onActivateProject,
  onNavigateTab,
  onTriggerCreateProject,
  onOpenJoinProject,
  onOpenIntro,
  canManageProjects = false,
  canJoinViaCode = false,
}: ViTALandingViewProps) {
  const { mask, isCamouflage, toggleCamouflage } = useSecurityCamouflage();
  const { isDataSaverActive: saveDataMode } = useFieldPower();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [briefingIndex, setBriefingIndex] = useState(0);

  // Normalize entries so even if calendar endpoint hasn't loaded yet, projects list still works
  const normalizedEntries = useMemo<MultiProjectCalendarEntry[]>(() => {
    if (allProjectsCalendar && allProjectsCalendar.length > 0) {
      return allProjectsCalendar;
    }
    return (projects || []).map((p) => ({
      project: p,
      events: [],
    }));
  }, [allProjectsCalendar, projects]);

  const handleSelectProjectAndNavigate = async (projectId: string, tab: MainTabType) => {
    if (projectId && projectId !== activeProjectId) {
      await onActivateProject(projectId);
    }
    onNavigateTab(tab);
  };

  // Top 4 showcase items (up to 4 projects, or projects + Create New slot)
  const topShowcaseProjects = useMemo(() => normalizedEntries.slice(0, 4), [normalizedEntries]);

  // Cross-project chronological feed of upcoming/recent events
  const crossProjectEvents = useMemo(() => {
    const items: {
      id: string;
      projectId: string;
      country: string;
      title: string;
      date: string;
      colorDot: string;
    }[] = [];

    normalizedEntries.forEach((entry, idx) => {
      const color = getProjectColor(idx);
      (entry.events || []).forEach((evt) => {
        if (!evt || !evt.date) return;
        items.push({
          id: `${entry.project.id}-${evt.id}`,
          projectId: entry.project.id,
          country: entry.project.country || entry.project.name.slice(0, 6),
          title: evt.title,
          date: evt.date,
          colorDot: color.dot,
        });
      });
    });

    return items
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [normalizedEntries]);

  // Briefing carousel slides (Column 3 in bottom editorial row)
  const briefings: BriefingSlide[] = useMemo(
    () => [
      {
        id: 'brief-calendar',
        kicker: '다중 프로젝트 일정 통합',
        title: `${normalizedEntries.length}개 비전트립 캘린더 동시 관제`,
        description:
          '각 프로젝트의 파견 기간과 세부 사역 일정이 색상별 점(•)으로 통합 표시되어 팀 간 일정 조율이 한눈에 가능합니다.',
        ctaLabel: '일정표 상세 보기',
        action: () => onNavigateTab('schedule'),
      },
      {
        id: 'brief-camouflage',
        kicker: '현장 보안 · 용어 마스킹',
        title: isCamouflage ? '보안 마스킹 모드 작동 중' : '보안 취약 지역 대외 용어 전환 (Alt+C)',
        description:
          '현지 출입국 및 공공 장소에서 민감한 선교 용어를 문화교류·교육 캠프 용어로 즉시 마스킹하여 팀원 안전을 보호합니다.',
        ctaLabel: isCamouflage ? '일반 모드로 복귀' : '보안 모드 체험하기',
        action: () => toggleCamouflage(),
      },
      {
        id: 'brief-offline',
        kicker: '오프라인 퍼스트 PWA · 안내 센터',
        title: '현지 네트워크 단절 시에도 100% 작동',
        description:
          '로컬 IndexedDB 캐싱과 동기화 대기열(Outbox)을 통해 와이파이가 없는 오지 사역지에서도 일정·연락처·공문을 열람할 수 있습니다.',
        ctaLabel: '오프라인 · 보안 안내',
        action: () => onOpenIntro('overview'),
      },
    ],
    [normalizedEntries.length, isCamouflage, onNavigateTab, toggleCamouflage, onOpenIntro]
  );

  const activeBriefing = briefings[briefingIndex % briefings.length];

  const quickStripLinks = [
    { id: 'q-attendees', label: mask('팀원 명단'), icon: Users, action: () => onNavigateTab('attendees') },
    { id: 'q-acc', label: mask('숙소 배정'), icon: Bed, action: () => onNavigateTab('accommodations') },
    { id: 'q-veh', label: mask('차량 배차'), icon: Car, action: () => onNavigateTab('vehicles') },
    { id: 'q-venue', label: mask('사역지 안내'), icon: MapPin, action: () => onNavigateTab('venues') },
    { id: 'q-task', label: mask('준비 과제'), icon: CheckSquare, action: () => onNavigateTab('tasks') },
    { id: 'q-budget', label: mask('선교 재정'), icon: Wallet, action: () => onNavigateTab('budget') },
  ];

  return (
    <div className="w-full bg-transparent text-ink">
      {canJoinViaCode && onOpenJoinProject && (
        <section
          aria-label="참여 코드로 프로젝트 합류"
          className="w-full border-b border-line bg-elevated"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[13.5px] text-ink-secondary">
              <KeyRound className="w-4 h-4 text-accent shrink-0" />
              <span>
                소속된 프로젝트{' '}
                <strong className="font-mono text-ink">{normalizedEntries.length}개</strong>를 열람 중입니다. 다른 비전트립에 합류하려면 초대 참여 코드를 입력하세요.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenJoinProject}
              className="px-4 py-2 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>+ 참여 코드로 프로젝트 합류</span>
            </button>
          </div>
        </section>
      )}
      {/* SECTION 1: Top 4-Column Featured Showcase Strip */}
      <section aria-label={mask('주요 비전트립 프로젝트 쇼케이스')} className="w-full border-b border-line">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-x border-line divide-y sm:divide-y-0 sm:divide-x divide-line">
            {topShowcaseProjects.map((entry, idx) => {
              const { project } = entry;
              const imgSrc = getProjectShowcaseImage(project, idx);
              const color = getProjectColor(idx);
              const dday = computeDDay(project.startDate, project.endDate, project.status);
              const isFailed = failedImages[`hero-${project.id}`];

              return (
                <article
                  key={`hero-${project.id}`}
                  className="group flex flex-col justify-between bg-white hover:bg-[#F8FAFC] dark:bg-surface dark:hover:bg-surface-hover transition"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectProjectAndNavigate(project.id, 'dashboard')}
                    className="w-full text-left cursor-pointer flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <div className="relative w-full aspect-[4/5] bg-[#F1F5F9] dark:bg-canvas overflow-hidden">
                      {!isFailed && !saveDataMode ? (
                        <img
                          src={imgSrc}
                          alt={mask(project.name)}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((prev) => ({ ...prev, [`hero-${project.id}`]: true }))}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-b from-sub to-line dark:from-surface dark:to-elevated flex flex-col items-center justify-center p-6 text-center text-ink">
                          <Calendar className="w-8 h-8 text-accent mb-3" />
                          <span className="text-[16px] font-bold">{mask(project.country)}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between transition">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-ink-secondary mb-2">
                          <span className="inline-flex items-center gap-1.5 text-ink">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: color.dot }}
                              aria-hidden="true"
                            />
                            <span>{mask(project.country)}</span>
                            <span aria-hidden="true" className="text-ink-muted">·</span>
                            <span className="text-ink-secondary">{project.status}</span>
                          </span>
                          <span className="font-mono font-extrabold text-highlight tabular-nums">
                            {dday.label}
                          </span>
                        </div>

                        <h2 className="text-[18px] font-extrabold tracking-tight text-ink leading-snug line-clamp-2 break-keep group-hover:underline decoration-accent underline-offset-4">
                          {mask(project.name)}
                        </h2>
                      </div>

                      <div className="mt-4 pt-3 border-t border-line text-[13px] text-ink-secondary space-y-0.5 tabular-nums">
                        <p className="font-semibold text-ink">
                          {formatDateRangeDot(project.startDate, project.endDate)}
                        </p>
                        <p className="truncate text-ink-muted">{mask(project.destination)}</p>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}

            {/* Fill 4th Showcase Slot if fewer than 4 projects exist */}
            {topShowcaseProjects.length < 4 && (
              <article className="group flex flex-col justify-between bg-white hover:bg-[#F8FAFC] dark:bg-surface dark:hover:bg-surface-hover transition">
                <button
                  type="button"
                  onClick={
                    canManageProjects
                      ? onTriggerCreateProject
                      : canJoinViaCode && onOpenJoinProject
                      ? onOpenJoinProject
                      : () => onNavigateTab('dashboard')
                  }
                  className="w-full text-left cursor-pointer flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <div className="relative w-full aspect-[4/5] bg-[#F1F5F9] dark:bg-canvas overflow-hidden">
                    {!failedImages['hero-create'] && !saveDataMode ? (
                      <img
                        src={SHOWCASE_IMAGES.outreach}
                        alt={
                          canManageProjects
                            ? mask('신규 비전트립 프로젝트 등록')
                            : canJoinViaCode
                            ? mask('참여 코드로 프로젝트 합류')
                            : mask('활성 프로젝트 대시보드 열기')
                        }
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, 'hero-create': true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-b from-sub to-line dark:from-surface dark:to-elevated flex items-center justify-center">
                        {canManageProjects ? (
                          <Plus className="w-10 h-10 text-accent" />
                        ) : canJoinViaCode ? (
                          <KeyRound className="w-10 h-10 text-accent" />
                        ) : (
                          <ArrowRight className="w-10 h-10 text-accent" />
                        )}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/25 to-transparent flex items-end p-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-white text-ink dark:bg-accent dark:text-accent-ink text-[13px] font-extrabold shadow-xs">
                        {canManageProjects ? (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>{mask('새 프로젝트 추가')}</span>
                          </>
                        ) : canJoinViaCode ? (
                          <>
                            <KeyRound className="w-4 h-4" />
                            <span>+ 참여 코드로 프로젝트 합류</span>
                          </>
                        ) : (
                          <>
                            <ArrowRight className="w-4 h-4" />
                            <span>{mask('대시보드 열기')}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[13px] font-bold text-accent mb-2">
                        {canManageProjects
                          ? mask('신규 사역 기획 · 다중 트립 관리')
                          : canJoinViaCode
                          ? mask('초대 코드 기반 프로젝트 합류')
                          : mask('통합 운영 현황 · 실시간 대시보드')}
                      </p>
                      <h2 className="text-[18px] font-extrabold tracking-tight text-ink leading-snug break-keep group-hover:underline decoration-accent underline-offset-4">
                        {canManageProjects
                          ? mask('새로운 비전트립 프로젝트 개설하기')
                          : canJoinViaCode
                          ? mask('참여 코드 입력하여 다른 비전트립 합류하기')
                          : mask('활성 사역 프로젝트 운영 센터 보기')}
                      </h2>
                    </div>

                    <div className="mt-4 pt-3 border-t border-line text-[13px] text-ink-secondary">
                      <p className="font-semibold text-ink">
                        {canManageProjects
                          ? '통합 캘린더 자동 연동'
                          : canJoinViaCode
                          ? '6자리 참여 코드 입력'
                          : '일정·팀원·재정 통합 브리핑'}
                      </p>
                      <p className="truncate text-ink-muted">
                        {canManageProjects
                          ? '팀원·숙소·일정·예산 템플릿 즉시 생성'
                          : canJoinViaCode
                          ? '합류 즉시 해당 프로젝트 일정과 팀원 명단을 열람합니다'
                          : '프로젝트별 세부 운영 현황을 바로 확인하세요'}
                      </p>
                    </div>
                  </div>
                </button>
              </article>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: Primary Feature — Multi-Project ViTA Calendar */}
      <div className="bg-sub py-12 sm:py-16 border-b border-line">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <ViTAMultiProjectCalendar
            entries={normalizedEntries}
            activeProjectId={activeProjectId}
            onSelectProjectAndNavigate={handleSelectProjectAndNavigate}
            onNavigateTab={onNavigateTab}
          />
        </div>
      </div>

      {/* SECTION 3: 6-Item Quick Operational Action Strip */}
      <section aria-label={mask('빠른 기능 메뉴')} className="border-b border-line py-7 bg-white dark:bg-transparent">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {quickStripLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="group flex flex-col items-center justify-center gap-2.5 py-3 px-2 rounded-[6px] hover:bg-surface-hover border border-transparent hover:border-line-strong dark:hover:border-line-strong transition cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-[6px] flex items-center justify-center text-ink group-hover:bg-accent group-hover:text-accent-ink border border-line group-hover:border-accent transition bg-elevated">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[13.5px] font-bold text-ink whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: 3-Column Editorial Feed Row (최근 사역 일정 | D-Day 오픈 | 알림존) */}
      <section aria-label={mask('통합 소식 및 카운트다운')} className="py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Column 1: 최근 사역 일정·공지 */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b-2 border-accent mb-4">
                <h2 className="text-[20px] font-extrabold text-ink tracking-tight">
                  {mask('최근 사역 일정·공지')}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('schedule')}
                  className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-white hover:bg-elevated dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
                  title="전체 사역 일정 보기"
                  aria-label="전체 사역 일정 보기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {crossProjectEvents.length === 0 ? (
                <p className="text-[14px] text-ink-muted py-6">등록된 사역 일정이 없습니다.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {crossProjectEvents.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectProjectAndNavigate(item.projectId, 'schedule')}
                        className="w-full py-3.5 text-left flex items-center justify-between gap-3 hover:bg-surface rounded-[4px] px-2 -mx-2 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: item.colorDot }}
                            aria-hidden="true"
                          />
                          <span className="text-[14.5px] font-medium text-ink truncate">
                            [{mask(item.country)}] {mask(item.title)}
                          </span>
                        </div>
                        <span className="text-[13px] font-mono text-ink-muted tabular-nums shrink-0">
                          {formatDateDot(item.date)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Column 2: D-Day 프로젝트 오픈 */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b-2 border-accent mb-4">
                <h2 className="text-[20px] font-extrabold text-ink tracking-tight">
                  {mask('D-Day 프로젝트 현황')}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('dashboard')}
                  className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-white hover:bg-elevated dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
                  title="프로젝트 대시보드 보기"
                  aria-label="프로젝트 대시보드 보기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                {normalizedEntries.slice(0, 4).map((entry, idx) => {
                  const dday = computeDDay(entry.project.startDate, entry.project.endDate, entry.project.status);
                  const color = getProjectColor(idx);
                  return (
                    <button
                      key={`dday-${entry.project.id}`}
                      type="button"
                      onClick={() => handleSelectProjectAndNavigate(entry.project.id, 'dashboard')}
                      className="text-left p-4 rounded-[6px] border border-line hover:border-accent bg-white hover:bg-[#F8FAFC] dark:bg-surface dark:hover:bg-surface-hover shadow-xs dark:shadow-none transition cursor-pointer flex flex-col justify-between min-h-[122px]"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-ink-secondary mb-1">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: color.dot }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{mask(entry.project.country)}</span>
                        </div>
                        <div className="text-[26px] sm:text-[30px] font-extrabold text-accent tracking-tight tabular-nums leading-none mt-1">
                          {dday.label}
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-[13px] font-bold text-ink line-clamp-1">
                          {mask(entry.project.name)}
                        </p>
                        <p className="text-[12px] text-ink-muted font-mono tabular-nums mt-0.5">
                          {formatDateDot(entry.project.startDate)} 출발
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 3: 알림존 · 주요 브리핑 */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b-2 border-accent mb-4">
                <h2 className="text-[20px] font-extrabold text-ink tracking-tight">
                  {mask('알림존 · 주요 브리핑')}
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="text-[12.5px] font-mono font-bold text-ink-secondary tabular-nums mr-1">
                    {briefingIndex + 1} / {briefings.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBriefingIndex((prev) => (prev - 1 + briefings.length) % briefings.length)
                    }
                    className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-white hover:bg-elevated dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
                    title="이전 브리핑"
                    aria-label="이전 브리핑"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBriefingIndex((prev) => (prev + 1) % briefings.length)}
                    className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-white hover:bg-elevated dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
                    title="다음 브리핑"
                    aria-label="다음 브리핑"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="border border-line rounded-[6px] bg-surface shadow-xs dark:shadow-none p-6 flex-1 flex flex-col justify-between min-h-[256px]">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-highlight mb-3">
                    <span>{mask(activeBriefing.kicker)}</span>
                    {activeBriefing.id === 'brief-camouflage' ? (
                      <Shield className="w-4 h-4 text-highlight" />
                    ) : (
                      <FileText className="w-4 h-4 text-highlight" />
                    )}
                  </div>
                  <h3 className="text-[20px] font-extrabold text-ink tracking-tight leading-snug break-keep">
                    {mask(activeBriefing.title)}
                  </h3>
                  <p className="text-[14.5px] text-ink-secondary mt-3 leading-relaxed break-keep">
                    {mask(activeBriefing.description)}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-line flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={activeBriefing.action}
                    className="px-4 py-2 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>{mask(activeBriefing.ctaLabel)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {briefings.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBriefingIndex(i)}
                        className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
                          i === briefingIndex ? 'bg-accent' : 'bg-line-strong hover:bg-ink-muted'
                        }`}
                        title={`${i + 1}번 브리핑 보기`}
                        aria-label={`${i + 1}번 브리핑 보기`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
