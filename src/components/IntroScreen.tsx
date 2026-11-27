import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  Lock,
  Mail,
  ExternalLink,
  LayoutDashboard,
  UserPlus,
  WifiOff,
  Shield,
  Compass,
  LogIn,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { useTheme } from '../context/ThemeContext';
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
  firstView: string;
  benefits: readonly [string, string];
}

const WELCOME_ROLE_PREVIEWS: readonly WelcomeRolePreview[] = [
  {
    role: 'SUPER_ADMIN',
    shortLabel: '총괄 단장',
    audience: '현지 선교사 · 파견 총괄자',
    firstView: '다국가 일정·권한 통합 관제',
    benefits: [
      '여러 국가와 시기별 비전트립 일정을 한눈에 살피고 표준 양식으로 간편하게 이어갑니다.',
      '프로젝트마다 팀장과 담당자를 지정해 민감한 명단과 재정 기록이 섞이지 않도록 보호합니다.',
    ],
  },
  {
    role: 'PROJECT_ADMIN',
    shortLabel: '실무 팀장',
    audience: '사역팀장 · 회계·물류 간사',
    firstView: '사역 일정·숙소·차량·재정 장부',
    benefits: [
      '날짜별 사역 일정과 숙소 호실, 차량 탑승, 비상연락망을 누락 없이 빈틈없이 챙깁니다.',
      '현지 기관 협조 공문과 환율·영수증 기반 결산 장부를 깔끔하게 정리해 팀과 나눕니다.',
    ],
  },
  {
    role: 'TEAM_MEMBER',
    shortLabel: '참여 팀원',
    audience: '비전트립 참가 성도 · 청년 팀원',
    firstView: '내 일정·숙소·탑승 차량 안내',
    benefits: [
      '복잡한 관리 화면 없이 내게 배정된 일정, 숙소 호실, 차량과 개인 준비물만 차분히 확인합니다.',
      '비행기 안이나 인터넷이 끊긴 지역에서도 기기에 저장된 여정과 비상연락처를 바로 열어봅니다.',
    ],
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
  const { mask, terms } = useSecurityCamouflage();
  const { isDark, toggleTheme } = useTheme();
  const [activePage, setActivePage] = useState<IntroPageId>(initialPage);
  const [selectedRoleTab, setSelectedRoleTab] = useState<DemoPersonaRole>('SUPER_ADMIN');

  const { isInstalled, isIOS } = usePWAInstall();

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
    <header className="w-full px-6 sm:px-10 lg:px-12 pt-4 sm:pt-8">
      <div className="flex items-center justify-between gap-4 w-full max-w-[1160px] mx-auto pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16">
        <button
          type="button"
          onClick={() => navigateToPage('overview')}
          className="flex items-center text-left cursor-pointer group min-w-0"
          title={`${terms.brandName} 홈으로`}
        >
          <ViTABrandMark brandName={terms.brandName} brandSub={terms.brandSub} />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] hover:text-[#1B4332] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:text-[#E2C38B] transition cursor-pointer flex items-center justify-center shrink-0"
            title={isDark ? '주간 라이트 모드로 전환' : '야간 / 저조도 현장 모드로 전환'}
            aria-label={isDark ? '주간 라이트 모드로 전환' : '야간 저조도 현장 모드로 전환'}
            aria-pressed={isDark}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isClosable && onClose && (
            <button
              type="button"
              onClick={handleClosePage}
              className="h-9 px-4 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:hover:border-[#F7F4ED]/50 text-[13px] font-semibold dark:text-[#F7F4ED] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isDemoSession ? '체험 화면으로 복귀' : '작업 화면으로 복귀'}</span>
            </button>
          )}

          {hasActiveSession && !isDemoSession && onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="h-9 px-4 rounded-[4px] bg-white hover:bg-[#FEF2F2] border border-[#CBD5E1] hover:border-[#FECACA] text-[#0F172A] hover:text-[#B91C1C] dark:bg-[#302422] dark:hover:bg-[#2D1919] dark:border-[#F7F4ED]/25 dark:hover:border-[#FCA5A5]/50 text-[13px] font-semibold dark:text-[#F7F4ED] dark:hover:text-[#FCA5A5] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>로그아웃</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenLogin('login')}
              className="h-9 px-4 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:hover:border-[#F7F4ED]/50 text-[13px] font-semibold dark:text-[#F7F4ED] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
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
      header={introHeader}
      onNavigateFooterPage={navigateToPage}
      activeFooterPage={activePage}
    >
      {/* Sub-page clean inline return link + centered editorial hero */}
      {activePage !== 'overview' && (
        <>
          <div className="pt-6 sm:pt-8 flex items-center">
            <button
              type="button"
              onClick={() => navigateToPage('overview')}
              className="text-[13.5px] font-semibold text-[#0F172A] hover:text-[#1B4332] dark:text-[#F7F4ED] dark:hover:text-[#E2C38B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
        <div className="py-8 sm:py-10 space-y-10 sm:space-y-12">
          <div className="space-y-12 sm:space-y-14">
            {/* 7:5 Editorial Hero Split */}
            <section
              aria-label="앱 특징 및 핵심 소개"
              className="pb-10 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left 7 Columns */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-7">
                  <div className="space-y-4">
                    <p className="text-[13px] font-serif italic tracking-[0.14em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                      FIELD EDITION · ALL-IN-ONE
                    </p>
                    <h1
                      style={{ textWrap: 'balance' }}
                      className="text-[30px] sm:text-[42px] lg:text-[46px] font-serif lining-nums font-semibold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] leading-[1.22] break-keep"
                    >
                      {mask('끊김 없는 여정과 팀워크를 위한 현장 운영 플랫폼')}
                    </h1>

                    <p className="text-[15.5px] sm:text-[16.5px] text-[#334155] dark:text-[#C7C1B5] leading-[1.75] max-w-2xl break-keep">
                      {mask(
                        '파견 단장, 실무 팀장, 참여 팀원까지 역할에 맞는 화면을 나누고, 인터넷이 끊기는 이동 중에도 멈춤 없이 함께 일할 수 있는 올인원 사역 운영 공간입니다.'
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleLaunchDemo(selectedRoleTab)}
                      className="h-11 px-6 rounded-[4px] bg-[#1B4332] text-white hover:bg-[#143326] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:hover:bg-[#FFFFFF] text-[14.5px] font-bold shadow-sm transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Compass className="w-4 h-4" />
                      <span>둘러보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenLogin('register')}
                      className="h-11 px-6 rounded-[4px] bg-white text-[#0F172A] border border-[#CBD5E1] hover:bg-[#F1F5F9] hover:border-[#1B4332] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/25 dark:hover:bg-[#3B2D2A] dark:hover:border-[#F7F4ED]/50 text-[14.5px] font-semibold transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>로컬 계정 만들기</span>
                    </button>
                  </div>
                </div>

                {/* Right 5 Columns: Role Journey Preview Card */}
                <div className="lg:col-span-5 flex">
                  <div className="w-full bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B] rounded-[6px] p-6 flex flex-col justify-between space-y-5 shadow-xs dark:shadow-none">
                    <div className="space-y-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[12px] font-serif italic tracking-[0.12em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                          ROLE JOURNEY
                        </span>
                        <span className="text-[12.5px] text-[#64748B] dark:text-[#948E82]">
                          역할별 맞춤 화면
                        </span>
                      </div>

                      {/* Interactive 3-Role Switcher */}
                      <div
                        role="tablist"
                        aria-label="역할별 화면 미리보기 선택"
                        className="grid grid-cols-3 gap-1 p-1 rounded-[4px] bg-[#F1F5F9] dark:bg-[#1A1110] border border-[#E2E8F0] dark:border-[#F7F4ED]/16"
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
                              className={`py-2 px-2 rounded-[3px] text-[12.5px] transition cursor-pointer whitespace-nowrap truncate ${
                                isSelected
                                  ? 'bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110] font-bold shadow-xs dark:shadow-none'
                                  : 'text-[#334155] hover:text-[#0F172A] hover:bg-white/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] font-semibold'
                              }`}
                            >
                              {item.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      {/* Selected Role Details */}
                      <motion.div
                        key={activeWelcomeRole.role}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="space-y-4 pt-1"
                      >
                        <div className="space-y-2 pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                          <div className="flex items-baseline justify-between gap-3 text-[13px]">
                            <span className="text-[#64748B] dark:text-[#948E82] shrink-0">주요 대상</span>
                            <span className="text-[#334155] dark:text-[#C7C1B5] font-medium text-right break-keep">
                              {mask(activeWelcomeRole.audience)}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                            <span className="text-[#64748B] dark:text-[#948E82] shrink-0">첫 화면</span>
                            <span className="text-[#0F172A] dark:text-[#F7F4ED] font-semibold text-right break-keep">
                              {mask(activeWelcomeRole.firstView)}
                            </span>
                          </div>
                        </div>

                        <ul className="space-y-3">
                          {activeWelcomeRole.benefits.map((benefit, idx) => (
                            <li key={benefit} className="flex items-start gap-2.5 text-[13.5px] leading-[1.65] text-[#334155] dark:text-[#C7C1B5] break-keep">
                              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#B45309] dark:text-[#E2C38B] pt-0.5 shrink-0">
                                0{idx + 1}
                              </span>
                              <span>{mask(benefit)}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleLaunchDemo(activeWelcomeRole.role)}
                        className="text-[13px] font-semibold text-[#334155] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>이 시점으로 체험</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenLogin('register')}
                        className="text-[13px] font-semibold text-[#1B4332] hover:text-[#143326] dark:text-[#E2C38B] dark:hover:text-[#F7F4ED] hover:underline underline-offset-4 transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>로컬 계정 만들기</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* De-Boxed 4-Column Editorial Magazine Grid */}
            <section aria-label="앱 핵심 특징 및 기능 요약" className="space-y-6">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[12.5px] font-serif italic tracking-[0.14em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                    CURATED CAPABILITIES
                  </p>
                  <h2 className="text-[22px] sm:text-[26px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight">
                    현장에 특화된 4대 핵심 기능
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#948E82]">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#E2C38B]">01</span>
                      <span className="font-serif italic tracking-[0.12em] uppercase">OFFLINE</span>
                    </div>
                    <WifiOff className="w-3.5 h-3.5 text-[#334155] dark:text-[#C7C1B5]" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED] leading-snug break-keep">
                    인터넷이 없어도 이어지는 기록
                  </h3>
                  <p className="text-[14px] text-[#334155] dark:text-[#C7C1B5] leading-[1.75] break-keep">
                    비행기 안이나 통신이 닿지 않는 지역에서도 기기에 안전하게 보관된 일정을 바로 열어보고, 연결이 복구되면 팀원들과 자동으로 맞춥니다.
                  </p>
                  {!isInstalled && isIOS && (
                    <p className="text-[12.5px] text-[#334155] dark:text-[#C7C1B5] bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[4px] px-3 py-1.5 mt-2">
                      iOS: Safari 공유 → <strong className="text-[#0F172A] dark:text-[#F7F4ED]">[홈 화면에 추가]</strong>
                    </p>
                  )}
                </div>

                <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#948E82]">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#E2C38B]">02</span>
                      <span className="font-serif italic tracking-[0.12em] uppercase">PRIVACY</span>
                    </div>
                    <Lock className="w-3.5 h-3.5 text-[#334155] dark:text-[#C7C1B5]" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED] leading-snug break-keep">
                    꼭 필요한 사람에게만 열리는 정보
                  </h3>
                  <p className="text-[14px] text-[#334155] dark:text-[#C7C1B5] leading-[1.75] break-keep">
                    로그인 전에는 팀원 명단이 외부에 노출되지 않으며, 로그인 후에도 각자 맡은 프로젝트와 역할에 꼭 필요한 정보만 보여줍니다.
                  </p>
                </div>

                <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#948E82]">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#E2C38B]">03</span>
                      <span className="font-serif italic tracking-[0.12em] uppercase">PROTECTION</span>
                    </div>
                    <Shield className="w-3.5 h-3.5 text-[#334155] dark:text-[#C7C1B5]" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED] leading-snug break-keep">
                    {mask('원터치 보안 화면 전환 (Alt+C)')}
                  </h3>
                  <p className="text-[14px] text-[#334155] dark:text-[#C7C1B5] leading-[1.75] break-keep">
                    {mask('입국 심사나 공공장소 등 주변 시선이 조심스러운 순간, 단축키 한 번으로 화면 속 선교 용어를 자연스러운 문화교류 표현으로 바꿉니다.')}
                  </p>
                </div>

                <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#948E82]">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#E2C38B]">04</span>
                      <span className="font-serif italic tracking-[0.12em] uppercase">HARMONY</span>
                    </div>
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#334155] dark:text-[#C7C1B5]" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED] leading-snug break-keep">
                    {mask('일정·숙소·공문·재정의 조화')}
                  </h3>
                  <p className="text-[14px] text-[#334155] dark:text-[#C7C1B5] leading-[1.75] break-keep">
                    {mask('날짜별 사역 일정과 숙소·차량 배정, 협조 공문, 다국가 환율 회계 장부까지 흩어지기 쉬운 팀 운영을 한 권의 노트처럼 정리합니다.')}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================= PAGE 2: 개인정보처리방침 ================= */}
      {activePage === 'privacy' && (
        <article className="py-12 sm:py-16 space-y-12 text-[#0F172A] dark:text-[#F7F4ED] max-w-3xl mx-auto">
          <section className="space-y-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 pb-8">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED]">
              제1장 개인정보 처리 원칙 및 기기 우선 보관
            </h2>
            <p className="text-[16px] sm:text-[16.5px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85] break-keep">
              {mask(
                '케이웨이브 미션(이하 "운영기관")이 제공하는 비전트립 ViTA(이하 "서비스")는 이용자의 개인정보 자기결정권과 데이터 주권을 최우선으로 존중하며, 관련 법령을 준수하여 아래와 같이 개인정보처리방침을 수립·공개합니다.'
              )}
            </p>
          </section>

          <div className="space-y-10">
            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제1조 (개인정보의 처리 목적)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                {mask(
                  '서비스는 해외 비전트립 프로젝트 일정 조율, 파견 팀원 비상연락망 및 숙소·수송 배정, 공식 문서 작성, 프로젝트 재정 장부 기록 등 오직 사역 운영 관리 목적에 한하여 최소한의 정보를 처리합니다.'
                )}
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제2조 (기기 우선 격리 저장 원칙)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                모든 사역 데이터와 로컬 계정 정보는 이용자 기기 내부의 안전 저장소에 우선 저장되며, 네트워크 연결이 없는 오프라인 환경에서도 외부 전송 없이 안전하게 동작합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제3조 (제3자 제공 및 광고·트래킹 금지)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                서비스는 어떠한 제3자 광고 네트워크, 행동 분석 트래커 또는 상업적 빅데이터 수집 도구를 포함하지 않습니다. 이용자의 명시적 동의나 법령상 의무 없이 입력 정보를 외부 제3자에게 제공하거나 판매하지 않습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제4조 (용어 마스킹 및 보안 모드)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                {mask(
                  '민감 지역 출입국 또는 현장 점검 시 화면 노출 위험을 줄이기 위해 단축키(Alt+C) 또는 상단 시스템 메뉴에서 즉시 용어 마스킹(보안 모드)을 활성화하여 화면 내 민감 키워드를 중립 용어로 전환할 수 있습니다.'
                )}
              </p>
            </section>

            <section className="space-y-3 rounded-[6px] bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 p-6 sm:p-8 shadow-xs dark:shadow-none">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제5조 (개인정보 보호 문의 및 담당자)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                개인정보 열람, 수정, 삭제 및 보안 관련 문의사항은 아래 공식 연락처로 접수하실 수 있습니다.
              </p>
              <p className="text-[15.5px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] pt-1">
                운영기관: 케이웨이브 미션 (K-Wave Mission) · 이메일: admin@kwavemission.org
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ================= PAGE 4: 이용약관 ================= */}
      {activePage === 'terms' && (
        <article className="py-12 sm:py-16 space-y-12 text-[#0F172A] dark:text-[#F7F4ED] max-w-3xl mx-auto">
          <section className="space-y-8">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 pb-4">
              제1장 총칙
            </h2>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">제1조 (목적)</h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                {mask(
                  '이 약관은 케이웨이브 미션(이하 "운영기관"이라 함)이 제공하는 비전트립 ViTA(Vision Trip Assistant, 이하 "서비스"라 함)의 이용 조건, 오프라인 동기화 절차, 운영기관과 이용자 간의 권리·의무 및 책임 사항을 규정함을 목적으로 합니다.'
                )}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">제2조 (약관의 효력 및 개정)</h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                <li>이 약관은 서비스 내 이용약관 페이지에 게시하거나 공지함으로써 효력이 발생합니다.</li>
                <li>운영기관은 관련 법령 및 MIT 오픈소스 라이선스 원칙에 위배되지 않는 범위에서 본 약관을 개정할 수 있습니다.</li>
                <li>변경된 약관의 효력 발생일 이후 계속해서 서비스를 이용하는 경우 변경 약관에 동의한 것으로 간주합니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">제3조 (용어의 정의)</h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                <li>"이용자"란 본 약관에 따라 서비스에 접속하여 최고 관리자, 프로젝트 관리자, 참여 멤버 계정 또는 미리보기 체험 모드로 기능을 이용하는 자를 말합니다.</li>
                <li>"프로젝트"란 특정 파견 일정, 팀원 명단, 숙소·차량 물류, 공문 및 재정 장부를 묶어 관리하는 단일 운영 단위를 말합니다.</li>
                <li>"로컬 보관 데이터"란 네트워크 단절 환경에서도 작업이 가능하도록 이용자 기기에 저장되는 사본 데이터를 말합니다.</li>
              </ol>
            </div>
          </section>

          <section className="space-y-8 pt-4">
            <h2 className="text-[22px] sm:text-[24px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 pb-4">
              제2장 서비스 이용 및 책임
            </h2>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제4조 (서비스의 제공 및 오프라인 동기화)
              </h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                <li>서비스는 연중무휴 24시간 제공을 원칙으로 하며, 오프라인 기술을 통해 네트워크 미연결 상태에서도 열람 및 편집을 지원합니다.</li>
                <li>오프라인 상태에서 편집된 내역은 네트워크가 복구되는 시점에 서버 또는 공유 저장소와 순차적으로 동기화됩니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제5조 (이용자의 의무 및 계정 관리)
              </h3>
              <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                <li>이용자는 본인의 계정 정보 및 관리자 권한을 제3자에게 무단 대여하거나 유출하지 않도록 주의해야 합니다.</li>
                <li>팀원별 역할 권한 부여 및 해제는 프로젝트 최고 관리자 또는 권한 위임자의 책임 하에 관리됩니다.</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                제6조 (오픈소스 저작권 및 면책)
              </h3>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85]">
                본 소프트웨어의 소스 코드 및 구조는 MIT License 정책을 따르며, 상세 라이선스 조항 및 무보증 면책 규정은 하단 푸터의 [오픈소스 라이선스(MIT)] 페이지에서 확인할 수 있습니다.
              </p>
            </div>
          </section>
        </article>
      )}

      {/* ================= PAGE 5: 오픈소스 라이선스 (MIT) ================= */}
      {activePage === 'opensource' && (
        <div className="py-12 sm:py-16 space-y-12">
          <section className="rounded-[6px] bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 p-8 sm:p-10 space-y-5 shadow-xs dark:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[13px] font-serif italic text-[#1B4332] dark:text-[#E2C38B] uppercase tracking-[0.12em] block">
                  APPLICATION LICENSE
                </span>
                <h2 className="text-[26px] sm:text-[30px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight mt-1">
                  MIT License (The MIT License)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateToPage('techstack')}
                className="h-11 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14px] font-bold shadow-sm transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                <span>사용 기술 스택 전체 보기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85] break-keep">
              {mask(
                '비전트립 ViTA(Vision Trip Assistant) 애플리케이션은 전 세계 교회, 선교 단체 및 비영리 현장 팀이 제약 없이 활용·확장할 수 있도록 MIT 오픈소스 라이선스로 배포됩니다.'
              )}
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">허용되는 권리</h3>
              <ul className="space-y-2 text-[15.5px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
                <li>• 상업적 이용 (Commercial use)</li>
                <li>• 소스 코드 수정 (Modification)</li>
                <li>• 자유로운 배포 (Distribution)</li>
                <li>• 사적·내부 이용 (Private use)</li>
              </ul>
            </div>

            <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">필수 준수 조건</h3>
              <ul className="space-y-2 text-[15.5px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
                <li>• 원저작권 표시(Copyright) 유지</li>
                <li>• MIT 라이선스 전문 고지 포함</li>
                <li>• 배포본 내 라이선스 사본 첨부</li>
              </ul>
            </div>

            <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-6 space-y-3">
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">책임 제한</h3>
              <ul className="space-y-2 text-[15.5px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
                <li>• 무보증 제공 (AS-IS)</li>
                <li>• 저작자 법적 배상 책임 면책</li>
                <li>• 사용 결과에 대한 사용자 책임</li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-[20px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED]">
              MIT License 전문 (Official License Text)
            </h3>
            <pre className="rounded-[6px] bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 p-6 sm:p-8 font-mono text-[13.5px] leading-[1.85] text-[#0F172A] dark:text-[#F7F4ED] whitespace-pre-wrap overflow-x-auto">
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
          <section className="space-y-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-[24px] sm:text-[26px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight">
                이 앱에서 사용된 핵심 기술 스택
              </h2>
              <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.8]">
                비전트립 ViTA의 안정적인 오프라인 작동, 초고속 렌더링 및 모던 워크스페이스 인터페이스를 구성하는 실제 패키지 및 오픈소스 라이선스 목록입니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigateToPage('opensource')}
              className="h-11 px-5 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:hover:border-[#F7F4ED]/50 dark:text-[#F7F4ED] text-[14px] font-semibold transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <span>MIT 라이선스 전문 보기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          <div className="border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 overflow-x-auto bg-white dark:bg-[#261C1A] rounded-[4px] shadow-xs dark:shadow-none">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[#F8FAFC] dark:bg-[#302422] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 text-[13.5px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                  <th className="py-4 px-5 w-40">영역</th>
                  <th className="py-4 px-5 w-60">기술 / 패키지명</th>
                  <th className="py-4 px-5 w-32">버전</th>
                  <th className="py-4 px-5 w-32">라이선스</th>
                  <th className="py-4 px-5">적용 역할</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 text-[15px]">
                {TECH_STACK_LIST.map((item) => (
                  <tr key={item.name} className="hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/80 transition">
                    <td className="py-4 px-5 font-medium text-[#64748B] dark:text-[#948E82]">{item.category}</td>
                    <td className="py-4 px-5 font-bold text-[#0F172A] dark:text-[#F7F4ED]">{item.name}</td>
                    <td className="py-4 px-5 font-mono tabular-nums text-[#334155] dark:text-[#C7C1B5]">
                      {item.version}
                    </td>
                    <td className="py-4 px-5 font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#E2C38B]">
                      {item.license}
                    </td>
                    <td className="py-4 px-5 text-[#334155] dark:text-[#C7C1B5] leading-relaxed">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-[6px] bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 p-6 sm:p-8 text-[15px] text-[#334155] dark:text-[#C7C1B5] leading-[1.8]">
            <strong className="text-[#0F172A] dark:text-[#F7F4ED]">서드파티 라이선스 고지:</strong> 위에 명시된 모든 오픈소스 패키지는 각 저작권자의 라이선스(MIT, Apache-2.0, ISC, BSD-2-Clause) 규정을 준수하여 사용되었으며, 전체 프로젝트는{' '}
            <strong className="text-[#0F172A] dark:text-[#F7F4ED]">MIT License</strong>를 따릅니다.
          </div>
        </div>
      )}

      {/* ================= PAGE 7: 개발자 및 운영사 안내 ================= */}
      {activePage === 'developer' && (
        <div className="py-12 sm:py-16 space-y-12">
          <section className="rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 bg-white dark:bg-[#261C1A] p-8 sm:p-10 space-y-4 shadow-xs dark:shadow-none">
            <span className="text-[13px] font-serif italic tracking-[0.12em] uppercase text-[#1B4332] dark:text-[#E2C38B] block">
              ORGANIZATION &amp; ENGINEERING
            </span>
            <h2 className="text-[26px] sm:text-[30px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight">
              {mask('케이웨이브 미션 사역지원팀 (K-Wave Mission)')}
            </h2>
            <p className="text-[16px] text-[#334155] dark:text-[#C7C1B5] leading-[1.85] break-keep max-w-3xl">
              {mask(
                '글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다. 디지털 기술을 통해 열방의 다음 세대와 선교 현장을 신뢰성 있게 연결합니다.'
              )}
            </p>
            <dl className="pt-5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/16 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-[14.5px] text-[#334155] dark:text-[#C7C1B5]">
              <div className="flex gap-2">
                <dt className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] shrink-0">주소</dt>
                <dd>경기도 부천시 원미구 역곡로 19번길 108동 803호</dd>
              </div>
              <div className="flex gap-2 tabular-nums">
                <dt className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] shrink-0">비영리단체 고유번호</dt>
                <dd>141-82-83410</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] shrink-0">카카오톡</dt>
                <dd className="font-semibold text-[#0F172A] dark:text-[#F7F4ED]">kwavemission</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] shrink-0">연대 운동</dt>
                <dd>
                  <a
                    href="https://nettodot.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#0F172A] hover:text-[#1B4332] dark:text-[#F7F4ED] dark:hover:text-[#E2C38B] hover:underline underline-offset-4 transition-colors"
                  >
                    Net-to-Dot Movement Member (nettodot.org)
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-6 space-y-4">
              <span className="text-[13px] font-serif italic uppercase tracking-[0.12em] text-[#1B4332] dark:text-[#E2C38B] block">
                공식 문의 및 기술 지원
              </span>
              <h3 className="text-[20px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED]">
                Direct Support &amp; Partnership
              </h3>
              <p className="text-[15.5px] text-[#334155] dark:text-[#C7C1B5] leading-[1.8]">
                {mask('도입 문의, 기능 제안, 버그 제보 및 선교 단체 맞춤 구축 상담은 공식 이메일 또는 카카오톡(kwavemission)으로 연락해 주세요.')}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="mailto:admin@kwavemission.org"
                  className="h-11 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] font-bold shadow-sm text-[14.5px] inline-flex items-center gap-2 transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>admin@kwavemission.org</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="border-t border-[#CBD5E1] dark:border-[#F7F4ED]/20 pt-6 space-y-4">
              <span className="text-[13px] font-serif italic uppercase tracking-[0.12em] text-[#1B4332] dark:text-[#E2C38B] block">
                제작 원칙 및 라이선스
              </span>
              <h3 className="text-[20px] font-serif lining-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED]">
                선명한 가독성 · 오프라인 안정성 · MIT
              </h3>
              <p className="text-[15.5px] text-[#334155] dark:text-[#C7C1B5] leading-[1.8] break-keep">
                야외와 모바일 환경에서도 눈이 편안하고 명료하게 읽히는 타이포그래피, 끊김 없는 오프라인 동작, 그리고 MIT 오픈소스 정신을 지향합니다.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigateToPage('opensource')}
                  className="h-11 px-5 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:hover:border-[#F7F4ED]/50 dark:text-[#F7F4ED] text-[14px] font-semibold transition cursor-pointer"
                >
                  MIT 라이선스 보기
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('techstack')}
                  className="text-[13.5px] font-medium text-[#334155] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] hover:underline underline-offset-4 transition cursor-pointer"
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
