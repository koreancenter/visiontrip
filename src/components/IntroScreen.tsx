import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Eye,
  CheckCircle2,
  Lock,
  Download,
  RotateCcw,
  ShieldCheck,
  Home,
  ChevronDown,
  X,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { IntroPageId } from './SejongFooter';
import { SejongLayout, SejongPageHero } from './SejongLayout';

interface IntroScreenProps {
  isOpen?: boolean;
  initialPage?: IntroPageId;
  onPageChange?: (page: IntroPageId) => void;
  onStartAsGuest: () => void;
  onStartWithPin?: (pin: string) => void;
  onOpenLogin: () => void;
  onClose?: () => void;
  isClosable?: boolean;
}

type CategoryId = 'service' | 'policy' | 'opensource';

interface PageDefinition {
  id: IntroPageId;
  categoryId: CategoryId;
  categoryLabel: string;
  navLabel: string;
  pageTitle: string;
  pageSubtitle: string;
}

const CATEGORIES: readonly { id: CategoryId; label: string }[] = [
  { id: 'service', label: '서비스 안내' },
  { id: 'policy', label: '정책 및 약관' },
  { id: 'opensource', label: '오픈소스·운영' },
];

const PAGES: readonly PageDefinition[] = [
  {
    id: 'overview',
    categoryId: 'service',
    categoryLabel: '서비스 안내',
    navLabel: '소개 & 특징',
    pageTitle: '비전트립 ViTA 서비스 소개',
    pageSubtitle:
      '오프라인 환경과 현장 팀워크에 최적화된 로컬 퍼스트 올인원 비전트립 관리 플랫폼',
  },
  {
    id: 'pin_setup',
    categoryId: 'service',
    categoryLabel: '서비스 안내',
    navLabel: '보안 PIN',
    pageTitle: '보안 PIN 및 게스트 모드 설정',
    pageSubtitle:
      '현장에서 비밀번호 대신 4자리 간편 PIN으로 안전하고 빠르게 사역 데이터에 접근합니다',
  },
  {
    id: 'privacy',
    categoryId: 'policy',
    categoryLabel: '정책 및 약관',
    navLabel: '개인정보처리방침',
    pageTitle: '개인정보처리방침',
    pageSubtitle:
      '비전트립 ViTA는 로컬 우선 처리 원칙을 준수하며 제3자 광고·트래킹을 일체 포함하지 않습니다',
  },
  {
    id: 'terms',
    categoryId: 'policy',
    categoryLabel: '정책 및 약관',
    navLabel: '이용약관',
    pageTitle: '이용약관',
    pageSubtitle:
      '비전트립 ViTA 서비스의 이용 조건, 오프라인 동기화 및 계정 관리에 관한 기본 약관',
  },
  {
    id: 'opensource',
    categoryId: 'opensource',
    categoryLabel: '오픈소스·운영',
    navLabel: '오픈소스(MIT)',
    pageTitle: '오픈소스 라이선스 (MIT)',
    pageSubtitle:
      '본 애플리케이션은 MIT 라이선스 하에 누구나 자유롭게 사용, 수정 및 배포할 수 있습니다',
  },
  {
    id: 'techstack',
    categoryId: 'opensource',
    categoryLabel: '오픈소스·운영',
    navLabel: '사용 기술 스택',
    pageTitle: '사용 기술 스택 및 라이선스 고지',
    pageSubtitle:
      '비전트립 ViTA 구동을 위해 채택된 핵심 프레임워크, 라이브러리 및 서드파티 오픈소스 명세',
  },
  {
    id: 'developer',
    categoryId: 'opensource',
    categoryLabel: '오픈소스·운영',
    navLabel: '개발자 정보',
    pageTitle: '개발자 및 운영사 안내',
    pageSubtitle:
      '디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다',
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
    purpose: '선언형 UI 컴포넌트 렌더링 및 상태 기반 단일 페이지 아키텍처',
  },
  {
    category: '프론트엔드 코어',
    name: 'TypeScript',
    version: '5.8.2',
    license: 'Apache-2.0',
    purpose: '정적 타입 검증을 통한 일정·명단·재정·권한 데이터 무결성 보장',
  },
  {
    category: '빌드 & 스타일링',
    name: 'Vite',
    version: '6.2.3',
    license: 'MIT',
    purpose: '초고속 모듈 번들링 및 프로덕션 정적 에셋 최적화',
  },
  {
    category: '빌드 & 스타일링',
    name: 'Tailwind CSS (@tailwindcss/vite)',
    version: '4.1.14',
    license: 'MIT',
    purpose: '고대비 에디토리얼 디자인 시스템 및 반응형 유틸리티 레이아웃',
  },
  {
    category: '모션 & 아이콘',
    name: 'Motion (motion/react)',
    version: '12.23.24',
    license: 'MIT',
    purpose: 'GPU 가속 기반의 부드러운 페이지 전환 및 드로어 인터랙션',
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
    purpose: '일정 문서·공문 작성용 리치 텍스트 및 마크다운 편집 엔진',
  },
  {
    category: '리치 에디터 & 차트',
    name: 'Recharts',
    version: '3.10.1',
    license: 'MIT',
    purpose: '선교 재정 수입·지출 및 프로젝트 현황 데이터 시각화',
  },
  {
    category: '로컬 퍼스트 & 서버',
    name: 'idb-keyval',
    version: '6.3.0',
    license: 'Apache-2.0',
    purpose: '오프라인 우선 IndexedDB 로컬 저장소 및 동기화 큐 캐싱',
  },
  {
    category: '로컬 퍼스트 & 서버',
    name: 'Express',
    version: '4.21.2',
    license: 'MIT',
    purpose: 'REST API 라우팅, 역할 권한(RBAC) 검증 및 세션 데이터 처리',
  },
  {
    category: '런타임 & 번들러',
    name: 'tsx / esbuild / dotenv',
    version: '4.21.0 / 0.25.0 / 17.2.3',
    license: 'MIT / BSD-2-Clause',
    purpose: '서버 TypeScript 실행, 프로덕션 번들링 및 환경 변수 관리',
  },
];

export function IntroScreen({
  isOpen = true,
  initialPage = 'overview',
  onPageChange,
  onStartAsGuest,
  onStartWithPin,
  onOpenLogin,
  onClose,
  isClosable = true,
}: IntroScreenProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [activePage, setActivePage] = useState<IntroPageId>(initialPage);
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);
  const [savedPin, setSavedPin] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('vita_quick_pin');
  });

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    setActivePage(initialPage);
  }, [initialPage]);

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      setSavedPin(localStorage.getItem('vita_quick_pin'));
      setPinError('');
    }
  }, [isOpen]);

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
  const pagesInCurrentCategory = PAGES.filter(
    (p) => p.categoryId === currentPageDef.categoryId
  );

  const navigateToPage = (page: IntroPageId) => {
    setActivePage(page);
    onPageChange?.(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCategoryChange = (categoryId: CategoryId) => {
    const firstInCat = PAGES.find((p) => p.categoryId === categoryId);
    if (firstInCat) {
      navigateToPage(firstInCat.id);
    }
  };

  const handleClosePage = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vita_intro_dismissed', 'true');
    }
    if (onClose) {
      onClose();
    } else {
      onStartAsGuest();
    }
  };

  const handleSavePinAndStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin) {
      localStorage.setItem('vita_intro_dismissed', 'true');
      onStartAsGuest();
      return;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      setPinError('PIN은 숫자 4자리여야 합니다.');
      return;
    }

    if (pin !== pinConfirm) {
      setPinError('PIN 번호 확인이 일치하지 않습니다.');
      return;
    }

    localStorage.setItem('vita_quick_pin', pin);
    localStorage.setItem('vita_intro_dismissed', 'true');
    setSavedPin(pin);
    setPinSuccess(true);

    if (onStartWithPin) {
      onStartWithPin(pin);
    } else {
      onStartAsGuest();
    }
  };

  const handleResetPin = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vita_quick_pin');
    }
    setSavedPin(null);
    setPin('');
    setPinConfirm('');
    setPinError('');
    setPinSuccess(false);
  };

  const handleContinueGuest = () => {
    localStorage.setItem('vita_intro_dismissed', 'true');
    onStartAsGuest();
  };

  const handleOpenLogin = () => {
    localStorage.setItem('vita_intro_dismissed', 'true');
    onOpenLogin();
  };

  const topUtilityBanner = (
    <div className="w-full bg-[#FFFFFF] border-b border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-end">
        <div className="flex items-stretch text-[13px] font-bold">
          <button
            type="button"
            onClick={handleContinueGuest}
            className="bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] px-4 h-9 flex items-center gap-1.5 transition cursor-pointer border-l border-[#111111]/15 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>게스트 모드</span>
          </button>
          <button
            type="button"
            onClick={handleOpenLogin}
            className="bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] px-4 h-9 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>팀원 로그인</span>
          </button>
          <button
            type="button"
            onClick={handleContinueGuest}
            className="bg-[#222222] hover:bg-[#000000] text-[#FFE600] px-4 h-9 hidden sm:flex items-center gap-1.5 transition cursor-pointer border-l border-white/15 whitespace-nowrap"
          >
            <span>{mask('사역 센터 시작하기')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  const sejongHeader = (
    <header className="w-full bg-[#FFFFFF] border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToPage('overview')}
            className="flex items-center gap-3 text-left cursor-pointer shrink-0 group"
          >
            <span className="w-10 h-10 bg-[#111111] text-[#FFFFFF] group-hover:bg-[#FFE600] group-hover:text-[#111111] border border-[#111111] flex items-center justify-center font-extrabold text-[18px] tracking-tight transition">
              V
            </span>
            <span className="font-extrabold text-[20px] tracking-tight text-[#111111] whitespace-nowrap">
              {terms.brandName}
            </span>
          </button>

          {/* Horizontal Single-Line Text Navigation */}
          <nav
            aria-label="앱 안내 및 정책 페이지 내비게이션"
            className="hidden lg:flex items-center gap-7 overflow-x-auto"
          >
            {PAGES.map((page) => {
              const isActive = activePage === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => navigateToPage(page.id)}
                  className={`py-2 text-[15.5px] tracking-tight transition cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#111111] text-[#111111] font-extrabold'
                      : 'border-transparent text-[#333333] hover:text-[#111111] hover:border-[#CBD5E1] font-semibold'
                  }`}
                >
                  {mask(page.navLabel)}
                </button>
              );
            })}
          </nav>

          {/* Right Workspace CTA + Close */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleContinueGuest}
              className="h-10 px-4 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[14px] font-extrabold transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <span>{mask('워크스페이스 진입')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {isClosable && (
              <button
                type="button"
                onClick={handleClosePage}
                className="w-10 h-10 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] hover:border-[#111111] text-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                title="안내 페이지 닫고 앱으로 돌아가기"
                aria-label="안내 페이지 닫고 앱으로 돌아가기"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ==================== TIER 3: SEJONG BREADCRUMB SUB-BAR ==================== */}
        <div className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-stretch h-12 overflow-x-auto">
            {/* Home Cell */}
            <button
              type="button"
              onClick={() => navigateToPage('overview')}
              className="w-12 shrink-0 flex items-center justify-center border-r border-[#E2E8F0] text-[#111111] hover:bg-[#F8F9FA] transition cursor-pointer"
              title="서비스 소개 홈으로 이동"
              aria-label="서비스 소개 홈으로 이동"
            >
              <Home className="w-4 h-4" />
            </button>

            {/* Category Dropdown Cell */}
            <div className="relative flex items-center border-r border-[#E2E8F0] min-w-[165px] shrink-0">
              <select
                value={currentPageDef.categoryId}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
                aria-label="카테고리 선택"
                className="w-full h-full pl-5 pr-9 bg-transparent border-0 text-[14px] font-semibold text-[#111111] appearance-none cursor-pointer focus:outline-none focus:shadow-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {mask(cat.label)}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#555555] pointer-events-none absolute right-3" />
            </div>

            {/* Page Dropdown Cell */}
            <div className="relative flex items-center border-r border-[#E2E8F0] min-w-[220px] shrink-0">
              <select
                value={activePage}
                onChange={(e) => navigateToPage(e.target.value as IntroPageId)}
                aria-label="세부 페이지 선택"
                className="w-full h-full pl-5 pr-9 bg-transparent border-0 text-[14px] font-bold text-[#111111] appearance-none cursor-pointer focus:outline-none focus:shadow-none"
              >
                {pagesInCurrentCategory.map((p) => (
                  <option key={p.id} value={p.id}>
                    {mask(p.navLabel)}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#111111] pointer-events-none absolute right-3" />
            </div>

            {/* Quick Mobile Tab Strip (hidden on lg where top GNB already shows all) */}
            <div className="flex lg:hidden items-center gap-4 px-4 text-[13.5px] shrink-0">
              {PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigateToPage(p.id)}
                  className={`whitespace-nowrap cursor-pointer ${
                    activePage === p.id
                      ? 'font-extrabold text-[#111111] underline underline-offset-4'
                      : 'font-medium text-[#555555]'
                  }`}
                >
                  {mask(p.navLabel)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
  );

  return (
    <SejongLayout
      contentWidth="editorial"
      topBanner={topUtilityBanner}
      header={sejongHeader}
      onNavigateFooterPage={navigateToPage}
      activeFooterPage={activePage}
    >
      {/* Sejong-Style Centered Page Hero Title + 2px Solid Black Rule */}
      <SejongPageHero
        kicker={`${mask(currentPageDef.categoryLabel)} · ${terms.brandSub}`}
        title={mask(currentPageDef.pageTitle)}
        subtitle={mask(currentPageDef.pageSubtitle)}
      />

          {/* ================= PAGE 1: 서비스 소개 & 핵심 특징 ================= */}
          {activePage === 'overview' && (
            <div className="py-12 sm:py-16 space-y-14">
              {/* Editorial Lead Overview */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2E8F0]">
                  <div className="space-y-3 max-w-2xl">
                    <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111111] tracking-tight leading-snug">
                      {mask('비전트립 ViTA 핵심 아키텍처 및 사용 안내')}
                    </h2>
                    <p className="text-[16.5px] text-[#444444] leading-[1.85] break-keep">
                      {mask(
                        '해외 선교 현장의 불안정한 통신 환경에서도 팀 일정, 숙소·수송 물류, 팀원 신원 및 재정 장부를 중단 없이 통합 운영하는 고신뢰성 로컬 퍼스트 플랫폼입니다.'
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="h-11 px-5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[15px] font-extrabold transition cursor-pointer flex items-center gap-2"
                    >
                      <span>{mask('사역 센터 시작하기')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenLogin}
                      className="h-11 px-5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[15px] font-bold transition cursor-pointer flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      <span>팀원 로그인</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* 4 Spacious Editorial Feature Blocks */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <article className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-mono font-bold tracking-wider text-[#555555]">
                      01 · LOCAL-FIRST ARCHITECTURE
                    </span>
                  </div>
                  <h3 className="text-[21px] font-extrabold text-[#111111] tracking-tight">
                    로컬 퍼스트 (Local-First)
                  </h3>
                  <p className="text-[16px] text-[#444444] leading-[1.85] break-keep">
                    비행기나 오지에서도 모든 일정·숙소·명단·재정을 즉시 열람 및 수정할 수 있으며, 온라인 복귀 시 IndexedDB 동기화 큐를 통해 데이터 충돌 없이 자동 동기화됩니다.
                  </p>
                </article>

                <article className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-mono font-bold tracking-wider text-[#555555]">
                      02 · SECURITY & RBAC
                    </span>
                  </div>
                  <h3 className="text-[21px] font-extrabold text-[#111111] tracking-tight">
                    보안 및 세션 암호화
                  </h3>
                  <p className="text-[16px] text-[#444444] leading-[1.85] break-keep">
                    여권 신원과 재정 데이터는 기기 안전 영역에 격리 보관되며, 4자리 간편 PIN, 용어 위장 모드(Camouflage), 역할 기반 접근 제어(RBAC)로 안전하게 보호됩니다.
                  </p>
                </article>

                <article className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-mono font-bold tracking-wider text-[#555555]">
                      03 · ALL-IN-ONE WORKFLOW
                    </span>
                  </div>
                  <h3 className="text-[21px] font-extrabold text-[#111111] tracking-tight">
                    {mask('사역 올인원 워크플로우')}
                  </h3>
                  <p className="text-[16px] text-[#444444] leading-[1.85] break-keep">
                    {mask(
                      '3단 계층형 캘린더, 숙소·차량·사역지 물류 배정, 화물 패킹 체크리스트, 공식 문서 에디터 및 다국가 영수증·환율 장부를 하나의 시스템에서 통합 관리합니다.'
                    )}
                  </p>
                </article>

                <article className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-mono font-bold tracking-wider text-[#555555]">
                      04 · MOBILE & PWA
                    </span>
                  </div>
                  <h3 className="text-[21px] font-extrabold text-[#111111] tracking-tight">
                    모바일 최적화 & 오프라인 PWA
                  </h3>
                  <p className="text-[16px] text-[#444444] leading-[1.85] break-keep">
                    스마트폰 한 손 조작에 맞춘 모바일 컨시어지 뷰와 홈 화면 앱 설치(PWA)를 기본 지원하여 현장 이동 중에도 네이티브 앱과 동일한 속도로 동작합니다.
                  </p>

                  {!isInstalled && isInstallable && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={install}
                        className="h-10 px-4 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[14px] font-bold inline-flex items-center gap-2 transition cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>지금 홈 화면에 앱 설치하기 (1-Tap)</span>
                      </button>
                    </div>
                  )}
                  {!isInstalled && isIOS && (
                    <p className="text-[14.5px] text-[#333333] bg-[#F8F9FA] border border-[#E2E8F0] p-4 leading-relaxed">
                      iOS 안내: Safari 하단 공유 버튼(⎋) → <strong>[홈 화면에 추가]</strong>를 선택하여 오프라인 앱으로 설치하세요.
                    </p>
                  )}
                </article>
              </section>

              {/* Quick Directory Links to Other Single Pages */}
              <section className="bg-[#F8F9FA] border border-[#E2E8F0] p-8 space-y-5">
                <h3 className="text-[19px] font-extrabold text-[#111111]">
                  정책 · 라이선스 · 상세 문서 바로가기
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {PAGES.filter((p) => p.id !== 'overview').map((page) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => navigateToPage(page.id)}
                      className="p-5 bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#111111] text-left transition cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <span className="text-[12.5px] font-mono text-[#555555] block">
                          {mask(page.categoryLabel)}
                        </span>
                        <span className="text-[16px] font-bold text-[#111111] block mt-1">
                          {mask(page.navLabel)}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#555555] group-hover:text-[#111111] shrink-0 transition" />
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ================= PAGE 2: 보안 PIN 설정 ================= */}
          {activePage === 'pin_setup' && (
            <div className="py-12 sm:py-16 max-w-3xl mx-auto space-y-10">
              <div className="space-y-3 border-b border-[#E2E8F0] pb-6">
                <h2 className="text-[24px] font-extrabold text-[#111111] tracking-tight">
                  빠른 인증용 4자리 보안 PIN 설정
                </h2>
                <p className="text-[16px] text-[#444444] leading-[1.8]">
                  현장에서 매번 복잡한 비밀번호를 입력하는 대신, 4자리 숫자 PIN으로 신속하고 안전하게 워크스페이스에 접근할 수 있습니다. PIN 없이 게스트 모드로 시작하는 것도 가능합니다.
                </p>
              </div>

              {savedPin && (
                <div className="p-6 bg-[#F8F9FA] border border-[#111111] flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[16px] font-bold text-[#111111]">
                      현재 기기에 4자리 보안 PIN이 등록되어 있습니다.
                    </p>
                    <p className="text-[14px] text-[#555555]">
                      기존 PIN을 삭제하고 새로 설정하려면 우측 초기화 아이콘을 누르세요.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetPin}
                    className="w-10 h-10 bg-[#FFFFFF] hover:bg-[#FEF2F2] text-[#111111] hover:text-[#E53E3E] border border-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                    title="저장된 보안 PIN 초기화"
                    aria-label="저장된 보안 PIN 초기화"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}

              {pinSuccess ? (
                <div className="py-12 px-8 text-center space-y-4 border border-[#E2E8F0] bg-[#F8F9FA]">
                  <CheckCircle2 className="w-12 h-12 text-[#111111] mx-auto" />
                  <h3 className="text-[22px] font-extrabold text-[#111111]">
                    보안 PIN이 성공적으로 설정되었습니다.
                  </h3>
                  <p className="text-[16px] text-[#444444] leading-relaxed">
                    {mask('설정된 4자리 PIN으로 기기 내 사역 데이터가 안전하게 보호됩니다.')}
                  </p>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="h-11 px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-extrabold text-[15px] cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>{mask('사역 센터로 이동')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSavePinAndStart}
                  className="border border-[#E2E8F0] bg-[#FFFFFF] p-8 sm:p-10 space-y-6"
                >
                  {pinError && (
                    <div className="p-4 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[15px] font-semibold">
                      {pinError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[14px] font-bold text-[#111111] mb-2">
                        4자리 PIN 입력
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        pattern="[0-9]*"
                        inputMode="numeric"
                        value={pin}
                        onChange={(e) => {
                          setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                          setPinError('');
                        }}
                        placeholder="예: 7777"
                        className="w-full h-12 px-4 bg-[#FFFFFF] border border-[#CBD5E1] text-center font-mono text-[20px] tracking-[0.4em] text-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[14px] font-bold text-[#111111] mb-2">
                        PIN 재입력 확인
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        pattern="[0-9]*"
                        inputMode="numeric"
                        value={pinConfirm}
                        onChange={(e) => {
                          setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4));
                          setPinError('');
                        }}
                        placeholder="동일한 4자리"
                        className="w-full h-12 px-4 bg-[#FFFFFF] border border-[#CBD5E1] text-center font-mono text-[20px] tracking-[0.4em] text-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="flex-1 h-12 px-6 border border-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] font-bold transition cursor-pointer text-[15px]"
                    >
                      PIN 없이 게스트 시작
                    </button>
                    <button
                      type="submit"
                      disabled={pin.length !== 4 || pin !== pinConfirm}
                      className="flex-1 h-12 px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-extrabold transition cursor-pointer text-[15px] disabled:bg-[#F8F9FA] disabled:text-[#94A3B8] disabled:border-[#E2E8F0] disabled:cursor-not-allowed"
                    >
                      PIN 등록 및 시작
                    </button>
                  </div>
                </form>
              )}

              {/* Local Security Notice */}
              <div className="bg-[#F8F9FA] border border-[#E2E8F0] p-6 sm:p-8 flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-[#111111] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h4 className="text-[16px] font-bold text-[#111111]">
                    로컬 기기 보안 저장 안내 (Zero External Sync)
                  </h4>
                  <p className="text-[15.5px] text-[#444444] leading-[1.8] break-keep">
                    입력하신 4자리 보안 PIN은 외부 분석 서버로 전송되지 않으며, 현재 기기의 로컬 안전 저장소(IndexedDB 및 브라우저 로컬 보안 영역)에만 보관됩니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= PAGE 3: 개인정보처리방침 ================= */}
          {activePage === 'privacy' && (
            <article className="py-12 sm:py-16 space-y-12 text-[#222222]">
              <section className="space-y-4 border-b border-[#E2E8F0] pb-8">
                <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#111111]">
                  제1장 개인정보 처리 원칙 및 로컬 우선 보관
                </h2>
                <p className="text-[16px] sm:text-[16.5px] text-[#333333] leading-[1.85] break-keep">
                  {mask(
                    '케이웨이브 미션(이하 "운영기관")이 제공하는 비전트립 ViTA(이하 "서비스")는 이용자의 개인정보 자기결정권과 데이터 주권을 최우선으로 존중하며, 관련 법령을 준수하여 아래와 같이 개인정보처리방침을 수립·공개합니다.'
                  )}
                </p>
              </section>

              <div className="space-y-10">
                <section className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제1조 (개인정보의 처리 목적)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    {mask(
                      '서비스는 해외 비전트립 프로젝트 일정 조율, 파견 팀원 비상연락망 및 숙소·수송 배정, 공식 문서 작성, 프로젝트 재정 장부 기록 등 오직 사역 운영 관리 목적에 한하여 최소한의 정보를 처리합니다.'
                    )}
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제2조 (로컬 퍼스트 격리 저장 원칙)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    모든 사역 데이터와 보안 PIN 설정값은 이용자 기기 내부의 안전 저장소(IndexedDB 및 로컬 스토리지)에 우선 저장되며, 네트워크 연결이 없는 오프라인 환경에서도 외부 전송 없이 안전하게 동작합니다.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제3조 (제3자 제공 및 광고·트래킹 금지)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    서비스는 어떠한 제3자 광고 네트워크, 행동 분석 트래커 또는 상업적 빅데이터 수집 도구를 포함하지 않습니다. 이용자의 명시적 동의나 법령상 의무 없이 입력 정보를 외부 제3자에게 제공하거나 판매하지 않습니다.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제4조 (용어 마스킹 및 보안 모드)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    {mask(
                      '민감 지역 출입국 또는 현장 점검 시 화면 노출 위험을 줄이기 위해 단축키(Alt+C) 또는 상단 시스템 메뉴에서 즉시 용어 마스킹(보안 모드)을 활성화하여 화면 내 민감 키워드를 중립 용어로 전환할 수 있습니다.'
                    )}
                  </p>
                </section>

                <section className="space-y-3 bg-[#F8F9FA] border border-[#E2E8F0] p-6 sm:p-8">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제5조 (개인정보 보호 문의 및 담당자)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    개인정보 열람, 수정, 삭제 및 보안 관련 문의사항은 아래 공식 연락처로 접수하실 수 있습니다.
                  </p>
                  <p className="text-[15.5px] font-mono font-bold text-[#111111] pt-1">
                    운영기관: 케이웨이브 미션 (K-Wave Mission) · 이메일: admin@kwavemission.org
                  </p>
                </section>
              </div>
            </article>
          )}

          {/* ================= PAGE 4: 이용약관 (세종문화회관 스타일) ================= */}
          {activePage === 'terms' && (
            <article className="py-12 sm:py-16 space-y-12 text-[#222222]">
              <section className="space-y-8">
                <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#111111] border-b border-[#E2E8F0] pb-4">
                  제1장 총칙
                </h2>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">제1조 (목적)</h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    {mask(
                      '이 약관은 케이웨이브 미션(이하 "운영기관"이라 함)이 제공하는 비전트립 ViTA(Vision Trip Assistant, 이하 "서비스"라 함)의 이용 조건, 오프라인 동기화 절차, 운영기관과 이용자 간의 권리·의무 및 책임 사항을 규정함을 목적으로 합니다.'
                    )}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">제2조 (약관의 효력 및 개정)</h3>
                  <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#333333] leading-[1.85]">
                    <li>이 약관은 서비스 내 이용약관 페이지에 게시하거나 공지함으로써 효력이 발생합니다.</li>
                    <li>운영기관은 관련 법령 및 MIT 오픈소스 라이선스 원칙에 위배되지 않는 범위에서 본 약관을 개정할 수 있습니다.</li>
                    <li>변경된 약관의 효력 발생일 이후 계속해서 서비스를 이용하는 경우 변경 약관에 동의한 것으로 간주합니다.</li>
                  </ol>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">제3조 (용어의 정의)</h3>
                  <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#333333] leading-[1.85]">
                    <li>"이용자"란 본 약관에 따라 서비스에 접속하여 팀원 계정 또는 게스트 모드로 기능을 이용하는 자를 말합니다.</li>
                    <li>"프로젝트"란 특정 파견 일정, 팀원 명단, 숙소·차량 물류, 공문 및 재정 장부를 묶어 관리하는 단일 운영 단위를 말합니다.</li>
                    <li>"로컬 캐시"란 네트워크 단절 환경에서도 작업이 가능하도록 이용자 기기의 IndexedDB에 저장되는 사본 데이터를 말합니다.</li>
                    <li>"보안 PIN"이란 기기 내 빠른 잠금 해제를 위해 이용자가 설정하는 4자리 숫자 인증 수단을 말합니다.</li>
                  </ol>
                </div>
              </section>

              <section className="space-y-8 pt-4">
                <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#111111] border-b border-[#E2E8F0] pb-4">
                  제2장 서비스 이용 및 책임
                </h2>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제4조 (서비스의 제공 및 오프라인 동기화)
                  </h3>
                  <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#333333] leading-[1.85]">
                    <li>서비스는 연중무휴 24시간 제공을 원칙으로 하며, 오프라인 PWA 기술을 통해 네트워크 미연결 상태에서도 열람 및 편집을 지원합니다.</li>
                    <li>오프라인 상태에서 편집된 내역은 네트워크가 복구되는 시점에 서버 또는 공유 저장소와 순차적으로 동기화됩니다.</li>
                  </ol>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제5조 (이용자의 의무 및 계정 관리)
                  </h3>
                  <ol className="list-decimal pl-6 space-y-2 text-[16px] text-[#333333] leading-[1.85]">
                    <li>이용자는 본인의 계정 정보, 4자리 보안 PIN 및 관리자 권한을 제3자에게 무단 대여하거나 유출하지 않도록 주의해야 합니다.</li>
                    <li>팀원별 역할(RBAC) 권한 부여 및 해제는 프로젝트 최고 관리자 또는 권한 위임자의 책임 하에 관리됩니다.</li>
                  </ol>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">
                    제6조 (오픈소스 저작권 및 면책)
                  </h3>
                  <p className="text-[16px] text-[#333333] leading-[1.85]">
                    본 소프트웨어의 소스 코드 및 구조는 MIT License 정책을 따르며, 상세 라이선스 조항 및 무보증 면책 규정은 하단 푸터의 [오픈소스 라이선스(MIT)] 페이지에서 확인할 수 있습니다.
                  </p>
                </div>
              </section>
            </article>
          )}

          {/* ================= PAGE 5: 오픈소스 라이선스 (MIT) ================= */}
          {activePage === 'opensource' && (
            <div className="py-12 sm:py-16 space-y-12">
              {/* Top Highlight Declaration */}
              <section className="bg-[#F8F9FA] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-8 sm:p-10 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[13px] font-mono font-bold text-[#555555] uppercase tracking-wider block">
                      APPLICATION LICENSE
                    </span>
                    <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#111111] tracking-tight mt-1">
                      MIT License (The MIT License)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToPage('techstack')}
                    className="h-11 px-5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[14.5px] font-extrabold transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                  >
                    <span>사용 기술 스택 전체 보기</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[16px] text-[#333333] leading-[1.85] break-keep">
                  {mask(
                    '비전트립 ViTA(Vision Trip Assistant) 애플리케이션은 전 세계 교회, 선교 단체 및 비영리 현장 팀이 제약 없이 활용·확장할 수 있도록 MIT 오픈소스 라이선스로 배포됩니다.'
                  )}
                </p>
              </section>

              {/* 3-Column License Summary */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border border-[#E2E8F0] p-7 space-y-3 bg-[#FFFFFF]">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">허용되는 권리</h3>
                  <ul className="space-y-2 text-[15.5px] text-[#444444] leading-relaxed">
                    <li>• 상업적 이용 (Commercial use)</li>
                    <li>• 소스 코드 수정 (Modification)</li>
                    <li>• 자유로운 배포 (Distribution)</li>
                    <li>• 사적·내부 이용 (Private use)</li>
                  </ul>
                </div>

                <div className="border border-[#E2E8F0] p-7 space-y-3 bg-[#FFFFFF]">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">필수 준수 조건</h3>
                  <ul className="space-y-2 text-[15.5px] text-[#444444] leading-relaxed">
                    <li>• 원저작권 표시(Copyright) 유지</li>
                    <li>• MIT 라이선스 전문 고지 포함</li>
                    <li>• 배포본 내 라이선스 사본 첨부</li>
                  </ul>
                </div>

                <div className="border border-[#E2E8F0] p-7 space-y-3 bg-[#FFFFFF]">
                  <h3 className="text-[18px] font-extrabold text-[#111111]">책임 제한</h3>
                  <ul className="space-y-2 text-[15.5px] text-[#444444] leading-relaxed">
                    <li>• 무보증 제공 (AS-IS)</li>
                    <li>• 저작자 법적 배상 책임 면책</li>
                    <li>• 사용 결과에 대한 사용자 책임</li>
                  </ul>
                </div>
              </section>

              {/* Full Official MIT License Text */}
              <section className="space-y-4">
                <h3 className="text-[20px] font-extrabold text-[#111111]">
                  MIT License 전문 (Official License Text)
                </h3>
                <pre className="bg-[#F8F9FA] border border-[#E2E8F0] p-6 sm:p-8 font-mono text-[14px] leading-[1.85] text-[#111111] whitespace-pre-wrap overflow-x-auto">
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
              <section className="space-y-4 border-b border-[#E2E8F0] pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-[24px] sm:text-[26px] font-extrabold text-[#111111] tracking-tight">
                    이 앱에서 사용된 핵심 기술 스택
                  </h2>
                  <p className="text-[16px] text-[#444444] leading-[1.8]">
                    비전트립 ViTA의 안정적인 오프라인 작동, 초고속 렌더링 및 고대비 에디토리얼 UI를 구성하는 실제 패키지 및 오픈소스 라이선스 목록입니다.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigateToPage('opensource')}
                  className="h-10 px-4 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[14px] font-bold transition cursor-pointer inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                >
                  <span>MIT 라이선스 전문 보기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </section>

              {/* Editorial Institutional Table */}
              <div className="border-t-2 border-t-[#111111] border-b border-[#E2E8F0] overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[720px]">
                  <thead>
                    <tr className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[13.5px] font-extrabold text-[#111111]">
                      <th className="py-4 px-5 w-40">영역</th>
                      <th className="py-4 px-5 w-60">기술 / 패키지명</th>
                      <th className="py-4 px-5 w-32">버전</th>
                      <th className="py-4 px-5 w-32">라이선스</th>
                      <th className="py-4 px-5">적용 역할</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[15px]">
                    {TECH_STACK_LIST.map((item) => (
                      <tr key={item.name} className="hover:bg-[#F8F9FA]/70 transition">
                        <td className="py-4 px-5 font-semibold text-[#555555]">{item.category}</td>
                        <td className="py-4 px-5 font-extrabold text-[#111111]">{item.name}</td>
                        <td className="py-4 px-5 font-mono tabular-nums text-[#333333]">
                          {item.version}
                        </td>
                        <td className="py-4 px-5 font-mono font-bold text-[#111111]">
                          {item.license}
                        </td>
                        <td className="py-4 px-5 text-[#444444] leading-relaxed">{item.purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-[#F8F9FA] border border-[#E2E8F0] p-6 sm:p-8 text-[15px] text-[#444444] leading-[1.8]">
                <strong className="text-[#111111]">서드파티 라이선스 고지:</strong> 위에 명시된 모든 오픈소스 패키지는 각 저작권자의 라이선스(MIT, Apache-2.0, ISC, BSD-2-Clause) 규정을 준수하여 사용되었으며, 전체 프로젝트는{' '}
                <strong className="text-[#111111]">MIT License</strong>를 따릅니다.
              </div>
            </div>
          )}

          {/* ================= PAGE 7: 개발자 및 운영사 안내 ================= */}
          {activePage === 'developer' && (
            <div className="py-12 sm:py-16 space-y-12">
              <section className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#F8F9FA] p-8 sm:p-10 space-y-4">
                <span className="text-[13px] font-mono font-bold tracking-wider uppercase text-[#555555] block">
                  ORGANIZATION & ENGINEERING
                </span>
                <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#111111] tracking-tight">
                  {mask('케이웨이브 미션 사역지원팀 (K-Wave Mission)')}
                </h2>
                <p className="text-[16.5px] text-[#333333] leading-[1.85] break-keep max-w-3xl">
                  {mask(
                    '글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다. 디지털 테크놀로지를 통해 열방의 다음 세대와 선교 현장을 신뢰성 있게 연결합니다.'
                  )}
                </p>
                <dl className="pt-4 border-t border-gray-300 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-[14.5px] text-[#333333]">
                  <div className="flex gap-2">
                    <dt className="font-bold text-[#111111] shrink-0">주소</dt>
                    <dd>경기도 부천시 원미구 역곡로 19번길 108동 803호</dd>
                  </div>
                  <div className="flex gap-2 tabular-nums">
                    <dt className="font-bold text-[#111111] shrink-0">비영리단체 고유번호</dt>
                    <dd>141-82-83410</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="font-bold text-[#111111] shrink-0">카카오톡</dt>
                    <dd className="font-mono font-bold text-[#111111]">kwavemission</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="font-bold text-[#111111] shrink-0">연대 운동</dt>
                    <dd>
                      <a
                        href="https://nettodot.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#111111] hover:underline underline-offset-4"
                      >
                        Net-to-Dot Movement Member (nettodot.org)
                      </a>
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <span className="text-[13px] font-mono font-bold uppercase tracking-wider text-[#555555] block">
                    공식 문의 및 기술 지원
                  </span>
                  <h3 className="text-[20px] font-extrabold text-[#111111]">
                    Direct Support & Partnership
                  </h3>
                  <p className="text-[15.5px] text-[#444444] leading-[1.8]">
                    {mask('도입 문의, 기능 제안, 버그 제보 및 선교 단체 맞춤 구축 상담은 공식 이메일 또는 카카오톡(kwavemission)으로 연락해 주세요.')}
                  </p>
                  <div className="pt-2">
                    <a
                      href="mailto:admin@kwavemission.org"
                      className="h-11 px-5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-mono font-bold text-[15px] inline-flex items-center gap-2 transition"
                    >
                      <Mail className="w-4 h-4" />
                      <span>admin@kwavemission.org</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="border border-[#E2E8F0] bg-[#FFFFFF] p-8 space-y-4">
                  <span className="text-[13px] font-mono font-bold uppercase tracking-wider text-[#555555] block">
                    엔지니어링 원칙
                  </span>
                  <h3 className="text-[20px] font-extrabold text-[#111111]">
                    고대비 에디토리얼 · 로컬 퍼스트 · 고신뢰성
                  </h3>
                  <p className="text-[15.5px] text-[#444444] leading-[1.8] break-keep">
                    화려한 시각적 장식을 배제하고 야외 직사광선과 모바일 환경에서도 명료하게 읽히는 고대비 타이포그래피, 끊김 없는 오프라인 동작, 그리고 MIT 오픈소스 정신을 지향합니다.
                  </p>
                </div>
              </section>
            </div>
          )}
    </SejongLayout>
  );
}
