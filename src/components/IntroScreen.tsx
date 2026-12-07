import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  Mail,
  ExternalLink,
  UserPlus,
  WifiOff,
  Shield,
  LogIn,
  LogOut,
  CheckCircle2,
  FileText,
  Car,
  Building2,
  Database,
  Layers,
  Unlock,
  Clock,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { ThemeSelector } from './ThemeSelector';
import { IntroPageId } from './ViTAFooter';
import { ViTALayout, ViTAPageHero, ViTABrandMark } from './ViTALayout';
import { DemoPersonaRole } from '../types';

interface IntroScreenProps {
  isOpen?: boolean;
  initialPage?: IntroPageId;
  onPageChange?: (page: IntroPageId) => void;
  onStartAsGuest?: () => void;
  onStartDemo?: (role?: DemoPersonaRole) => void;
  onOpenLogin: (mode?: 'login' | 'register') => void;
  onLogout?: () => void;
  onOpenSuperAdminRegister?: () => void;
  onClose?: () => void;
  isClosable?: boolean;
  hasActiveSession?: boolean;
  isDemoSession?: boolean;
}

interface PageDefinition {
  id: IntroPageId;
  categoryLabel: string;
  navLabel: string;
  pageTitle: string;
  pageSubtitle: string;
}

const PAGES: readonly PageDefinition[] = [
  {
    id: 'overview',
    categoryLabel: '서비스 안내',
    navLabel: '제품 소개',
    pageTitle: '비전트립 ViTA 서비스 소개',
    pageSubtitle:
      '오프라인 환경과 현장 팀워크에 맞춘 올인원 비전트립 운영 플랫폼',
  },
  {
    id: 'privacy',
    categoryLabel: '정책 및 약관',
    navLabel: '개인정보처리방침',
    pageTitle: '개인정보처리방침',
    pageSubtitle:
      '비전트립 ViTA는 기기 우선 보관 원칙을 준수하며 제3자 광고·트래킹을 일체 포함하지 않습니다',
  },
  {
    id: 'terms',
    categoryLabel: '정책 및 약관',
    navLabel: '이용약관',
    pageTitle: '이용약관',
    pageSubtitle:
      '비전트립 ViTA 서비스의 이용 조건, 오프라인 동기화 및 계정 관리에 관한 기본 약관',
  },
  {
    id: 'opensource',
    categoryLabel: '오픈소스·운영',
    navLabel: '오픈소스(MIT)',
    pageTitle: '오픈소스 라이선스 (MIT)',
    pageSubtitle:
      '본 애플리케이션은 MIT 라이선스 하에 누구나 자유롭게 사용, 수정 및 배포할 수 있습니다',
  },
  {
    id: 'techstack',
    categoryLabel: '오픈소스·운영',
    navLabel: '기술 스택',
    pageTitle: '사용 기술 스택 및 라이선스 고지',
    pageSubtitle:
      '비전트립 ViTA 구동을 위해 채택된 핵심 프레임워크, 라이브러리 및 서드파티 오픈소스 명세',
  },
  {
    id: 'developer',
    categoryLabel: '오픈소스·운영',
    navLabel: '개발자·운영사',
    pageTitle: '개발자 및 운영사 안내',
    pageSubtitle:
      '디지털 기술을 통해 열방의 다음 세대와 선교지를 신뢰 있게 연결하는 케이웨이브 미션입니다',
  },
];

interface WelcomeRolePreview {
  role: DemoPersonaRole;
  shortLabel: string;
  audience: string;
  workspacePath: string;
  firstView: string;
}

const WELCOME_ROLE_PREVIEWS: readonly WelcomeRolePreview[] = [
  {
    role: 'SUPER_ADMIN',
    shortLabel: '총괄 단장',
    audience: '현지 선교사 · 파견 총괄자',
    workspacePath: '총괄 관제 보드',
    firstView: '다국가 파견 현황 · 팀 준비율 · 재정 통합 관제',
  },
  {
    role: 'PROJECT_ADMIN',
    shortLabel: '실무팀장',
    audience: '사역팀장 · 회계·물류 간사',
    workspacePath: '현장 운영 보드',
    firstView: '3-Tier 사역 일정 · 숙소·차량 배정 · 공식 문서',
  },
  {
    role: 'MEMBER',
    shortLabel: '참여 멤버',
    audience: '비전트립 참가 성도 · 청년 팀원',
    workspacePath: '모바일 현장 컨시어지',
    firstView: '오늘의 일정 · 내 숙소·차량 · 오프라인 비상연락망',
  },
];

interface TechStackRow {
  category: string;
  name: string;
  version: string;
  license: string;
  purpose: string;
}

const TECH_STACK_LIST: readonly TechStackRow[] = [
  {
    category: '프론트엔드 코어',
    name: 'React & React DOM',
    version: '19.0.1',
    license: 'MIT',
    purpose: '화면 구성 요소 렌더링 및 끊김 없는 단일 페이지 이동 구조',
  },
  {
    category: '프론트엔드 코어',
    name: 'TypeScript',
    version: '5.8.2',
    license: 'Apache-2.0',
    purpose: '일정·명단·재정·권한 데이터의 정확한 형식 검증 및 안정성 유지',
  },
  {
    category: '빌드 & 스타일링',
    name: 'Vite',
    version: '6.2.3',
    license: 'MIT',
    purpose: '빠른 화면 로딩을 위한 리소스 패키징 및 최적화',
  },
  {
    category: '빌드 & 스타일링',
    name: 'Tailwind CSS (@tailwindcss/vite)',
    version: '4.1.14',
    license: 'MIT',
    purpose: '고대비 모던 워크스페이스 디자인 시스템 및 반응형 레이아웃 구현',
  },
  {
    category: '모션 & 아이콘',
    name: 'Motion (motion/react)',
    version: '12.23.24',
    license: 'MIT',
    purpose: '부드러운 화면 전환 및 창 열림·닫힘 움직임 구현',
  },
  {
    category: '모션 & 아이콘',
    name: 'Lucide React',
    version: '0.546.0',
    license: 'ISC',
    purpose: '선명한 벡터 기반 기능성 UI 아이콘 세트',
  },
  {
    category: '리치 에디터 & 차트',
    name: 'TipTap (React / StarterKit / Markdown)',
    version: '3.31.3',
    license: 'MIT',
    purpose: '일정 노트와 협조 공문을 깔끔하게 작성하는 문서 편집기',
  },
  {
    category: '리치 에디터 & 차트',
    name: 'Recharts',
    version: '3.10.1',
    license: 'MIT',
    purpose: '선교 재정 수입·지출 및 프로젝트 현황 시각화 차트',
  },
  {
    category: '로컬 보관 & 서버',
    name: 'idb-keyval',
    version: '6.3.0',
    license: 'Apache-2.0',
    purpose: '인터넷 미연결 시 기기 내 안전 보관 및 자동 동기화 지원',
  },
  {
    category: '로컬 보관 & 서버',
    name: 'Express',
    version: '4.21.2',
    license: 'MIT',
    purpose: '서버 요청 처리, 역할별 접근 권한 확인 및 세션 안전 관리',
  },
  {
    category: '런타임 & 번들러',
    name: 'tsx / esbuild / dotenv',
    version: '4.21.0 / 0.25.0 / 17.2.3',
    license: 'MIT / BSD-2-Clause',
    purpose: '서버 구동, 실행 파일 최적화 및 환경 설정 관리',
  },
];

export function IntroScreen({
  isOpen = true,
  initialPage = 'overview',
  onPageChange,
  onStartAsGuest,
  onStartDemo,
  onOpenLogin,
  onLogout,
  onClose,
  isClosable = false,
  hasActiveSession = false,
  isDemoSession = false,
}: IntroScreenProps) {
  const { isSecurityMode, toggleSecurityMode, mask, terms } = useSecurityCamouflage();
  const [activePage, setActivePage] = useState<IntroPageId>(initialPage);
  const [selectedRoleTab, setSelectedRoleTab] = useState<DemoPersonaRole>('SUPER_ADMIN');
  const [activeCapabilityIdx, setActiveCapabilityIdx] = useState(0);

  const { isInstalled, isIOS } = usePWAInstall();

  const capabilityTabs = [
    { id: 'offline', label: '01 오프라인' },
    { id: 'privacy', label: '02 개인정보' },
    { id: 'camouflage', label: '03 보안위장' },
    { id: 'operations', label: '04 통합운영' },
  ] as const;

  useEffect(() => {
    setActivePage(initialPage);
  }, [initialPage]);

  useEffect(() => {
    if (!isOpen || !isClosable) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClosePage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  const currentPageDef = PAGES.find((p) => p.id === activePage) || PAGES[0];

  const activeWelcomeRole =
    WELCOME_ROLE_PREVIEWS.find((r) => r.role === selectedRoleTab) || WELCOME_ROLE_PREVIEWS[0];

  const navigateToPage = (page: IntroPageId) => {
    setActivePage(page);
    onPageChange?.(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClosePage = () => {
    if (onClose) {
      onClose();
    }
  };

  const handleLaunchDemo = (role: DemoPersonaRole = 'PROJECT_ADMIN') => {
    if (onStartDemo) {
      onStartDemo(role);
    } else if (onStartAsGuest) {
      onStartAsGuest();
    }
  };

  const introHeader = (
    <header className="w-full px-4 sm:px-10 lg:px-12 pt-3 sm:pt-7">
      <div className="flex items-center justify-between gap-2 sm:gap-4 w-full max-w-[1160px] mx-auto pb-3 sm:pb-4 border-b border-line">
        <button
          type="button"
          onClick={() => navigateToPage('overview')}
          className="flex items-center min-h-[44px] sm:min-h-0 text-left cursor-pointer group min-w-0"
          title={`${terms.brandName} 홈으로`}
        >
          <ViTABrandMark
            brandName={terms.brandName}
            brandSub={terms.brandSub}
            hideSubOnMobile
          />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeSelector variant="popover" size="md" />

          {isClosable && onClose && (
            <button
              type="button"
              onClick={handleClosePage}
              className="h-10 sm:h-9 px-3 sm:px-4 rounded-[6px] bg-surface hover:bg-surface-hover border border-line-strong hover:border-accent text-ink text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="sm:hidden">복귀</span>
              <span className="hidden sm:inline">
                {isDemoSession ? '체험 화면으로 복귀' : '작업 화면으로 복귀'}
              </span>
            </button>
          )}

          {hasActiveSession && !isDemoSession && onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="h-10 sm:h-9 px-3 sm:px-4 rounded-[6px] bg-surface hover:bg-status-coral-soft border border-line-strong hover:border-status-coral-border text-ink hover:text-status-coral text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>로그아웃</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenLogin('login')}
              className="h-10 sm:h-9 px-3 sm:px-4 rounded-[6px] bg-surface hover:bg-surface-hover border border-line-strong hover:border-accent text-ink text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-accent" />
              <span>로그인</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );

  return (
    <ViTALayout
      contentWidth="editorial"
      shellClassName="overflow-x-clip"
      mainClassName="!pb-8 sm:!pb-12"
      header={introHeader}
      onNavigateFooterPage={navigateToPage}
      activeFooterPage={activePage}
    >
      {/* Sub-page clean inline return link + centered editorial hero */}
      {activePage !== 'overview' && (
        <>
          <div className="pt-4 sm:pt-8 flex items-center">
            <button
              type="button"
              onClick={() => navigateToPage('overview')}
              className="min-h-[44px] sm:min-h-0 text-[13.5px] font-semibold text-ink hover:text-accent hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{terms.brandName} 제품 소개 홈으로</span>
            </button>
          </div>
          <ViTAPageHero
            kicker={`${mask(currentPageDef.categoryLabel)} · ${terms.brandSub}`}
            title={mask(currentPageDef.pageTitle)}
            subtitle={mask(currentPageDef.pageSubtitle)}
          />
        </>
      )}

      {/* ================= MAIN OVERVIEW PORTAL ================= */}
      {activePage === 'overview' && (
        <div className="py-4 sm:py-8 space-y-7 sm:space-y-10">
          {/* 1. Balanced Asymmetric Hero Section with Live Interactive Role UI Mockup */}
          <section
            aria-label="제품 핵심 소개 및 역할별 워크스페이스 미리보기"
            className="pb-6 sm:pb-9 border-b border-line"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
              {/* Left 6 Columns: Tight Copy & Direct Action Stack */}
              <div className="lg:col-span-6 flex flex-col justify-center gap-4 sm:gap-5">
                <div className="space-y-2.5 sm:space-y-4">
                  <div className="inline-flex items-center gap-1.5 sm:gap-2 self-start px-2.5 py-1 rounded-[5px] bg-elevated border border-line text-[11.5px] sm:text-[12.5px] font-semibold text-accent">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>{mask('오프라인 우선 · 역할별 사역 운영 워크스페이스')}</span>
                  </div>

                  <h1
                    style={{ textWrap: 'balance' }}
                    className="text-[26px] sm:text-[38px] lg:text-[42px] font-sans font-bold tracking-[-0.025em] text-ink leading-[1.2] sm:leading-[1.22] break-keep"
                  >
                    {mask('끊김 없는 여정과 팀워크를 위한 현장 운영 플랫폼')}
                  </h1>

                  <p className="text-[14px] sm:text-[16.5px] text-ink-secondary leading-[1.55] sm:leading-[1.7] max-w-xl break-keep">
                    <span className="md:hidden">
                      {mask(
                        '역할별 맞춤 화면과 오프라인 지원으로 현장에서 멈춤 없이 함께하는 올인원 운영 공간입니다.'
                      )}
                    </span>
                    <span className="hidden md:inline">
                      {mask(
                        '총괄 단장, 실무팀장, 참여 팀원까지 역할에 맞는 화면을 나누고, 인터넷이 끊기는 이동 중에도 멈춤 없이 함께 일할 수 있는 올인원 사역 운영 공간입니다.'
                      )}
                    </span>
                  </p>
                </div>

                {/* Tight Primary & Secondary CTAs */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handleLaunchDemo(selectedRoleTab)}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] sm:h-11 px-5 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink text-[14.5px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>데모 워크스페이스 체험</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLogin('register')}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] sm:h-11 px-5 rounded-[6px] bg-surface text-ink border border-line-strong hover:bg-surface-hover hover:border-accent text-[14.5px] font-semibold transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <UserPlus className="w-4 h-4 text-ink-secondary" />
                    <span>로컬 계정 만들기</span>
                  </button>
                </div>
              </div>

              {/* Right 6 Columns: Interactive Product UI Preview Window */}
              <div className="lg:col-span-6">
                <div className="-mx-4 sm:-mx-10 md:mx-0 md:w-full rounded-none md:rounded-[10px] bg-surface border-y md:border border-line-strong md:shadow-sm dark:shadow-none md:overflow-hidden flex flex-col">
                  {/* Window Chrome Header — Desktop only */}
                  <div className="hidden md:flex px-4 py-2.5 bg-elevated border-b border-line items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span className="w-2.5 h-2.5 rounded-full bg-line-strong" />
                        <span className="w-2.5 h-2.5 rounded-full bg-line-strong" />
                        <span className="w-2.5 h-2.5 rounded-full bg-line-strong" />
                      </div>
                      <span className="text-[12px] font-mono text-ink-muted truncate">
                        {terms.brandName} / {mask(activeWelcomeRole.workspacePath)}
                      </span>
                    </div>
                    <span className="text-[11.5px] font-medium text-ink-muted whitespace-nowrap shrink-0">
                      역할별 UI 미리보기
                    </span>
                  </div>

                  {/* Role Segmented Switcher — Sticky & compact on mobile */}
                  <div className="sticky top-0 z-20 md:static px-4 sm:px-10 md:px-4 py-2 md:py-2.5 bg-surface/95 md:bg-surface backdrop-blur-sm md:backdrop-blur-none border-b border-line flex items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="역할별 화면 미리보기 선택"
                      className="grid grid-cols-3 gap-1 p-1 rounded-[6px] bg-sub border border-line w-full md:w-auto md:min-w-[270px]"
                    >
                      {WELCOME_ROLE_PREVIEWS.map((item) => {
                        const isSelected = selectedRoleTab === item.role;
                        return (
                          <button
                            key={item.role}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setSelectedRoleTab(item.role)}
                            className={`py-2 md:py-1.5 px-2 md:px-2.5 rounded-[4px] text-xs transition cursor-pointer whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-accent text-accent-ink font-semibold shadow-2xs dark:shadow-none'
                                : 'text-ink-secondary hover:text-ink hover:bg-surface font-medium'
                            }`}
                          >
                            {item.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <span className="hidden md:inline-block text-[11.5px] text-ink-muted truncate">
                      {mask(activeWelcomeRole.audience)}
                    </span>
                  </div>

                  {/* Dynamic Miniature UI Canvas — Natural height on mobile, locked height on desktop */}
                  <div className="px-4 sm:px-10 md:p-5 py-3.5 bg-canvas/60 md:h-[340px] md:overflow-hidden flex flex-col justify-center">
                    <div className="grid grid-cols-1 grid-rows-1 items-center w-full">
                      {/* VIEW 1: 총괄 단장 (Executive View) */}
                      <div
                        role="tabpanel"
                        aria-hidden={activeWelcomeRole.role !== 'SUPER_ADMIN'}
                        className={`md:col-start-1 md:row-start-1 w-full transition-[opacity,transform] duration-200 ease-out ${
                          activeWelcomeRole.role === 'SUPER_ADMIN'
                            ? 'block opacity-100 translate-y-0 pointer-events-auto visible z-10'
                            : 'hidden md:block opacity-0 translate-y-1 pointer-events-none invisible z-0'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 px-1">
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-ink truncate">
                                {mask('2026 발리 여름 비전트립')}
                              </p>
                              <p className="text-[11.5px] text-ink-muted truncate">
                                {mask('인도네시아 · 파송 팀원 18명')}
                              </p>
                            </div>
                            <span className="px-2 py-0.5 rounded-[4px] bg-status-emerald-soft border border-status-emerald-border text-status-emerald text-[11px] font-semibold whitespace-nowrap shrink-0">
                              운영 정상
                            </span>
                          </div>

                          {/* Miniature KPI Summary Cards — Top 2 on mobile, 3 on desktop */}
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                            <div className="rounded-[6px] bg-surface border border-line p-2.5 sm:p-3 space-y-1">
                              <span className="text-[11px] font-medium text-ink-muted block truncate">
                                출국 일정
                              </span>
                              <span className="text-[16px] sm:text-[18px] font-mono tabular-nums font-bold text-ink block leading-tight">
                                D-14
                              </span>
                              <span className="text-[10.5px] text-ink-secondary block truncate">
                                {mask('사전훈련 3/4차')}
                              </span>
                            </div>

                            <div className="rounded-[6px] bg-surface border border-line p-2.5 sm:p-3 space-y-1">
                              <span className="text-[11px] font-medium text-ink-muted block truncate">
                                팀 준비율
                              </span>
                              <span className="text-[16px] sm:text-[18px] font-mono tabular-nums font-bold text-status-emerald block leading-tight">
                                94%
                              </span>
                              <span className="text-[10.5px] text-ink-secondary block truncate">
                                여권·비자 17/18
                              </span>
                            </div>

                            <div className="hidden md:block rounded-[6px] bg-surface border border-line p-2.5 sm:p-3 space-y-1">
                              <span className="text-[11px] font-medium text-ink-muted block truncate">
                                다국가 재정
                              </span>
                              <span className="text-[15.5px] sm:text-[18px] font-mono tabular-nums font-bold text-ink block leading-tight">
                                82.4%
                              </span>
                              <span className="text-[10.5px] text-ink-secondary block truncate">
                                KRW · IDR 집행
                              </span>
                            </div>
                          </div>

                          {/* Project Status Bar & Allocation List — Desktop */}
                          <div className="hidden md:block rounded-[6px] bg-surface border border-line p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-[11.5px]">
                              <span className="font-semibold text-ink">
                                {mask('다국가 프로젝트 통합 현황')}
                              </span>
                              <span className="font-mono tabular-nums text-ink-muted">
                                3개 프로젝트 활성
                              </span>
                            </div>

                            <div className="w-full h-2 rounded-full bg-sub overflow-hidden flex">
                              <div className="h-full bg-accent w-[62%]" />
                              <div className="h-full bg-highlight w-[24%]" />
                              <div className="h-full bg-line-strong w-[14%]" />
                            </div>

                            <div className="divide-y divide-line text-[11.5px]">
                              <div className="py-1.5 flex items-center justify-between gap-2">
                                <span className="font-medium text-ink truncate">
                                  {mask('발리 여름 비전트립')}
                                </span>
                                <span className="font-mono tabular-nums text-ink-secondary shrink-0">
                                  팀장 2 · 팀원 18 · <strong className="text-status-emerald">94%</strong>
                                </span>
                              </div>
                              <div className="pt-1.5 flex items-center justify-between gap-2">
                                <span className="font-medium text-ink truncate">
                                  {mask('치앙마이 가을 답사팀')}
                                </span>
                                <span className="font-mono tabular-nums text-ink-secondary shrink-0">
                                  팀장 1 · 팀원 7 · <strong className="text-ink">68%</strong>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* VIEW 2: 실무팀장 (Operations View) */}
                      <div
                        role="tabpanel"
                        aria-hidden={activeWelcomeRole.role !== 'PROJECT_ADMIN'}
                        className={`md:col-start-1 md:row-start-1 w-full transition-[opacity,transform] duration-200 ease-out ${
                          activeWelcomeRole.role === 'PROJECT_ADMIN'
                            ? 'block opacity-100 translate-y-0 pointer-events-auto visible z-10'
                            : 'hidden md:block opacity-0 translate-y-1 pointer-events-none invisible z-0'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span className="text-[13px] font-bold text-ink truncate">
                              {mask('3-Tier 사역 일정 · 현장 운영')}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-ink-muted shrink-0">
                              Day 3 · 2026.07.18
                            </span>
                          </div>

                          {/* Miniature 3-Tier Ministry Schedule Timeline */}
                          <div className="rounded-[6px] bg-surface border border-line p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[11.5px]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono tabular-nums text-[11px] text-ink-muted shrink-0">
                                  09:00
                                </span>
                                <span className="w-1.5 h-3.5 rounded-[1px] bg-accent shrink-0" />
                                <span className="font-semibold text-ink truncate">
                                  {mask('현지 협력교회 VBS 워크숍')}
                                </span>
                              </div>
                              <span className="px-1.5 py-0.5 rounded-[3px] bg-status-emerald-soft text-status-emerald text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                                확정
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[11.5px]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono tabular-nums text-[11px] text-ink-muted shrink-0">
                                  14:00
                                </span>
                                <span className="w-1.5 h-3.5 rounded-[1px] bg-highlight shrink-0" />
                                <span className="font-semibold text-ink truncate">
                                  {mask('우붓 마을 방문 및 나눔 사역')}
                                </span>
                              </div>
                              <span className="px-1.5 py-0.5 rounded-[3px] bg-status-blue-soft text-status-blue text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                                차량 2대
                              </span>
                            </div>

                            <div className="hidden md:flex items-center justify-between gap-2 text-[11.5px]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono tabular-nums text-[11px] text-ink-muted shrink-0">
                                  19:30
                                </span>
                                <span className="w-1.5 h-3.5 rounded-[1px] bg-line-strong shrink-0" />
                                <span className="font-semibold text-ink truncate">
                                  {mask('저녁 집회 & 팀 기도제목 나눔')}
                                </span>
                              </div>
                              <span className="px-1.5 py-0.5 rounded-[3px] bg-status-amber-soft text-status-amber text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                                준비중
                              </span>
                            </div>
                          </div>

                          {/* Room & Vehicle Assignment Status */}
                          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                            <div className="rounded-[6px] bg-surface border border-line p-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[11px] text-ink-muted flex items-center gap-1">
                                  <Building2 className="w-3 h-3 shrink-0" />
                                  <span>숙소 호실</span>
                                </span>
                                <span className="text-[12px] font-semibold text-ink tabular-nums block truncate mt-0.5">
                                  101~106호 (18명)
                                </span>
                              </div>
                              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-[3px] bg-status-emerald-soft border border-status-emerald-border text-status-emerald text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                                완료
                              </span>
                            </div>

                            <div className="rounded-[6px] bg-surface border border-line p-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[11px] text-ink-muted flex items-center gap-1">
                                  <Car className="w-3 h-3 shrink-0" />
                                  <span>차량 배차</span>
                                </span>
                                <span className="text-[12px] font-semibold text-ink block truncate mt-0.5">
                                  {mask('1호 밴 · 2호 버스')}
                                </span>
                              </div>
                              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-[3px] bg-status-blue-soft border border-status-blue-border text-status-blue text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                                기사 연동
                              </span>
                            </div>
                          </div>

                          {/* Official Document Status Row — Desktop */}
                          <div className="hidden md:flex rounded-[6px] bg-surface border border-line px-3 py-2 items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                              <span className="text-[12px] font-medium text-ink truncate">
                                {mask('발리 현지 기관 파송확인서 (국·영문)')}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-emerald whitespace-nowrap shrink-0">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>결재 완료 · PDF</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* VIEW 3: 참여 멤버 (Two-Column Field Card Layout) */}
                      <div
                        role="tabpanel"
                        aria-hidden={activeWelcomeRole.role !== 'MEMBER'}
                        className={`md:col-start-1 md:row-start-1 w-full transition-[opacity,transform] duration-200 ease-out ${
                          activeWelcomeRole.role === 'MEMBER'
                            ? 'block opacity-100 translate-y-0 pointer-events-auto visible z-10'
                            : 'hidden md:block opacity-0 translate-y-1 pointer-events-none invisible z-0'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-[13px] font-bold text-ink truncate">
                                {mask('김민수 팀원 · 현장 브리핑')}
                              </span>
                              <span className="hidden sm:inline text-[11px] font-mono tabular-nums text-ink-muted shrink-0">
                                Day 3 · 08:30
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-[4px] bg-status-emerald-soft border border-status-emerald-border text-status-emerald text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                              <WifiOff className="w-3 h-3 shrink-0" />
                              <span>오프라인 준비됨</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-stretch">
                            {/* Left Column: 오늘의 현장 브리핑 (Today's Schedule) */}
                            <div className="rounded-[6px] bg-surface border border-line p-3 flex flex-col justify-between">
                              <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                                <span className="text-[11.5px] font-bold text-ink">
                                  {mask('오늘의 현장 브리핑')}
                                </span>
                                <span className="text-[10.5px] font-mono tabular-nums text-ink-muted">
                                  Today&apos;s Schedule
                                </span>
                              </div>

                              <div className="divide-y divide-line mt-1.5 flex-1 flex flex-col justify-between">
                                <div className="py-1.5 first:pt-0 space-y-0.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10.5px] font-mono tabular-nums font-semibold text-accent inline-flex items-center gap-1">
                                      <Clock className="w-2.5 h-2.5 shrink-0" />
                                      09:00 – 12:00
                                    </span>
                                    <span className="text-[10px] font-semibold text-status-emerald">진행 예정</span>
                                  </div>
                                  <p className="text-[12px] font-semibold text-ink truncate">
                                    {mask('K-Youth 문화 교류 & VBS')}
                                  </p>
                                  <p className="text-[10.5px] text-ink-muted truncate inline-flex items-center gap-1">
                                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                                    <span>{mask('덴파사르 선교센터 1층')}</span>
                                  </p>
                                </div>

                                <div className="py-1.5 space-y-0.5">
                                  <span className="text-[10.5px] font-mono tabular-nums text-ink-muted block">
                                    14:00 – 17:00
                                  </span>
                                  <p className="text-[11.5px] font-semibold text-ink truncate">
                                    {mask('우붓 마을 방문 및 나눔 활동')}
                                  </p>
                                </div>

                                <div className="hidden md:block pt-1.5 space-y-0.5">
                                  <span className="text-[10.5px] font-mono tabular-nums text-ink-muted block">
                                    19:30 – 21:00
                                  </span>
                                  <p className="text-[11px] font-semibold text-ink truncate">
                                    {mask('저녁 집회 & 팀 기도제목 나눔')}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Right Column: 내 배정 숙소·차량 & 오프라인 준비 */}
                            <div className="flex flex-col gap-2.5">
                              <div className="rounded-[6px] bg-surface border border-line p-3 space-y-2 flex-1">
                                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-line">
                                  <span className="text-[11.5px] font-bold text-ink">
                                    내 배정 숙소 · 차량
                                  </span>
                                  <span className="text-[10.5px] font-semibold text-ink-muted">
                                    배정 확정
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-0.5">
                                  <div className="rounded-[4px] bg-elevated border border-line p-2 space-y-0.5">
                                    <span className="text-[10px] text-ink-muted inline-flex items-center gap-1">
                                      <Building2 className="w-2.5 h-2.5 shrink-0" />
                                      <span>숙소 호실</span>
                                    </span>
                                    <span className="text-[13px] font-bold text-ink tabular-nums block">
                                      204호
                                    </span>
                                    <span className="text-[10.5px] text-ink-secondary block truncate">
                                      {mask('선교관 B동 · 2인실')}
                                    </span>
                                  </div>

                                  <div className="rounded-[4px] bg-elevated border border-line p-2 space-y-0.5">
                                    <span className="text-[10px] text-ink-muted inline-flex items-center gap-1">
                                      <Car className="w-2.5 h-2.5 shrink-0" />
                                      <span>탑승 차량</span>
                                    </span>
                                    <span className="text-[13px] font-bold text-ink block truncate">
                                      {mask('1호차 밴')}
                                    </span>
                                    <span className="text-[10.5px] text-ink-secondary block truncate">
                                      김팀장 · 08:20 출발
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="hidden md:block rounded-[6px] bg-surface border border-line p-3 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11.5px] font-bold text-ink inline-flex items-center gap-1.5">
                                    <PhoneCall className="w-3 h-3 text-accent shrink-0" />
                                    <span>오프라인 준비 · 비상연락</span>
                                  </span>
                                  <span className="text-[10.5px] font-semibold text-status-emerald shrink-0">
                                    로컬 저장됨
                                  </span>
                                </div>
                                <p className="text-[11px] text-ink-secondary leading-snug truncate">
                                  {mask('비상연락망 · 여권 사본 · 전체 일정표')}
                                </p>
                                <p className="text-[10.5px] text-ink-muted truncate">
                                  {mask('인솔자 직통 +62-812-3456-7890')}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Preview Window Footer with Direct Role Launch Trigger */}
                  <div className="px-4 sm:px-10 md:px-4 py-3 bg-surface border-t border-line flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-3">
                    <span className="text-[12px] text-ink-secondary leading-relaxed break-keep md:truncate md:min-w-0">
                      {mask(activeWelcomeRole.firstView)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleLaunchDemo(activeWelcomeRole.role)}
                      className="min-h-[44px] md:min-h-0 w-full md:w-auto px-4 md:px-0 rounded-[6px] md:rounded-none bg-accent hover:bg-accent-hover md:bg-transparent md:hover:bg-transparent text-accent-ink md:text-accent md:hover:text-accent-hover text-[13.5px] md:text-[13px] font-semibold md:hover:underline underline-offset-4 transition cursor-pointer inline-flex items-center justify-center md:justify-end gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>이 역할로 바로 체험하기</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Polished 2x2 SaaS Bento Grid (Desktop) & Tabbed Feature Showcase (Mobile < 768px) */}
          <section aria-label="앱 핵심 특징 및 기능 요약" className="space-y-5 sm:space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 border-b border-line pb-4 sm:pb-5">
              <div className="space-y-1">
                <p className="text-[12px] sm:text-[12.5px] font-semibold text-accent">
                  현장 운영 아키텍처
                </p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="text-[22px] sm:text-[28px] font-sans font-bold text-ink tracking-tight leading-snug"
                >
                  현장에 특화된 4대 핵심 기능
                </h2>
              </div>
              <p className="text-[12.5px] sm:text-[13px] text-ink-muted sm:whitespace-nowrap">
                6종 테마 · 단축키 보안 전환(Alt+C) 기본 지원
              </p>
            </div>

            {/* Mobile Segmented Tab Selector (< 768px) */}
            <div
              role="tablist"
              aria-label="핵심 기능 선택"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-[8px] bg-sub border border-line md:hidden"
            >
              {capabilityTabs.map((tab, idx) => {
                const isSelected = activeCapabilityIdx === idx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCapabilityIdx(idx)}
                    className={`min-h-[42px] px-2.5 py-2 rounded-[6px] text-[12.5px] transition cursor-pointer flex items-center justify-center whitespace-nowrap tabular-nums ${
                      isSelected
                        ? 'bg-accent text-accent-ink font-semibold shadow-2xs dark:shadow-none'
                        : 'text-ink-secondary hover:text-ink hover:bg-surface font-medium'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Mobile: Single-card fade showcase | Desktop: 2x2 grid untouched */}
            <div className="grid grid-cols-1 grid-rows-1 md:grid-rows-none md:grid-cols-2 md:gap-6">
              {/* Capability 01: Offline-First Sync Engine */}
              <div
                className={`col-start-1 row-start-1 md:col-auto md:row-auto w-full rounded-[10px] bg-surface border border-line overflow-hidden flex flex-col hover:border-line-strong transition-opacity duration-200 ${
                  activeCapabilityIdx === 0
                    ? 'opacity-100 z-10 pointer-events-auto visible'
                    : 'opacity-0 z-0 pointer-events-none invisible md:opacity-100 md:pointer-events-auto md:visible'
                }`}
              >
                <div className="min-h-[104px] h-auto py-3 md:h-[96px] bg-elevated border-b border-line shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] px-3.5 sm:px-4 flex flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink min-w-0">
                      <Database className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="break-keep md:truncate">오프라인 저장소 준비됨 · 동기화 완료</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-status-emerald-soft border border-status-emerald-border text-status-emerald text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                      <WifiOff className="w-3 h-3 shrink-0" />
                      <span>즉시 열람</span>
                    </span>
                  </div>

                  <div className="rounded-[4px] bg-surface border border-line px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11.5px]">
                    <span className="text-ink-secondary min-w-0 break-keep md:truncate">
                      {mask('사역 일정 24건 · 팀원 명단 18명 · 회계 장부')}
                    </span>
                    <span className="font-semibold text-accent whitespace-nowrap shrink-0">
                      복구 시 자동 병합
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="text-[12px] font-semibold text-ink-muted tabular-nums">
                      01 · 오프라인 우선 저장
                    </div>
                    <h3 className="text-[17px] font-bold text-ink leading-snug break-keep">
                      인터넷이 끊겨도 멈추지 않는 현장 기록
                    </h3>
                    <p className="text-[14px] text-ink-secondary leading-[1.65] break-keep">
                      비행기 안이나 통신 음영 지역에서도 기기에 보관된 일정·명단·장부를 지연 없이 열어보고, 연결이 복구되면 변경 내역을 자동으로 맞춥니다.
                    </p>
                  </div>
                  {!isInstalled && isIOS && (
                    <p className="text-[12px] text-ink-secondary pt-2 border-t border-line mt-2">
                      iOS Safari: 공유 버튼 → <strong className="text-ink">[홈 화면에 추가]</strong>로 앱처럼 설치할 수 있습니다.
                    </p>
                  )}
                </div>
              </div>

              {/* Capability 02: Role-Based Privacy Isolation */}
              <div
                className={`col-start-1 row-start-1 md:col-auto md:row-auto w-full rounded-[10px] bg-surface border border-line overflow-hidden flex flex-col hover:border-line-strong transition-opacity duration-200 ${
                  activeCapabilityIdx === 1
                    ? 'opacity-100 z-10 pointer-events-auto visible'
                    : 'opacity-0 z-0 pointer-events-none invisible md:opacity-100 md:pointer-events-auto md:visible'
                }`}
              >
                <div className="min-h-[104px] h-auto py-3 md:h-[96px] bg-elevated border-b border-line shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] px-3.5 sm:px-4 flex flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink min-w-0">
                      <Lock className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="break-keep md:truncate">{mask('팀원 여권 · 비상연락망 접근 제어')}</span>
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-status-blue-soft border border-status-blue-border text-status-blue text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                      권한별 격리
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[4px] bg-surface border border-line px-2 sm:px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-[11.5px] min-w-0">
                      <span className="inline-flex items-center gap-1 font-medium text-ink min-w-0 truncate">
                        <Unlock className="w-3 h-3 text-status-emerald shrink-0" />
                        <span className="truncate">실무팀장</span>
                      </span>
                      <span className="font-mono tabular-nums text-status-emerald font-semibold shrink-0">
                        M284****
                      </span>
                    </div>
                    <div className="rounded-[4px] bg-surface border border-line px-2 sm:px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-[11.5px] min-w-0">
                      <span className="inline-flex items-center gap-1 font-medium text-ink-muted min-w-0 truncate">
                        <Lock className="w-3 h-3 text-ink-muted shrink-0" />
                        <span className="truncate">참여 팀원</span>
                      </span>
                      <span className="font-mono tabular-nums text-ink-muted shrink-0">
                        ••••••••
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-1.5 flex-1">
                  <div className="text-[12px] font-semibold text-ink-muted tabular-nums">
                    02 · 권한별 접근 격리
                  </div>
                  <h3 className="text-[17px] font-bold text-ink leading-snug break-keep">
                    꼭 필요한 사람에게만 열리는 민감 정보
                  </h3>
                  <p className="text-[14px] text-ink-secondary leading-[1.65] break-keep">
                    로그인 전에는 팀원 명단과 개인정보가 일절 노출되지 않으며, 로그인 후에도 맡은 프로젝트와 역할 범위에 필요한 데이터만 엄격하게 분리해 보여줍니다.
                  </p>
                </div>
              </div>

              {/* Capability 03: One-Touch Security Camouflage (Alt+C) */}
              <div
                className={`col-start-1 row-start-1 md:col-auto md:row-auto w-full rounded-[10px] bg-surface border border-line overflow-hidden flex flex-col hover:border-line-strong transition-opacity duration-200 ${
                  activeCapabilityIdx === 2
                    ? 'opacity-100 z-10 pointer-events-auto visible'
                    : 'opacity-0 z-0 pointer-events-none invisible md:opacity-100 md:pointer-events-auto md:visible'
                }`}
              >
                <div className="min-h-[104px] h-auto py-3 md:h-[96px] bg-elevated border-b border-line shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] px-3.5 sm:px-4 flex flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={toggleSecurityMode}
                        className="px-2 py-0.5 rounded-[4px] bg-surface border border-line-strong hover:border-accent font-mono text-[11px] font-semibold text-ink transition cursor-pointer shrink-0"
                        title="클릭하여 보안 전환 테스트"
                      >
                        Alt + C
                      </button>
                      <span className="text-[12px] font-medium text-ink-secondary min-w-0 truncate">
                        화면 용어 즉시 전환
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isSecurityMode}
                      onClick={toggleSecurityMode}
                      className={`px-2 py-0.5 rounded-[4px] border text-[10.5px] font-semibold transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                        isSecurityMode
                          ? 'bg-highlight-soft border-highlight-border text-highlight'
                          : 'bg-surface border-line-strong text-ink hover:border-accent'
                      }`}
                      title="클릭하여 보안 위장 모드 전환 테스트"
                    >
                      <Shield className="w-3 h-3 shrink-0" />
                      <span>{isSecurityMode ? '위장 모드 ON' : '직접 전환하기'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={toggleSecurityMode}
                    aria-label="보안 전환 미리보기 배지 전환"
                    className={`w-full rounded-[4px] bg-surface border px-2.5 py-1.5 flex items-center justify-between gap-2 text-left transition-colors duration-200 cursor-pointer ${
                      isSecurityMode
                        ? 'border-highlight-border'
                        : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="grid grid-cols-1 grid-rows-1 items-center min-w-0 flex-1">
                      <span
                        className={`col-start-1 row-start-1 text-[11.5px] font-semibold text-ink break-keep md:truncate transition-[opacity,transform] duration-200 ease-out ${
                          isSecurityMode
                            ? 'opacity-0 -translate-y-1 pointer-events-none'
                            : 'opacity-100 translate-y-0'
                        }`}
                      >
                        비전트립 · 주일예배
                      </span>
                      <span
                        className={`col-start-1 row-start-1 text-[11.5px] font-semibold text-highlight break-keep md:truncate transition-[opacity,transform] duration-200 ease-out ${
                          isSecurityMode
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-1 pointer-events-none'
                        }`}
                      >
                        한국문화 교류 캠프 · 문화 페스티벌
                      </span>
                    </span>

                    <span
                      className={`px-1.5 py-0.5 rounded-[3px] border text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                        isSecurityMode
                          ? 'bg-highlight-soft border-highlight-border text-highlight'
                          : 'bg-elevated border-line text-ink-muted'
                      }`}
                    >
                      {isSecurityMode ? '보안 표기됨' : '기본 표기'}
                    </span>
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-1.5 flex-1">
                  <div className="text-[12px] font-semibold text-ink-muted tabular-nums">
                    03 · 원터치 보안 전환
                  </div>
                  <h3 className="text-[17px] font-bold text-ink leading-snug break-keep">
                    {mask('원터치 보안 화면 전환 (Alt+C)')}
                  </h3>
                  <p className="text-[14px] text-ink-secondary leading-[1.65] break-keep">
                    {mask('입국 심사나 공공장소 등 주변 시선이 조심스러운 순간, 단축키 한 번으로 선교 용어 전체를 자연스러운 문화교류 표현으로 즉시 바꿉니다.')}
                  </p>
                </div>
              </div>

              {/* Capability 04: Unified Operations */}
              <div
                className={`col-start-1 row-start-1 md:col-auto md:row-auto w-full rounded-[10px] bg-surface border border-line overflow-hidden flex flex-col hover:border-line-strong transition-opacity duration-200 ${
                  activeCapabilityIdx === 3
                    ? 'opacity-100 z-10 pointer-events-auto visible'
                    : 'opacity-0 z-0 pointer-events-none invisible md:opacity-100 md:pointer-events-auto md:visible'
                }`}
              >
                <div className="min-h-[104px] h-auto py-3 md:h-[96px] bg-elevated border-b border-line shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] px-3.5 sm:px-4 flex flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink min-w-0">
                      <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="break-keep md:truncate">{mask('Day 3 · 우붓 사역 통합 레코드')}</span>
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-status-emerald-soft border border-status-emerald-border text-status-emerald text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                      실시간 연동
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-[10.5px] sm:text-[11px]">
                    <div className="rounded-[4px] bg-surface border border-line px-1.5 sm:px-2 py-1.5 flex items-center justify-between gap-1 min-w-0">
                      <span className="text-ink-muted truncate">{mask('일정')}</span>
                      <span className="font-semibold text-ink tabular-nums shrink-0">14:00</span>
                    </div>
                    <div className="rounded-[4px] bg-surface border border-line px-1.5 sm:px-2 py-1.5 flex items-center justify-between gap-1 min-w-0">
                      <span className="text-ink-muted truncate">숙소</span>
                      <span className="font-semibold text-ink tabular-nums shrink-0">101호</span>
                    </div>
                    <div className="rounded-[4px] bg-surface border border-line px-1.5 sm:px-2 py-1.5 flex items-center justify-between gap-1 min-w-0">
                      <span className="text-ink-muted truncate">공문·재정</span>
                      <span className="font-semibold text-accent shrink-0">PDF</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-1.5 flex-1">
                  <div className="text-[12px] font-semibold text-ink-muted tabular-nums">
                    04 · 통합 운영 워크스페이스
                  </div>
                  <h3 className="text-[17px] font-bold text-ink leading-snug break-keep">
                    {mask('일정·숙소·공문·재정의 단일 연결')}
                  </h3>
                  <p className="text-[14px] text-ink-secondary leading-[1.65] break-keep">
                    {mask('날짜별 사역 일정과 숙소·차량 배정, 협조 공문, 다국가 환율 회계 장부까지 여러 시트에 흩어지기 쉬운 팀 운영을 한곳에서 연결합니다.')}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Step Controls (< 이전 / Dots / 다음 >) */}
            <div className="flex md:hidden items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setActiveCapabilityIdx((prev) => (prev - 1 + 4) % 4)}
                className="min-h-[44px] px-3 rounded-[6px] bg-surface border border-line-strong hover:border-accent text-[13px] font-semibold text-ink inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap shrink-0"
                aria-label="이전 핵심 기능"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>이전</span>
              </button>

              <div
                className="flex items-center justify-center gap-1.5"
                role="tablist"
                aria-label="핵심 기능 카드 단계 표시"
              >
                {capabilityTabs.map((tab, idx) => {
                  const isActive = activeCapabilityIdx === idx;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`${tab.label} 보기`}
                      onClick={() => setActiveCapabilityIdx(idx)}
                      className="p-2 -m-1 cursor-pointer flex items-center justify-center"
                    >
                      <span
                        className={`h-1.5 rounded-full transition-all duration-200 ${
                          isActive ? 'w-5 bg-accent' : 'w-1.5 bg-line-strong'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveCapabilityIdx((prev) => (prev + 1) % 4)}
                className="min-h-[44px] px-3 rounded-[6px] bg-surface border border-line-strong hover:border-accent text-[13px] font-semibold text-ink inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap shrink-0"
                aria-label="다음 핵심 기능"
              >
                <span>다음</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* 3. Compact Closing Action Banner */}
          <section
            aria-label="워크스페이스 시작하기"
            className="rounded-xl bg-surface border border-line p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6"
          >
            <div className="space-y-1.5 max-w-2xl">
              <h2
                style={{ textWrap: 'balance' }}
                className="text-[19px] sm:text-[22px] font-sans font-bold text-ink tracking-tight leading-snug break-keep"
              >
                {mask('다음 비전트립 준비, 지금 바로 시작해 보세요')}
              </h2>
              <p className="text-[13.5px] sm:text-[14px] text-ink-secondary leading-relaxed break-keep">
                {mask('설치 없이 브라우저에서 즉시 데모를 체험하거나 로컬 계정을 생성할 수 있습니다.')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={() => handleLaunchDemo(selectedRoleTab)}
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] sm:h-11 px-5 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink text-[14px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>데모 워크스페이스 열기</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenLogin('login')}
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] sm:h-11 px-5 rounded-[6px] bg-surface hover:bg-surface-hover border border-line-strong hover:border-accent text-ink text-[14px] font-semibold transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4 text-accent" />
                <span>로그인 / 계정 생성</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ================= PAGE 2: 개인정보처리방침 ================= */}
      {activePage === 'privacy' && (
        <article className="py-12 sm:py-16 space-y-12 text-ink max-w-3xl mx-auto">
          <section className="space-y-4 border-b border-line pb-8">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-ink">
              제1장 개인정보 처리 원칙 및 기기 우선 보관
            </h2>
            <p className="text-[16px] sm:text-[16.5px] text-ink-secondary leading-[1.85] break-keep">
              {mask(
                '케이웨이브 미션(이하 "운영기관")이 제공하는 비전트립 ViTA(이하 "서비스")는 이용자의 개인정보 자기결정권과 데이터 주권을 최우선으로 존중하며, 관련 법령을 준수하여 아래와 같이 개인정보처리방침을 수립·공개합니다.'
              )}
            </p>
          </section>

          <div className="space-y-10">
            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제1조 (개인정보의 처리 목적)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                {mask(
                  '서비스는 해외 비전트립 프로젝트 일정 조율, 파견 팀원 비상연락망 및 숙소·수송 배정, 공식 문서 작성, 프로젝트 재정 장부 기록 등 오직 사역 운영 관리 목적에 한하여 최소한의 정보를 처리합니다.'
                )}
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제2조 (기기 우선 격리 저장 원칙)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                모든 사역 데이터와 로컬 계정 정보는 이용자 기기 내부의 안전 저장소에 우선 저장되며, 네트워크 연결이 없는 오프라인 환경에서도 외부 전송 없이 안전하게 동작합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제3조 (제3자 제공 및 광고·트래킹 금지)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                서비스는 어떠한 제3자 광고 네트워크, 행동 분석 트래커 또는 상업적 빅데이터 수집 도구를 포함하지 않습니다. 이용자의 명시적 동의나 법령상 의무 없이 입력 정보를 외부 제3자에게 제공하거나 판매하지 않습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제4조 (용어 마스킹 및 보안 모드)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                {mask(
                  '민감 지역 출입국 또는 현장 점검 시 화면 노출 위험을 줄이기 위해 단축키(Alt+C) 또는 상단 시스템 메뉴에서 즉시 용어 마스킹(보안 모드)을 활성화하여 화면 내 민감 키워드를 중립 용어로 전환할 수 있습니다.'
                )}
              </p>
            </section>

            <section className="space-y-3 rounded-[6px] bg-surface border border-line border-t-2 border-t-accent p-6 sm:p-8 shadow-xs dark:shadow-none">
              <h3 className="text-[18px] font-bold text-ink">
                제5조 (개인정보 보호 문의 및 담당자)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                개인정보 열람, 수정, 삭제 및 보안 관련 문의사항은 아래 공식 연락처로 접수하실 수 있습니다.
              </p>
              <p className="text-[15.5px] font-semibold text-ink pt-1">
                운영기관: 케이웨이브 미션 (K-Wave Mission) · 이메일: admin@kwavemission.org
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ================= PAGE 4: 이용약관 ================= */}
      {activePage === 'terms' && (
        <article className="py-12 sm:py-16 space-y-12 text-ink max-w-3xl mx-auto">
          <section className="space-y-8">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-ink border-b border-line pb-4">
              제1장 총칙
            </h2>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">제1조 (목적)</h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                {mask(
                  '이 약관은 케이웨이브 미션(이하 "운영기관"이라 함)이 제공하는 비전트립 ViTA(Vision Trip Assistant, 이하 "서비스"라 함)의 이용 조건, 오프라인 동기화 절차, 운영기관과 이용자 간의 권리·의무 및 책임 사항을 규정함을 목적으로 합니다.'
                )}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">제2조 (약관의 효력 및 개정)</h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-ink-secondary leading-[1.85]">
                <li>이 약관은 서비스 내 이용약관 페이지에 게시하거나 공지함으로써 효력이 발생합니다.</li>
                <li>운영기관은 관련 법령 및 MIT 오픈소스 라이선스 원칙에 위배되지 않는 범위에서 본 약관을 개정할 수 있습니다.</li>
                <li>변경된 약관의 효력 발생일 이후 계속해서 서비스를 이용하는 경우 변경 약관에 동의한 것으로 간주합니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">제3조 (용어의 정의)</h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-ink-secondary leading-[1.85]">
                <li>"이용자"란 본 약관에 따라 서비스에 접속하여 최고 관리자, 프로젝트 관리자, 참여 멤버 계정 또는 미리보기 체험 모드로 기능을 이용하는 자를 말합니다.</li>
                <li>"프로젝트"란 특정 파견 일정, 팀원 명단, 숙소·차량 물류, 공문 및 재정 장부를 묶어 관리하는 단일 운영 단위를 말합니다.</li>
                <li>"로컬 보관 데이터"란 네트워크 단절 환경에서도 작업이 가능하도록 이용자 기기에 저장되는 사본 데이터를 말합니다.</li>
              </ol>
            </div>
          </section>

          <section className="space-y-8 pt-4">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-ink border-b border-line pb-4">
              제2장 서비스 이용 및 책임
            </h2>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제4조 (서비스의 제공 및 오프라인 동기화)
              </h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-ink-secondary leading-[1.85]">
                <li>서비스는 연중무휴 24시간 제공을 원칙으로 하며, 오프라인 기술을 통해 네트워크 미연결 상태에서도 열람 및 편집을 지원합니다.</li>
                <li>오프라인 상태에서 편집된 내역은 네트워크가 복구되는 시점에 서버 또는 공유 저장소와 순차적으로 동기화됩니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제5조 (이용자의 의무 및 계정 관리)
              </h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-ink-secondary leading-[1.85]">
                <li>이용자는 본인의 계정 정보 및 관리자 권한을 제3자에게 무단 대여하거나 유출하지 않도록 주의해야 합니다.</li>
                <li>팀원별 역할 권한 부여 및 해제는 프로젝트 최고 관리자 또는 권한 위임자의 책임 하에 관리됩니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-ink">
                제6조 (오픈소스 저작권 및 면책)
              </h3>
              <p className="text-[16px] text-ink-secondary leading-[1.85]">
                본 소프트웨어의 소스 코드 및 구조는 MIT License 정책을 따르며, 상세 라이선스 조항 및 무보증 면책 규정은 하단 푸터의 [오픈소스 라이선스(MIT)] 페이지에서 확인할 수 있습니다.
              </p>
            </div>
          </section>
        </article>
      )}

      {/* ================= PAGE 5: 오픈소스 라이선스 (MIT) ================= */}
      {activePage === 'opensource' && (
        <div className="py-12 sm:py-16 space-y-12">
          <section className="rounded-[6px] bg-surface border border-line border-t-2 border-t-accent p-8 sm:p-10 space-y-5 shadow-xs dark:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[13px] font-serif italic text-accent uppercase tracking-[0.12em] block">
                  APPLICATION LICENSE
                </span>
                <h2 className="text-[26px] sm:text-[30px] font-serif lining-nums font-semibold text-ink tracking-tight mt-1">
                  MIT License (The MIT License)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateToPage('techstack')}
                className="h-11 px-6 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[14px] font-bold shadow-sm transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                <span>사용 기술 스택 전체 보기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[16px] text-ink-secondary leading-[1.85] break-keep">
              {mask(
                '비전트립 ViTA(Vision Trip Assistant) 애플리케이션은 전 세계 교회, 선교 단체 및 비영리 현장 팀이 제약 없이 활용·확장할 수 있도록 MIT 오픈소스 라이선스로 배포됩니다.'
              )}
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="border-t border-line-strong pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-ink">허용되는 권리</h3>
              <ul className="space-y-2 text-[15.5px] text-ink-secondary leading-relaxed">
                <li>• 상업적 이용 (Commercial use)</li>
                <li>• 소스 코드 수정 (Modification)</li>
                <li>• 자유로운 배포 (Distribution)</li>
                <li>• 사적·내부 이용 (Private use)</li>
              </ul>
            </div>

            <div className="border-t border-line-strong pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-ink">필수 준수 조건</h3>
              <ul className="space-y-2 text-[15.5px] text-ink-secondary leading-relaxed">
                <li>• 원저작권 표시(Copyright) 유지</li>
                <li>• MIT 라이선스 전문 고지 포함</li>
                <li>• 배포본 내 라이선스 사본 첨부</li>
              </ul>
            </div>

            <div className="border-t border-line-strong pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-ink">책임 제한</h3>
              <ul className="space-y-2 text-[15.5px] text-ink-secondary leading-relaxed">
                <li>• 무보증 제공 (AS-IS)</li>
                <li>• 저작자 법적 배상 책임 면책</li>
                <li>• 사용 결과에 대한 사용자 책임</li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-[20px] font-serif lining-nums font-semibold text-ink">
              MIT License 전문 (Official License Text)
            </h3>
            <pre className="rounded-[6px] bg-surface border border-line p-6 sm:p-8 font-mono text-[13.5px] leading-[1.85] text-ink whitespace-pre-wrap overflow-x-auto">
{`MIT License

Copyright (c) 2026 K-Wave Mission (Vision Trip ViTA)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
            </pre>
          </section>
        </div>
      )}

      {/* ================= PAGE 6: 사용 기술 스택 ================= */}
      {activePage === 'techstack' && (
        <div className="py-12 sm:py-16 space-y-12">
          <section className="space-y-4 border-b border-line pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-[24px] sm:text-[26px] font-serif lining-nums font-semibold text-ink tracking-tight">
                이 앱에서 사용된 핵심 기술 스택
              </h2>
              <p className="text-[16px] text-ink-secondary leading-[1.8]">
                비전트립 ViTA의 안정적인 오프라인 작동, 초고속 렌더링 및 모던 워크스페이스 인터페이스를 구성하는 실제 패키지 및 오픈소스 라이선스 목록입니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigateToPage('opensource')}
              className="h-11 px-5 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-line-strong dark:text-ink text-[14px] font-semibold transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <span>MIT 라이선스 전문 보기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* Mobile Card List (< 768px) */}
          <div className="md:hidden divide-y divide-line border-t-2 border-t-accent border-b border-line bg-surface rounded-[4px] shadow-xs dark:shadow-none">
            {TECH_STACK_LIST.map((item) => (
              <div key={item.name} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-ink-muted">{item.category}</span>
                  <span className="text-[11.5px] font-mono tabular-nums text-highlight font-semibold shrink-0">
                    {item.version} · {item.license}
                  </span>
                </div>
                <p className="text-[15px] font-bold text-ink">{item.name}</p>
                <p className="text-[13.5px] text-ink-secondary leading-relaxed break-keep">
                  {item.purpose}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block border-t-2 border-t-accent border-b border-line overflow-x-auto bg-surface rounded-[4px] shadow-xs dark:shadow-none">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-elevated border-b border-line text-[13.5px] font-bold text-ink">
                  <th className="py-4 px-5 w-40">영역</th>
                  <th className="py-4 px-5 w-60">기술 / 패키지명</th>
                  <th className="py-4 px-5 w-32">버전</th>
                  <th className="py-4 px-5 w-32">라이선스</th>
                  <th className="py-4 px-5">적용 역할</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[15px]">
                {TECH_STACK_LIST.map((item) => (
                  <tr key={item.name} className="hover:bg-surface-hover transition">
                    <td className="py-4 px-5 font-medium text-ink-muted">{item.category}</td>
                    <td className="py-4 px-5 font-bold text-ink">{item.name}</td>
                    <td className="py-4 px-5 font-mono tabular-nums text-ink-secondary">
                      {item.version}
                    </td>
                    <td className="py-4 px-5 font-mono tabular-nums font-semibold text-highlight">
                      {item.license}
                    </td>
                    <td className="py-4 px-5 text-ink-secondary leading-relaxed">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-[6px] bg-surface border border-line p-6 sm:p-8 text-[15px] text-ink-secondary leading-[1.8]">
            <strong className="text-ink">서드파티 라이선스 고지:</strong> 위에 명시된 모든 오픈소스 패키지는 각 저작권자의 라이선스(MIT, Apache-2.0, ISC, BSD-2-Clause) 규정을 준수하여 사용되었으며, 전체 프로젝트는{' '}
            <strong className="text-ink">MIT License</strong>를 따릅니다.
          </div>
        </div>
      )}

      {/* ================= PAGE 7: 개발자 및 운영사 안내 ================= */}
      {activePage === 'developer' && (
        <div className="py-8 sm:py-14 space-y-8 sm:space-y-10">
          <section className="rounded-[6px] border border-line border-t-2 border-t-accent bg-surface p-6 sm:p-10 space-y-4 shadow-xs dark:shadow-none">
            <span className="text-[13px] font-serif italic tracking-[0.12em] uppercase text-accent block">
              ORGANIZATION &amp; ENGINEERING
            </span>
            <h2 className="text-[24px] sm:text-[30px] font-serif lining-nums font-semibold text-ink tracking-tight">
              {mask('케이웨이브 미션 사역지원팀 (K-Wave Mission)')}
            </h2>
            <p className="text-[15.5px] sm:text-[16px] text-ink-secondary leading-[1.8] sm:leading-[1.85] break-keep max-w-3xl">
              {mask(
                '글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다. 디지털 기술을 통해 열방의 다음 세대와 선교 현장을 신뢰성 있게 연결합니다.'
              )}
            </p>
            <dl className="pt-4 sm:pt-5 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-[14.5px] text-ink-secondary">
              <div className="flex gap-2">
                <dt className="font-semibold text-ink shrink-0">소재지</dt>
                <dd>대한민국, 인도네시아</dd>
              </div>
              <div className="flex gap-2 tabular-nums">
                <dt className="font-semibold text-ink shrink-0">비영리단체 고유번호</dt>
                <dd>106-82-76139</dd>
              </div>
              <div className="flex gap-2 min-w-0">
                <dt className="font-semibold text-ink shrink-0">연대 운동</dt>
                <dd className="min-w-0 truncate">
                  <a
                    href="https://nettodot.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink hover:text-accent dark:text-ink dark:hover:text-accent hover:underline underline-offset-4 transition-colors"
                  >
                    Net-to-Dot Movement (nettodot.org)
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="border-t border-line-strong pt-5 sm:pt-6 space-y-3.5 sm:space-y-4">
              <span className="text-[13px] font-serif italic uppercase tracking-[0.12em] text-accent block">
                공식 문의 및 기술 지원
              </span>
              <h3 className="text-[20px] font-serif lining-nums font-semibold text-ink">
                Direct Support &amp; Partnership
              </h3>
              <p className="text-[15.5px] text-ink-secondary leading-[1.8] break-keep">
                {mask('도입 문의, 기능 제안, 버그 제보 및 선교 단체 맞춤 구축 상담은 아래 공식 이메일로 연락해 주세요.')}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="mailto:admin@kwavemission.org"
                  className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] sm:h-11 px-6 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink font-bold shadow-sm text-[14.5px] inline-flex items-center justify-center gap-2 transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>admin@kwavemission.org</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="border-t border-line-strong pt-6 space-y-4">
              <span className="text-[13px] font-serif italic uppercase tracking-[0.12em] text-accent block">
                제작 원칙 및 라이선스
              </span>
              <h3 className="text-[20px] font-serif lining-nums font-semibold text-ink">
                선명한 가독성 · 오프라인 안정성 · MIT
              </h3>
              <p className="text-[15.5px] text-ink-secondary leading-[1.8] break-keep">
                야외와 모바일 환경에서도 눈이 편안하고 명료하게 읽히는 타이포그래피, 끊김 없는 오프라인 동작, 그리고 MIT 오픈소스 정신을 지향합니다.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigateToPage('opensource')}
                  className="min-h-[44px] sm:h-11 px-5 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-line-strong dark:text-ink text-[14px] font-semibold transition cursor-pointer"
                >
                  MIT 라이선스 보기
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('techstack')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center text-[13.5px] font-medium text-ink-secondary hover:text-ink dark:text-ink-secondary dark:hover:text-ink hover:underline underline-offset-4 transition cursor-pointer"
                >
                  사용 기술 스택 보기
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </ViTALayout>
  );
}
