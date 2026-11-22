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
  Compass,
  FileText,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { MainTabType, MultiProjectCalendarEntry, VisionTripProject } from '../types';
import { ProjectWithStats } from '../services/api';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { SejongMultiProjectCalendar } from './SejongMultiProjectCalendar';
import { IntroPageId } from './SejongFooter';
import {
  SHOWCASE_IMAGES,
  getProjectShowcaseImage,
  getProjectColor,
  formatDateDot,
  formatDateRangeDot,
  computeDDay,
} from '../utils/projectShowcase';

interface SejongLandingViewProps {
  allProjectsCalendar: MultiProjectCalendarEntry[];
  projects: ProjectWithStats[];
  activeProject: ProjectWithStats | VisionTripProject | null;
  activeProjectId: string;
  onActivateProject: (projectId: string) => Promise<void>;
  onNavigateTab: (tab: MainTabType) => void;
  onTriggerCreateProject: () => void;
  onOpenIntro: (page?: IntroPageId) => void;
  canManageProjects?: boolean;
}

interface BriefingSlide {
  id: string;
  kicker: string;
  title: string;
  description: string;
  ctaLabel: string;
  action: () => void;
}

export function SejongLandingView({
  allProjectsCalendar,
  projects,
  activeProject,
  activeProjectId,
  onActivateProject,
  onNavigateTab,
  onTriggerCreateProject,
  onOpenIntro,
  canManageProjects = false,
}: SejongLandingViewProps) {
  const { mask, isCamouflage, toggleCamouflage } = useSecurityCamouflage();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [briefingIndex, setBriefingIndex] = useState(0);
  const saveDataMode =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as any).connection?.saveData);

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

  // Active project stats for 4-column operational highlight strip
  const activeEntry = useMemo(
    () => normalizedEntries.find((e) => e.project.id === activeProjectId) || normalizedEntries[0],
    [normalizedEntries, activeProjectId]
  );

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
        ctaLabel: '시스템 안내 · PIN 설정',
        action: () => onOpenIntro('overview'),
      },
    ],
    [normalizedEntries.length, isCamouflage, onNavigateTab, toggleCamouflage, onOpenIntro]
  );

  const activeBriefing = briefings[briefingIndex % briefings.length];

  const operationalHighlights = useMemo(() => {
    const stats = activeEntry?.project?.stats;
    return [
      {
        id: 'op-schedule',
        kicker: '01 · 타임라인',
        title: mask('사역 일정 및 QT 브리핑'),
        meta: `${stats?.totalEvents ?? activeEntry?.events?.length ?? 0}건 등록`,
        image: SHOWCASE_IMAGES.bali,
        tab: 'schedule' as MainTabType,
      },
      {
        id: 'op-attendees',
        kicker: '02 · 인원 현황',
        title: mask('선교 팀원 및 역할 배정'),
        meta: `확정 ${stats?.confirmedAttendees ?? 0}명 / 목표 ${activeEntry?.project?.targetAttendeesCount ?? 15}명`,
        image: SHOWCASE_IMAGES.outreach,
        tab: 'attendees' as MainTabType,
      },
      {
        id: 'op-logistics',
        kicker: '03 · 숙소·수송',
        title: mask('숙소 객실 및 차량 배차'),
        meta: '현장 지원 통합 관리',
        image: SHOWCASE_IMAGES.chiangmai,
        tab: 'accommodations' as MainTabType,
      },
      {
        id: 'op-docs',
        kicker: '04 · 공문·과제',
        title: mask('파견 공문 및 체크리스트'),
        meta: `과제 완료 ${stats?.completedTasks ?? 0}/${stats?.totalTasks ?? 0}건`,
        image: SHOWCASE_IMAGES.cambodia,
        tab: 'documents' as MainTabType,
      },
    ];
  }, [activeEntry, mask]);

  const serviceSplitCards = [
    {
      id: 'split-schedule',
      title: mask('사역 일정 · 타임라인'),
      subtitle: mask('일별 큐티, 현지 사역지, 담당 팀원 통합 스케줄'),
      image: SHOWCASE_IMAGES.bali,
      tab: 'schedule' as MainTabType,
    },
    {
      id: 'split-logistics',
      title: mask('현장 물류 · 숙소 · 차량'),
      subtitle: mask('선교센터 객실 배정부터 공항 픽업 배차까지'),
      image: SHOWCASE_IMAGES.briefing,
      tab: 'venues' as MainTabType,
    },
    {
      id: 'split-finance',
      title: mask('선교 공문 · 재정 투명 관리'),
      subtitle: mask('파견확인서·협조공문 발송 및 실시간 수입·지출 결산'),
      image: SHOWCASE_IMAGES.outreach,
      tab: 'budget' as MainTabType,
    },
  ];

  const quickStripLinks = [
    { id: 'q-intro', label: mask('소개·가이드'), icon: Compass, action: () => onOpenIntro('overview') },
    { id: 'q-attendees', label: mask('팀원 명단'), icon: Users, action: () => onNavigateTab('attendees') },
    { id: 'q-acc', label: mask('숙소 배정'), icon: Bed, action: () => onNavigateTab('accommodations') },
    { id: 'q-veh', label: mask('차량 배차'), icon: Car, action: () => onNavigateTab('vehicles') },
    { id: 'q-venue', label: mask('사역지 안내'), icon: MapPin, action: () => onNavigateTab('venues') },
    { id: 'q-task', label: mask('준비 과제'), icon: CheckSquare, action: () => onNavigateTab('tasks') },
  ];

  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* SECTION 1: Top 4-Column Featured Showcase Strip (Sejong 4-Poster Row Benchmark) */}
      <section aria-label={mask('주요 비전트립 프로젝트 쇼케이스')} className="w-full border-b border-gray-300 bg-[#FFFFFF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-x border-gray-200 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
            {topShowcaseProjects.map((entry, idx) => {
              const { project } = entry;
              const imgSrc = getProjectShowcaseImage(project, idx);
              const color = getProjectColor(idx);
              const dday = computeDDay(project.startDate, project.endDate);
              const isFailed = failedImages[`hero-${project.id}`];

              return (
                <article
                  key={`hero-${project.id}`}
                  className="group flex flex-col justify-between bg-[#FFFFFF] hover:bg-[#F8F9FA] transition"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectProjectAndNavigate(project.id, 'dashboard')}
                    className="w-full text-left cursor-pointer flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-[#111111]"
                  >
                    <div className="relative w-full aspect-[4/5] bg-[#18181B] overflow-hidden">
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
                        <div className="w-full h-full bg-gradient-to-b from-[#18181B] to-[#27272A] flex flex-col items-center justify-center p-6 text-center text-[#FFFFFF]">
                          <Calendar className="w-8 h-8 text-[#FFE600] mb-3" />
                          <span className="text-[16px] font-bold">{mask(project.country)}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-[#FFFFFF] group-hover:bg-[#F8F9FA] transition">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#555555] mb-2">
                          <span className="inline-flex items-center gap-1.5 text-[#111111]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: color.dot }}
                              aria-hidden="true"
                            />
                            <span>{mask(project.country)}</span>
                            <span aria-hidden="true" className="text-gray-400">·</span>
                            <span className="text-[#555555]">{project.status}</span>
                          </span>
                          <span className="font-mono font-extrabold text-[#111111] tabular-nums">
                            {dday.label}
                          </span>
                        </div>

                        <h2 className="text-[18px] font-extrabold tracking-tight text-[#111111] leading-snug line-clamp-2 break-keep group-hover:underline underline-offset-4">
                          {mask(project.name)}
                        </h2>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-200 text-[13px] text-[#555555] space-y-0.5 tabular-nums">
                        <p className="font-semibold text-[#111111]">
                          {formatDateRangeDot(project.startDate, project.endDate)}
                        </p>
                        <p className="truncate">{mask(project.destination)}</p>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}

            {/* Fill 4th Showcase Slot if fewer than 4 projects exist */}
            {topShowcaseProjects.length < 4 && (
              <article className="group flex flex-col justify-between bg-[#FFFFFF] hover:bg-[#F8F9FA] transition">
                <button
                  type="button"
                  onClick={canManageProjects ? onTriggerCreateProject : () => onNavigateTab('dashboard')}
                  className="w-full text-left cursor-pointer flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-[#111111]"
                >
                  <div className="relative w-full aspect-[4/5] bg-[#18181B] overflow-hidden">
                    {!failedImages['hero-create'] && !saveDataMode ? (
                      <img
                        src={SHOWCASE_IMAGES.outreach}
                        alt={canManageProjects ? mask('신규 비전트립 프로젝트 등록') : mask('활성 프로젝트 대시보드 열기')}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, 'hero-create': true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-b from-[#18181B] to-[#27272A] flex items-center justify-center">
                        {canManageProjects ? (
                          <Plus className="w-10 h-10 text-[#FFE600]" />
                        ) : (
                          <ArrowRight className="w-10 h-10 text-[#FFE600]" />
                        )}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFE600] text-[#111111] border border-[#111111] text-[13px] font-extrabold">
                        {canManageProjects ? (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>{mask('새 프로젝트 추가')}</span>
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
                      <p className="text-[13px] font-bold text-[#555555] mb-2">
                        {canManageProjects
                          ? mask('신규 사역 기획 · 다중 트립 관리')
                          : mask('통합 운영 현황 · 실시간 대시보드')}
                      </p>
                      <h2 className="text-[18px] font-extrabold tracking-tight text-[#111111] leading-snug break-keep group-hover:underline underline-offset-4">
                        {canManageProjects
                          ? mask('새로운 비전트립 프로젝트 개설하기')
                          : mask('활성 사역 프로젝트 운영 센터 보기')}
                      </h2>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-200 text-[13px] text-[#555555]">
                      <p className="font-semibold text-[#111111]">
                        {canManageProjects ? '통합 캘린더 자동 연동' : '일정·팀원·재정 통합 브리핑'}
                      </p>
                      <p className="truncate">
                        {canManageProjects
                          ? '팀원·숙소·일정·예산 템플릿 즉시 생성'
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

      {/* SECTION 2: Primary Feature — Multi-Project Sejong Calendar */}
      <div className="bg-[#F7F8FA] py-12 sm:py-16 border-b border-gray-300">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <SejongMultiProjectCalendar
            entries={normalizedEntries}
            activeProjectId={activeProjectId}
            onSelectProjectAndNavigate={handleSelectProjectAndNavigate}
            onNavigateTab={onNavigateTab}
          />
        </div>
      </div>

      {/* SECTION 3: 4-Column Operational Highlights Strip */}
      <section aria-label={mask('현재 활성 프로젝트 운영 하이라이트')} className="bg-[#FFFFFF] py-12 sm:py-16 border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-[13px] font-bold text-[#555555] uppercase tracking-wider mb-1">
                {mask('ACTIVE WORKSPACE HIGHLIGHTS')}
              </p>
              <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#111111]">
                {activeProject ? mask(activeProject.name) : mask('비전트립 통합 운영 센터')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('dashboard')}
              className="px-4 py-2 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#111111] text-[14px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
            >
              <span>대시보드 바로가기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {operationalHighlights.map((item) => {
              const isFailed = failedImages[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateTab(item.tab)}
                  className="group text-left bg-[#FFFFFF] border border-gray-200 hover:border-[#111111] transition cursor-pointer flex flex-col"
                >
                  <div className="w-full aspect-[4/3] bg-[#18181B] overflow-hidden">
                    {!isFailed && !saveDataMode ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#18181B] flex items-center justify-center text-[#FFE600] font-bold text-[14px]">
                        {item.kicker}
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[12.5px] font-bold text-[#555555]">{item.kicker}</p>
                    <h3 className="text-[17px] font-extrabold text-[#111111] group-hover:underline underline-offset-4">
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] font-semibold text-[#555555] tabular-nums">{item.meta}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: 3-Column Dark-Scrimmed Service Split Banners (Hidden on < md to prevent mobile menu duplication) */}
      <section aria-label={mask('핵심 운영 서비스 바로가기')} className="hidden md:block bg-[#FFFFFF] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {serviceSplitCards.map((card) => {
              const isFailed = failedImages[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigateTab(card.tab)}
                  className="group relative h-52 sm:h-60 bg-[#18181B] overflow-hidden text-left cursor-pointer border border-[#111111] focus-visible:outline-2 focus-visible:outline-[#111111]"
                >
                  {!isFailed && !saveDataMode && (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [card.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30 p-6 flex flex-col justify-end">
                    <h3 className="text-[20px] font-extrabold text-[#FFFFFF] tracking-tight leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[14px] text-white/85 mt-1.5 leading-relaxed line-clamp-2">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: 6-Item Quick Action Icon Strip */}
      <section aria-label={mask('빠른 기능 메뉴')} className="bg-[#F7F8FA] border-y border-gray-200 py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {quickStripLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="group flex flex-col items-center justify-center gap-2.5 py-3 px-2 hover:bg-[#FFFFFF] border border-transparent hover:border-gray-300 transition cursor-pointer"
                >
                  <div className="w-11 h-11 flex items-center justify-center text-[#111111] group-hover:bg-[#FFE600] border border-gray-300 group-hover:border-[#111111] transition bg-[#FFFFFF]">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[13.5px] font-bold text-[#111111] whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: 3-Column Editorial Feed Row (최근 사역 일정 | D-Day 오픈 | 알림존) */}
      <section aria-label={mask('통합 소식 및 카운트다운')} className="bg-[#FFFFFF] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Column 1: 최근 사역 일정·공지 */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111] mb-4">
                <h2 className="text-[20px] font-extrabold text-[#111111] tracking-tight">
                  {mask('최근 사역 일정·공지')}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('schedule')}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:border-[#111111] hover:bg-[#FFE600] text-[#111111] transition cursor-pointer"
                  title="전체 사역 일정 보기"
                  aria-label="전체 사역 일정 보기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {crossProjectEvents.length === 0 ? (
                <p className="text-[14px] text-[#555555] py-6">등록된 사역 일정이 없습니다.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {crossProjectEvents.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectProjectAndNavigate(item.projectId, 'schedule')}
                        className="w-full py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F8F9FA] px-2 -mx-2 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: item.colorDot }}
                            aria-hidden="true"
                          />
                          <span className="text-[14.5px] font-medium text-[#111111] truncate">
                            [{mask(item.country)}] {mask(item.title)}
                          </span>
                        </div>
                        <span className="text-[13px] font-mono text-[#555555] tabular-nums shrink-0">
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
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111] mb-4">
                <h2 className="text-[20px] font-extrabold text-[#111111] tracking-tight">
                  {mask('D-Day 프로젝트 현황')}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('dashboard')}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:border-[#111111] hover:bg-[#FFE600] text-[#111111] transition cursor-pointer"
                  title="프로젝트 대시보드 보기"
                  aria-label="프로젝트 대시보드 보기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                {normalizedEntries.slice(0, 4).map((entry, idx) => {
                  const dday = computeDDay(entry.project.startDate, entry.project.endDate);
                  const color = getProjectColor(idx);
                  return (
                    <button
                      key={`dday-${entry.project.id}`}
                      type="button"
                      onClick={() => handleSelectProjectAndNavigate(entry.project.id, 'dashboard')}
                      className="text-left p-4 border border-gray-300 hover:border-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition cursor-pointer flex flex-col justify-between min-h-[122px]"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#555555] mb-1">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: color.dot }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{mask(entry.project.country)}</span>
                        </div>
                        <div className="text-[26px] sm:text-[30px] font-extrabold text-[#111111] tracking-tight tabular-nums leading-none mt-1">
                          {dday.label}
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-[13px] font-bold text-[#111111] line-clamp-1">
                          {mask(entry.project.name)}
                        </p>
                        <p className="text-[12px] text-[#555555] font-mono tabular-nums mt-0.5">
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
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111] mb-4">
                <h2 className="text-[20px] font-extrabold text-[#111111] tracking-tight">
                  {mask('알림존 · 주요 브리핑')}
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="text-[12.5px] font-mono font-bold text-[#555555] tabular-nums mr-1">
                    {briefingIndex + 1} / {briefings.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBriefingIndex((prev) => (prev - 1 + briefings.length) % briefings.length)
                    }
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:border-[#111111] hover:bg-[#F8F9FA] text-[#111111] transition cursor-pointer"
                    title="이전 브리핑"
                    aria-label="이전 브리핑"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBriefingIndex((prev) => (prev + 1) % briefings.length)}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:border-[#111111] hover:bg-[#F8F9FA] text-[#111111] transition cursor-pointer"
                    title="다음 브리핑"
                    aria-label="다음 브리핑"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="border border-gray-300 bg-[#F8F9FA] p-6 flex-1 flex flex-col justify-between min-h-[256px]">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#555555] mb-3">
                    <span>{mask(activeBriefing.kicker)}</span>
                    {activeBriefing.id === 'brief-camouflage' ? (
                      <Shield className="w-4 h-4 text-[#111111]" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#111111]" />
                    )}
                  </div>
                  <h3 className="text-[20px] font-extrabold text-[#111111] tracking-tight leading-snug break-keep">
                    {mask(activeBriefing.title)}
                  </h3>
                  <p className="text-[14.5px] text-[#555555] mt-3 leading-relaxed break-keep">
                    {mask(activeBriefing.description)}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={activeBriefing.action}
                    className="px-4 py-2 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5"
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
                          i === briefingIndex ? 'bg-[#111111]' : 'bg-gray-300 hover:bg-gray-500'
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
