import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  CheckCircle2,
  Lock,
  Download,
  RotateCcw,
  ShieldCheck,
  Mail,
  ExternalLink,
  LayoutDashboard,
  User,
  UserPlus,
  WifiOff,
  Shield,
  Moon,
  Sun,
  Zap,
  SkipForward,
  Compass,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { useFieldPower } from '../context/FieldPowerContext';
import { IntroPageId } from './SejongFooter';
import { SejongLayout, SejongPageHero } from './SejongLayout';
import { DemoPersonaRole, PortalStep } from '../types';

interface IntroScreenProps {
  isOpen?: boolean;
  initialPage?: IntroPageId;
  initialStep?: PortalStep;
  onPageChange?: (page: IntroPageId) => void;
  onStepChange?: (step: PortalStep) => void;
  onStartAsGuest?: () => void;
  onStartDemo?: (role?: DemoPersonaRole) => void;
  onStartWithPin?: (pin: string) => void;
  onOpenLogin: () => void;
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
      '오프라인 환경과 현장 팀워크에 최적화된 로컬 퍼스트 올인원 비전트립 관리 플랫폼',
  },
  {
    id: 'pin_setup',
    categoryLabel: '서비스 안내',
    navLabel: '보안 PIN',
    pageTitle: '보안 PIN 및 빠른 잠금 설정',
    pageSubtitle:
      '현장에서 비밀번호 대신 4자리 간편 PIN으로 안전하고 빠르게 사역 데이터에 접근합니다',
  },
  {
    id: 'privacy',
    categoryLabel: '정책 및 약관',
    navLabel: '개인정보처리방침',
    pageTitle: '개인정보처리방침',
    pageSubtitle:
      '비전트립 ViTA는 로컬 우선 처리 원칙을 준수하며 제3자 광고·트래킹을 일체 포함하지 않습니다',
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
      '디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다',
  },
];

interface RoleShowcaseSpec {
  role: DemoPersonaRole;
  indexLabel: string;
  title: string;
  persona: string;
  landingTarget: string;
  summary: string;
  capabilities: readonly { tag: string; mechanism: string; outcome: string }[];
}

const ROLE_SHOWCASES: readonly RoleShowcaseSpec[] = [
  {
    role: 'SUPER_ADMIN',
    indexLabel: '01',
    title: '최고 관리자',
    persona: '선교사 · 담임/담당 목회자 · 전체 비전트립 총괄자',
    landingTarget: '최고 관리자 통합 콘솔',
    summary:
      '여러 국가·시기별 비전트립 프로젝트를 개설하고, 각 프로젝트에 적합한 팀장·회계·물류 관리자를 임명하며 전체 권한 범위를 통제합니다.',
    capabilities: [
      {
        tag: 'MULTI-PROJECT',
        mechanism: '프로젝트 생성·복제·삭제 및 통합 캘린더 관제',
        outcome: '연간 다중 비전트립 일정을 한 화면에서 조율하고 표준 템플릿으로 즉시 복제',
      },
      {
        tag: 'RBAC MATRIX',
        mechanism: '프로젝트 단위 RBAC 권한 매트릭스 배정',
        outcome: '담당 프로젝트 외 타 팀의 민감 명단·재정 데이터에 대한 무단 편집 원천 차단',
      },
      {
        tag: 'ACCESS RECOVERY',
        mechanism: '마스터 보안 설정 및 팀원 PIN 초기화',
        outcome: '현장 분실·계정 잠금 발생 시 즉각적인 접근 복구 및 보안 유지',
      },
    ],
  },
  {
    role: 'PROJECT_ADMIN',
    indexLabel: '02',
    title: '프로젝트 관리자',
    persona: '사역팀장 · 회계 담당자 · 현장 물류 간사',
    landingTarget: '프로젝트 운영 대시보드',
    summary:
      '최고 관리자로부터 위임받은 특정 프로젝트의 사역 일정, 팀원 신원·비상연락망, 숙소·차량 배정, 선교 공문 및 재정 장부를 실무적으로 운영합니다.',
    capabilities: [
      {
        tag: '3-TIER SCHEDULE',
        mechanism: '3단 계층형 캘린더(월-주-일정) 및 TipTap 문서 에디터',
        outcome: '날짜별 큐티, 사역지, 담당자, 준비물을 통합 작성하고 드래그로 순서 조정',
      },
      {
        tag: 'FIELD LOGISTICS',
        mechanism: '팀원·숙소 호실·이동 차량·사역지 실시간 매핑',
        outcome: '탑승 인원 초과나 숙소 배정 누락 없이 현장 물류를 빈틈없이 관리',
      },
      {
        tag: 'DOCS & FINANCE',
        mechanism: '협조공문 발송 및 수입·지출 실시간 잔액 장부',
        outcome: '현지 교회 협조 공문 및 환율·영수증 기반 재정 결산 보고서 즉시 출력',
      },
    ],
  },
  {
    role: 'TEAM_MEMBER',
    indexLabel: '03',
    title: '참여 멤버',
    persona: '비전트립 참가 성도 · 청년 · 단기선교 팀원',
    landingTarget: '내 트립 뷰 (모바일: 현장 컨시어지)',
    summary:
      '복잡한 관리 화면 없이 내게 배정된 사역 일정, 숙소 호실과 룸메이트, 탑승 차량, 개인 준비 과제와 현지 비상연락망만 깔끔하게 확인합니다.',
    capabilities: [
      {
        tag: 'MY TRIP',
        mechanism: '개인 맞춤형 내 트립 대시보드 및 원터치 과제 체크',
        outcome: '여권 만료일, 예방접종, 패킹 리스트 등 사전 준비 누락을 스스로 점검',
      },
      {
        tag: 'LOCAL-FIRST PWA',
        mechanism: '오프라인 퍼스트 IndexedDB 캐시 & PWA 홈 설치',
        outcome: '현지 데이터 로밍이 끊긴 오지에서도 내 숙소 주소·기사 연락처·일정 즉시 열람',
      },
      {
        tag: 'CAMOUFLAGE',
        mechanism: '현장 보안 용어 마스킹 모드 (Alt+C)',
        outcome: '출입국 심사나 공공장소에서 화면 내 민감 용어를 중립 문화교류 용어로 즉시 전환',
      },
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
  initialStep = 'welcome',
  onPageChange,
  onStepChange,
  onStartAsGuest,
  onStartDemo,
  onStartWithPin,
  onOpenLogin,
  onOpenSuperAdminRegister,
  onClose,
  isClosable = false,
  hasActiveSession = false,
  isDemoSession = false,
}: IntroScreenProps) {
  const { mask, terms, isCamouflage, toggleCamouflage } = useSecurityCamouflage();
  const {
    isOledDark,
    toggleOledDark,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();
  const [activePage, setActivePage] = useState<IntroPageId>(initialPage);
  const [portalStep, setPortalStep] = useState<PortalStep>(initialStep);
  const [selectedRoleTab, setSelectedRoleTab] = useState<DemoPersonaRole>('SUPER_ADMIN');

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
    setPortalStep(initialStep);
  }, [initialStep]);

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

  const activeRoleShowcase =
    ROLE_SHOWCASES.find((r) => r.role === selectedRoleTab) || ROLE_SHOWCASES[0];

  const navigateToStep = (step: PortalStep) => {
    setPortalStep(step);
    onStepChange?.(step);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToPage = (page: IntroPageId) => {
    setActivePage(page);
    onPageChange?.(page);
    if (page === 'overview') {
      navigateToStep('welcome');
      return;
    }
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

  const handlePrimaryAppEntry = () => {
    if (hasActiveSession && onClose) {
      onClose();
      return;
    }
    onOpenLogin();
  };

  const handleSavePinAndStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin) {
      onOpenLogin();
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
    setSavedPin(pin);
    setPinSuccess(true);

    if (onStartWithPin) {
      onStartWithPin(pin);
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

  return (
    <SejongLayout
      contentWidth="editorial"
      onNavigateFooterPage={navigateToPage}
      activeFooterPage={activePage}
    >
      {/* Sub-page clean inline return link + centered editorial hero */}
      {activePage !== 'overview' && (
        <>
          <div className="pt-6 sm:pt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateToPage('overview')}
              className="text-[13.5px] font-bold text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{terms.brandName} 제품 소개 홈으로</span>
            </button>

            {isClosable && onClose && (
              <button
                type="button"
                onClick={handleClosePage}
                className="px-3.5 py-1.5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[13px] font-extrabold text-[#111111] transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isDemoSession ? '체험 화면으로 복귀' : '작업 화면으로 복귀'}</span>
              </button>
            )}
          </div>
          <SejongPageHero
            kicker={`${mask(currentPageDef.categoryLabel)} · ${terms.brandSub}`}
            title={mask(currentPageDef.pageTitle)}
            subtitle={mask(currentPageDef.pageSubtitle)}
          />
        </>
      )}

      {/* ================= 2-STAGE ONBOARDING PORTAL (1. 웰컴 스크린 / 2. 데모 설명 및 체험) ================= */}
      {activePage === 'overview' && (
        <div className="py-5 sm:py-8 space-y-6 sm:space-y-8">
          {/* Top Unified Onboarding Step Header + Skip Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#111111]">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-7 h-7 bg-[#111111] text-[#FFFFFF] border border-[#111111] flex items-center justify-center font-extrabold text-[14px] tracking-tight shrink-0">
                V
              </span>
              <span className="text-[14px] font-extrabold text-[#111111] tracking-tight">
                {terms.brandName}
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1] hidden sm:inline">·</span>
              <span className="text-[12px] font-mono font-bold tracking-wider uppercase text-[#555555] hidden sm:inline">
                K-WAVE MISSION
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* 2-Step Indicator Tabs */}
              <div
                role="tablist"
                aria-label="온보딩 단계"
                className="inline-flex items-center border border-[#111111] bg-[#F8F9FA]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={portalStep === 'welcome'}
                  onClick={() => navigateToStep('welcome')}
                  className={`px-2.5 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    portalStep === 'welcome'
                      ? 'bg-[#111111] text-[#FFFFFF]'
                      : 'text-[#111111] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">01</span>
                  <span>앱 소개</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={portalStep === 'demo'}
                  onClick={() => navigateToStep('demo')}
                  className={`px-2.5 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap border-l border-[#111111] ${
                    portalStep === 'demo'
                      ? 'bg-[#111111] text-[#FFFFFF]'
                      : 'text-[#111111] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">02</span>
                  <span>데모 체험</span>
                </button>
              </div>

              {isClosable && onClose && (
                <button
                  type="button"
                  onClick={handleClosePage}
                  className="px-3 py-1.5 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[12.5px] font-extrabold text-[#111111] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isDemoSession ? '체험 복귀' : '작업 복귀'}</span>
                </button>
              )}

              {/* <건너뛰기> Button -> Direct to Step 3 (로컬 계정 만들기 / 로그인 / 로그오프) */}
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-3 py-1.5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[12.5px] font-bold text-[#111111] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                title="소개를 건너뛰고 로컬 계정 만들기 · 로그인 화면으로 이동"
                aria-label="건너뛰기"
              >
                <span>건너뛰기</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ---------- STEP 1: 웰컴 스크린 (앱 특징 및 기능 소개) ---------- */}
          {portalStep === 'welcome' && (
            <div className="space-y-8 sm:space-y-10">
              {/* Hero Proposition Split */}
              <section
                aria-label="앱 특징 및 핵심 소개"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch pb-8 border-b border-[#E2E8F0]"
              >
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="inline-block text-[12px] font-mono font-bold tracking-wider uppercase text-[#555555]">
                      STEP 01 / 02 · WELCOME &amp; CAPABILITIES
                    </span>
                    <h1
                      style={{ textWrap: 'balance' }}
                      className="text-[28px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111111] leading-[1.16] break-keep"
                    >
                      {mask('현장 선교 팀을 위한 로컬 퍼스트 비전트립 운영 플랫폼')}
                    </h1>

                    <p className="text-[15.5px] sm:text-[16.5px] text-[#444444] leading-[1.7] max-w-2xl break-keep">
                      {mask(
                        '파견 단장, 실무 팀장, 참여 팀원까지 역할별 화면과 권한을 분리하고 네트워크 단절 시에도 중단 없이 동작하는 올인원 사역 운영 시스템입니다.'
                      )}
                    </p>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {hasActiveSession && (
                        <button
                          type="button"
                          onClick={handlePrimaryAppEntry}
                          className="h-11 sm:h-12 px-5 sm:px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[14.5px] sm:text-[15px] font-extrabold transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>워크스페이스 이어서 열기</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => navigateToStep('demo')}
                        className={`h-11 sm:h-12 px-5 sm:px-6 border border-[#111111] text-[14.5px] sm:text-[15px] font-extrabold transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                          hasActiveSession
                            ? 'bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111]'
                            : 'bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111]'
                        }`}
                      >
                        <Compass className="w-4 h-4" />
                        <span>다음: 데모 설명 및 체험</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={onOpenLogin}
                        className="h-11 sm:h-12 px-4 sm:px-5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[14px] sm:text-[14.5px] font-bold transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                      >
                        <span>건너뛰기 · 계정 로그인</span>
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-[#555555]">
                      {onOpenSuperAdminRegister && (
                        <button
                          type="button"
                          onClick={onOpenSuperAdminRegister}
                          className="font-bold text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>신규 교회·단체 최고 관리자 개설</span>
                        </button>
                      )}

                      {!isInstalled && isInstallable && (
                        <button
                          type="button"
                          onClick={install}
                          className="font-bold text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>홈 화면에 오프라인 앱 설치 (PWA)</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Architectural Blueprint Card (Zero-Image Spec + Interactive Environment Controls) */}
                <aside
                  aria-label="플랫폼 운영 구조 요약 및 환경 미리보기"
                  className="lg:col-span-5 bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] font-mono font-bold text-[#555555]">
                      <span>FIELD ARCHITECTURE SPEC</span>
                      <span className="text-[#111111]">LOCAL-FIRST PWA</span>
                    </div>
                    <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#111111] leading-snug tracking-tight break-keep">
                      {mask('역할 분리 기반의 안전한 사역 운영과 오프라인 동기화')}
                    </h2>
                  </div>

                  <dl className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] text-[13.5px]">
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="font-semibold text-[#555555]">역할별 진입 구조</dt>
                      <dd className="font-extrabold text-[#111111] font-mono">3-TIER RBAC</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="font-semibold text-[#555555]">오프라인 로컬 엔진</dt>
                      <dd className="font-extrabold text-[#111111] font-mono">IndexedDB + Outbox</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="font-semibold text-[#555555]">모바일 현장 모드</dt>
                      <dd className="font-extrabold text-[#111111] font-mono">OLED · 2G/3G 절약</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="font-semibold text-[#555555]">보안 및 라이선스</dt>
                      <dd className="font-extrabold text-[#111111] font-mono">Alt+C · MIT</dd>
                    </div>
                  </dl>

                  {/* Compact 3-Switch Field Preview Strip + PIN Setup */}
                  <div className="space-y-3 pt-0.5">
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={toggleCamouflage}
                        aria-pressed={isCamouflage}
                        className={`min-h-[36px] px-2 py-1.5 border text-[12px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                          isCamouflage
                            ? 'bg-[#FFE600] border-[#111111] text-[#111111]'
                            : 'bg-[#F8F9FA] hover:bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#111111] text-[#111111]'
                        }`}
                        title="민감 용어 대외 마스킹 미리보기 (Alt+C)"
                      >
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">마스킹 {isCamouflage ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleOledDark}
                        aria-pressed={isOledDark}
                        className={`min-h-[36px] px-2 py-1.5 border text-[12px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                          isOledDark
                            ? 'bg-[#FFE600] border-[#111111] text-[#111111]'
                            : 'bg-[#F8F9FA] hover:bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#111111] text-[#111111]'
                        }`}
                        title="OLED 트루 블랙 배터리 절약 화면 전환"
                      >
                        {isOledDark ? (
                          <Sun className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">OLED {isOledDark ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={cycleDataSaverPreference}
                        className={`min-h-[36px] px-2 py-1.5 border text-[12px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                          isDataSaverActive
                            ? 'bg-[#FFE600] border-[#111111] text-[#111111]'
                            : 'bg-[#F8F9FA] hover:bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#111111] text-[#111111]'
                        }`}
                        title="저대역폭 2G/3G 데이터 절약 모드 전환"
                      >
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {dataSaverPreference === 'auto'
                            ? isDataSaverActive
                              ? '절약(자동)'
                              : '자동절약'
                            : dataSaverPreference === 'on'
                            ? '절약 ON'
                            : '절약 OFF'}
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-[12.5px]">
                      <span className="font-medium text-[#555555] truncate">
                        기내·오지 통신 단절 환경에서도 즉시 열람
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateToPage('pin_setup')}
                        className="font-extrabold text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>보안 PIN 설정</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </aside>
              </section>

              {/* Compact 4-Column Core Feature Strip */}
              <section aria-label="앱 핵심 특징 및 기능 요약" className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-mono font-bold uppercase tracking-wider text-[#555555]">
                      CORE FEATURES
                    </p>
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#111111] tracking-tight">
                      현장에 특화된 4대 핵심 기능
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11.5px] font-mono font-bold text-[#555555]">
                      <span>01. LOCAL-FIRST</span>
                      <WifiOff className="w-3.5 h-3.5 text-[#111111]" />
                    </div>
                    <h3 className="text-[15px] font-extrabold text-[#111111]">오프라인 캐시 · 자동 동기화</h3>
                    <p className="text-[13.5px] text-[#444444] leading-relaxed break-keep">
                      기내·오지에서도 IndexedDB 로컬 데이터로 즉시 작동하고 연결 시 순차 반영됩니다.
                    </p>
                    {!isInstalled && isIOS && (
                      <p className="text-[12.5px] text-[#333333] bg-[#F8F9FA] border border-[#E2E8F0] px-2.5 py-1.5 mt-1">
                        iOS: Safari 공유 → <strong>[홈 화면에 추가]</strong>
                      </p>
                    )}
                  </div>

                  <div className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11.5px] font-mono font-bold text-[#555555]">
                      <span>02. SCOPED RBAC</span>
                      <Lock className="w-3.5 h-3.5 text-[#111111]" />
                    </div>
                    <h3 className="text-[15px] font-extrabold text-[#111111]">공개 포털 · 팀 데이터 격리</h3>
                    <p className="text-[13.5px] text-[#444444] leading-relaxed break-keep">
                      로그인 전 명단 노출을 차단하고, 로그인 후에도 프로젝트별 권한 범위만 허용합니다.
                    </p>
                  </div>

                  <div className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11.5px] font-mono font-bold text-[#555555]">
                      <span>03. CAMOUFLAGE</span>
                      <Shield className="w-3.5 h-3.5 text-[#111111]" />
                    </div>
                    <h3 className="text-[15px] font-extrabold text-[#111111]">현장 용어 마스킹 (Alt+C)</h3>
                    <p className="text-[13.5px] text-[#444444] leading-relaxed break-keep">
                      {mask('민감 지역 출입국·공공장소에서 화면 내 선교 용어를 문화교류 용어로 즉시 전환합니다.')}
                    </p>
                  </div>

                  <div className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11.5px] font-mono font-bold text-[#555555]">
                      <span>04. ALL-IN-ONE</span>
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#111111]" />
                    </div>
                    <h3 className="text-[15px] font-extrabold text-[#111111]">{mask('일정·물류·공문·재정 통합')}</h3>
                    <p className="text-[13.5px] text-[#444444] leading-relaxed break-keep">
                      {mask('3단 캘린더, 숙소·차량 배차, 협조공문, 다국가 환율 장부를 하나로 연결합니다.')}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ---------- STEP 2: 데모 설명 및 체험 > 데모 진입 ---------- */}
          {portalStep === 'demo' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Demo Guide Header + 3-Point Explanation */}
              <section aria-label="데모 체험 안내" className="space-y-5">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-[12px] font-mono font-bold uppercase tracking-wider text-[#555555]">
                      STEP 02 / 02 · DEMO SANDBOX GUIDE
                    </p>
                    <h1 className="text-[26px] sm:text-[34px] font-extrabold text-[#111111] tracking-tight leading-tight">
                      {mask('데모 설명 및 역할별 화면 체험')}
                    </h1>
                    <p className="text-[14.5px] sm:text-[15.5px] text-[#444444] leading-relaxed break-keep">
                      {mask(
                        '로그인 없이 샘플 데이터 환경에서 최고 관리자, 프로젝트 관리자, 참여 멤버 화면을 미리 둘러본 뒤 원할 때 데모로 바로 진입할 수 있습니다.'
                      )}
                    </p>
                  </div>

                  {/* Interactive Segmented Role Selector */}
                  <div
                    role="tablist"
                    aria-label="데모 체험 역할 선택"
                    className="w-full md:w-auto grid grid-cols-3 md:inline-flex border border-[#111111] bg-[#F8F9FA] shrink-0"
                  >
                    {ROLE_SHOWCASES.map((spec) => {
                      const isSelected = selectedRoleTab === spec.role;
                      const Icon =
                        spec.role === 'SUPER_ADMIN'
                          ? ShieldCheck
                          : spec.role === 'PROJECT_ADMIN'
                          ? LayoutDashboard
                          : User;

                      return (
                        <button
                          key={spec.role}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setSelectedRoleTab(spec.role)}
                          className={`px-2 sm:px-4 py-2.5 text-[12px] sm:text-[13.5px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#111111] text-[#FFFFFF]'
                              : 'text-[#111111] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <Icon
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                              isSelected ? 'text-[#FFE600]' : 'text-[#555555]'
                            }`}
                          />
                          <span className="truncate">{spec.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Concise 3-Point Demo Sandbox Mechanics Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-[#F8F9FA] border border-[#E2E8F0] px-4 py-3 space-y-1">
                    <span className="text-[11.5px] font-mono font-bold text-[#555555]">GUIDE 01</span>
                    <p className="text-[14px] font-extrabold text-[#111111]">실제 데이터와 분리된 샌드박스</p>
                    <p className="text-[13px] text-[#555555] leading-snug break-keep">
                      샘플 프로젝트 기준으로 동작하며, 실제 팀 서버 데이터에는 영향을 주지 않습니다.
                    </p>
                  </div>
                  <div className="bg-[#F8F9FA] border border-[#E2E8F0] px-4 py-3 space-y-1">
                    <span className="text-[11.5px] font-mono font-bold text-[#555555]">GUIDE 02</span>
                    <p className="text-[14px] font-extrabold text-[#111111]">진입 후에도 1초 역할 전환</p>
                    <p className="text-[13px] text-[#555555] leading-snug break-keep">
                      데모 진입 후 상단 배너에서 다른 역할 화면으로 언제든지 즉시 전환할 수 있습니다.
                    </p>
                  </div>
                  <div className="bg-[#F8F9FA] border border-[#E2E8F0] px-4 py-3 space-y-1">
                    <span className="text-[11.5px] font-mono font-bold text-[#555555]">GUIDE 03</span>
                    <p className="text-[14px] font-extrabold text-[#111111]">모바일 현장 컨시어지 포함</p>
                    <p className="text-[13px] text-[#555555] leading-snug break-keep">
                      참여 멤버 역할 또는 모바일 뷰에서는 오늘 일정·숙소·차량·비상연락망을 확인합니다.
                    </p>
                  </div>
                </div>
              </section>

              {/* Active Role Mechanism -> Outcome Editorial Panel + Demo Launch CTA */}
              <section aria-label="선택한 역할 데모 진입" className="border-t-2 border-t-[#111111] border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-mono text-[#555555]">
                      <span className="font-bold text-[#111111]">
                        {activeRoleShowcase.indexLabel}. {activeRoleShowcase.title}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{mask(activeRoleShowcase.persona)}</span>
                    </div>
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#111111] tracking-tight">
                      기본 진입 화면: {mask(activeRoleShowcase.landingTarget)}
                    </h2>
                    <p className="text-[14.5px] sm:text-[15.5px] text-[#444444] leading-[1.7] break-keep">
                      {mask(activeRoleShowcase.summary)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchDemo(activeRoleShowcase.role)}
                    className="h-12 px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[15px] font-extrabold transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-stretch sm:self-start lg:self-center"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{activeRoleShowcase.title}로 데모 진입</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {activeRoleShowcase.capabilities.map((cap, idx) => (
                    <div
                      key={cap.mechanism}
                      className="bg-[#F8F9FA] border border-[#E2E8F0] p-4 sm:p-5 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1.5">
                        <span className="text-[12px] font-mono font-bold text-[#555555] block">
                          0{idx + 1}. {cap.tag}
                        </span>
                        <h3 className="text-[16px] font-extrabold text-[#111111] leading-snug break-keep">
                          {mask(cap.mechanism)}
                        </h3>
                      </div>
                      <p className="text-[14px] text-[#444444] leading-relaxed pt-2.5 border-t border-[#E2E8F0] break-keep">
                        {mask(cap.outcome)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Bottom Step Navigation + Skip */}
                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigateToStep('welcome')}
                    className="h-10 px-4 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] hover:border-[#111111] text-[#111111] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>이전: 웰컴 스크린</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="h-10 px-4 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>건너뛰기 · 로컬 계정 만들기 / 로그인</span>
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      )}

      {/* ================= PAGE 2: 보안 PIN 설정 ================= */}
      {activePage === 'pin_setup' && (
        <div className="py-12 sm:py-16 max-w-3xl mx-auto space-y-10">
          <div className="space-y-3 border-b border-[#E2E8F0] pb-6">
            <h2 className="text-[24px] font-extrabold text-[#111111] tracking-tight">
              기기 내 빠른 잠금용 4자리 보안 PIN 설정
            </h2>
            <p className="text-[16px] text-[#444444] leading-[1.8]">
              현장에서 매번 복잡한 비밀번호를 입력하는 대신, 개인 기기에 4자리 숫자 PIN을 등록해 안전하게 워크스페이스에 접근할 수 있습니다.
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
              <div className="pt-3 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="h-11 px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-extrabold text-[15px] cursor-pointer inline-flex items-center gap-2"
                >
                  <span>앱 로그인으로 이동</span>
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
                  onClick={onOpenLogin}
                  className="flex-1 h-12 px-6 border border-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] font-bold transition cursor-pointer text-[15px]"
                >
                  앱 로그인 화면으로 이동
                </button>
                <button
                  type="submit"
                  disabled={pin.length !== 4 || pin !== pinConfirm}
                  className="flex-1 h-12 px-6 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-extrabold transition cursor-pointer text-[15px] disabled:bg-[#F8F9FA] disabled:text-[#94A3B8] disabled:border-[#E2E8F0] disabled:cursor-not-allowed"
                >
                  PIN 저장하기
                </button>
              </div>
            </form>
          )}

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

      {/* ================= PAGE 4: 이용약관 ================= */}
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
                <li>"이용자"란 본 약관에 따라 서비스에 접속하여 최고 관리자, 프로젝트 관리자, 참여 멤버 계정 또는 데모 체험 모드로 기능을 이용하는 자를 말합니다.</li>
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
              <div className="pt-2 flex flex-wrap gap-3">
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
                엔지니어링 원칙 및 라이선스
              </span>
              <h3 className="text-[20px] font-extrabold text-[#111111]">
                고대비 에디토리얼 · 로컬 퍼스트 · MIT
              </h3>
              <p className="text-[15.5px] text-[#444444] leading-[1.8] break-keep">
                야외 직사광선과 모바일 환경에서도 명료하게 읽히는 고대비 타이포그래피, 끊김 없는 오프라인 동작, 그리고 MIT 오픈소스 정신을 지향합니다.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateToPage('opensource')}
                  className="h-10 px-4 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[14px] font-bold transition cursor-pointer"
                >
                  MIT 라이선스 보기
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('techstack')}
                  className="h-10 px-4 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] text-[14px] font-bold transition cursor-pointer"
                >
                  사용 기술 스택 보기
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </SejongLayout>
  );
}
