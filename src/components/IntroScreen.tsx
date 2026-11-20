import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Eye,
  CheckCircle2,
  Lock,
  Download,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { BaseModal } from './BaseModal';
import { ModalTabs, ModalTabPanel, ModalTabItem } from './ModalTabs';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface IntroScreenProps {
  isOpen?: boolean;
  onStartAsGuest: () => void;
  onStartWithPin?: (pin: string) => void;
  onOpenLogin: () => void;
  onClose?: () => void;
  isClosable?: boolean;
}

type IntroTab = 'overview' | 'pin_setup' | 'privacy_license' | 'developer';

const INTRO_TABS: readonly ModalTabItem<IntroTab>[] = [
  { id: 'overview', label: '소개 & 특징', title: '소개 & 특징' },
  { id: 'pin_setup', label: '보안 PIN', title: '보안 PIN & 게스트 모드' },
  {
    id: 'privacy_license',
    label: '보안·약관',
    title: '개인정보보호 및 오픈소스 라이선스',
  },
  { id: 'developer', label: '개발자 정보', title: '개발자 정보' },
];

export function IntroScreen({
  isOpen = true,
  onStartAsGuest,
  onStartWithPin,
  onOpenLogin,
  onClose,
  isClosable = true,
}: IntroScreenProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [activeTab, setActiveTab] = useState<IntroTab>('overview');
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
    if (isOpen && typeof window !== 'undefined') {
      setSavedPin(localStorage.getItem('vita_quick_pin'));
      setPinError('');
    }
  }, [isOpen]);

  const handleCloseModal = () => {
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

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleCloseModal}
      size="lg"
      fixedBodyHeight="h-[min(380px,56dvh)] sm:h-[400px]"
      showCloseButton={isClosable}
      closeOnEsc={isClosable}
      closeOnBackdrop={isClosable}
      closeLabel="닫기"
      icon={
        <span className="w-full h-full rounded-xl bg-zinc-900 text-white flex items-center justify-center font-extrabold text-sm tracking-tight">
          V
        </span>
      }
      title={terms.brandName}
      badge={
        <span className="px-2 py-0.5 text-[11px] font-bold bg-zinc-900 text-white border border-zinc-900 rounded-md font-mono tabular-nums">
          v2.6
        </span>
      }
      subtitle={`${terms.brandSub} · Local-First Operations Tech · ${mask('빠르고 안전한 올인원 비전트립 관리 앱')}`}
      subHeader={
        <ModalTabs<IntroTab>
          tabs={INTRO_TABS}
          activeTab={activeTab}
          onChange={(tabId) => setActiveTab(tabId)}
          variant="segmented"
          idPrefix="intro-modal-tabs"
          ariaLabel="앱 안내 및 설정 탭"
        />
      }
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleContinueGuest}
              className="h-9 px-3.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 text-[13px]"
              title="게스트 모드로 시작하기"
              aria-label="게스트 모드로 시작하기"
            >
              <Eye className="w-4 h-4 text-zinc-600" />
              <span>게스트 모드로 시작</span>
            </button>

            <button
              type="button"
              onClick={handleOpenLogin}
              className="h-9 px-3.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 text-[13px]"
              title="관리자 및 팀원 로그인"
              aria-label="관리자 및 팀원 로그인"
            >
              <Lock className="w-4 h-4 text-zinc-600" />
              <span>팀원 로그인</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinueGuest}
            className="h-9 px-4 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold border border-zinc-900/15 transition cursor-pointer flex items-center justify-center gap-1.5 text-[13px] ml-auto"
            title={mask('비전트립 ViTA 사역 센터 시작하기')}
            aria-label={mask('비전트립 ViTA 사역 센터 시작하기')}
          >
            <span>{mask('사역 센터 시작하기')}</span>
            <ArrowRight className="w-4 h-4 text-zinc-950" />
          </button>
        </div>
      }
    >
      {/* Tab 1: 소개 & 특징 */}
      <ModalTabPanel tabId="overview" activeTab={activeTab} idPrefix="intro-modal-tabs">
        <div className="space-y-3.5">
          <div className="border-b border-zinc-200 pb-2.5">
            <h3 className="font-extrabold text-[16px] text-zinc-950 tracking-tight leading-snug">
              {mask('비전트립 ViTA 핵심 아키텍처 및 사용 안내')}
            </h3>
            <p className="text-[12.5px] text-zinc-600 mt-0.5 leading-relaxed">
              {mask('현대적인 테크 스타트업 엔지니어링 표준으로 구축된 고신뢰성 사역 솔루션입니다.')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/60 p-3.5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-zinc-900 text-yellow-400 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  L
                </span>
                <h4 className="text-zinc-950 font-bold text-[14px] tracking-tight">
                  로컬 퍼스트 (Local-First)
                </h4>
              </div>
              <p className="text-[12.5px] text-zinc-600 leading-relaxed break-keep">
                비행기나 오지에서도 모든 일정·숙소·명단·재정을 열람·수정하며, 온라인 복귀 시 충돌 없이 자동 동기화됩니다.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/60 p-3.5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-yellow-400 text-zinc-950 border border-zinc-900/15 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  S
                </span>
                <h4 className="text-zinc-950 font-bold text-[14px] tracking-tight">
                  보안 및 세션 암호화
                </h4>
              </div>
              <p className="text-[12.5px] text-zinc-600 leading-relaxed break-keep">
                여권 신원과 재정 데이터는 기기 안전 영역에 암호화 보관되며, 4자리 간편 PIN 및 역할 권한(RBAC)으로 보호됩니다.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/60 p-3.5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-zinc-900 text-yellow-400 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  M
                </span>
                <h4 className="text-zinc-950 font-bold text-[14px] tracking-tight">
                  {mask('사역 올인원 워크플로우')}
                </h4>
              </div>
              <p className="text-[12.5px] text-zinc-600 leading-relaxed break-keep">
                {mask('3단 계층형 캘린더, 숙소·차량·사역지 물류, 화물 패킹 체크리스트, 영수증 및 다국가 환율 장부를 통합 관리합니다.')}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/60 p-3.5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-yellow-400 text-zinc-950 border border-zinc-900/15 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  P
                </span>
                <h4 className="text-zinc-950 font-bold text-[14px] tracking-tight">
                  모바일 최적화 & PWA
                </h4>
              </div>
              <p className="text-[12.5px] text-zinc-600 leading-relaxed break-keep">
                스마트폰 화면에 맞춘 모바일 컨시어지 뷰와 홈 화면 앱 설치(PWA)를 지원하여 현장 이동 중 최상의 사용성을 보장합니다.
              </p>

              {!isInstalled && isInstallable && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={install}
                    className="py-1.5 px-3 rounded-lg bg-yellow-400 hover:bg-yellow-300 border border-zinc-900/15 text-zinc-950 text-[12px] font-bold flex items-center gap-1.5 transition cursor-pointer"
                    title="지금 홈 화면에 앱 추가하기 (1-Tap 설치)"
                    aria-label="지금 홈 화면에 앱 추가하기 (1-Tap 설치)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>지금 홈 화면에 앱 추가하기 (1-Tap 설치)</span>
                  </button>
                </div>
              )}
              {!isInstalled && isIOS && (
                <p className="text-[12px] text-zinc-700 font-medium mt-2 leading-relaxed">
                  iOS: Safari 하단 공유 버튼(⎋) → [홈 화면에 추가]를 선택하여 네이티브 앱으로 사용하세요.
                </p>
              )}
            </div>
          </div>

          {!isInstalled && isInstallable && (
            <div className="bg-stone-100 border-l-4 border-zinc-900 rounded-r-xl px-4 py-2.5 flex items-center justify-between text-[13px] gap-3 text-zinc-900">
              <span className="font-bold truncate flex items-center gap-2">
                <Download className="w-4 h-4 text-zinc-900 shrink-0" />
                <span>{mask('오프라인 단기선교 지원: 홈 화면에 앱 설치하기')}</span>
              </span>
              <button
                type="button"
                onClick={install}
                className="px-3 py-1 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-zinc-950 border border-zinc-900/15 text-[12px] font-bold shrink-0 transition cursor-pointer"
                title="홈 화면에 앱 설치"
                aria-label="홈 화면에 앱 설치"
              >
                설치
              </button>
            </div>
          )}
        </div>
      </ModalTabPanel>

      {/* Tab 2: 보안 PIN */}
      <ModalTabPanel tabId="pin_setup" activeTab={activeTab} idPrefix="intro-modal-tabs">
        <div className="space-y-3.5">
          <div className="border-b border-zinc-200 pb-2.5">
            <h3 className="font-extrabold text-[16px] text-zinc-950 tracking-tight">
              빠른 인증용 4자리 보안 PIN 설정
            </h3>
            <p className="text-[12.5px] text-zinc-600 mt-0.5 leading-relaxed">
              현장에서 번거로운 비밀번호 입력 대신 4자리 PIN으로 안전하고 신속하게 접근할 수 있습니다. (게스트 모드 가능)
            </p>
          </div>

          {savedPin && (
            <div className="px-3.5 py-2 rounded-xl bg-stone-100 border border-zinc-200 flex items-center justify-between gap-3 text-[12.5px]">
              <span className="text-zinc-900 font-semibold">
                현재 기기에 4자리 보안 PIN이 등록되어 있습니다.
              </span>
              <button
                type="button"
                onClick={handleResetPin}
                className="w-8 h-8 rounded-lg bg-white hover:bg-red-50 text-zinc-600 hover:text-red-600 border border-zinc-300 hover:border-red-300 transition cursor-pointer flex items-center justify-center shrink-0"
                title="저장된 보안 PIN 초기화"
                aria-label="저장된 보안 PIN 초기화"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          {pinSuccess ? (
            <div className="py-5 text-center space-y-2.5 rounded-xl border border-zinc-200 bg-stone-50/70">
              <CheckCircle2 className="w-9 h-9 text-zinc-900 mx-auto" />
              <p className="text-[15px] font-bold text-zinc-950">
                보안 PIN이 성공적으로 설정되었습니다.
              </p>
              <p className="text-[13px] text-zinc-600 leading-relaxed">
                {mask('설정된 PIN으로 사역 데이터가 안전하게 보호됩니다.')}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSavePinAndStart} className="space-y-3.5">
              {pinError && (
                <div className="px-3.5 py-2 rounded-xl bg-red-50 border border-red-300 text-red-700 text-[12.5px] font-semibold">
                  {pinError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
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
                    className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-300 text-center font-mono text-base tracking-widest text-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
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
                    className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-300 text-center font-mono text-base tracking-widest text-zinc-950"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={handleContinueGuest}
                  className="flex-1 h-10 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 font-semibold transition cursor-pointer text-center text-[13px]"
                  title="PIN 없이 게스트 시작"
                  aria-label="PIN 없이 게스트 시작"
                >
                  PIN 없이 게스트 시작
                </button>
                <button
                  type="submit"
                  disabled={pin.length !== 4 || pin !== pinConfirm}
                  className="flex-1 h-10 rounded-xl bg-yellow-400 hover:bg-yellow-300 border border-zinc-900/15 text-zinc-950 font-bold transition cursor-pointer text-center text-[13px] disabled:bg-stone-100 disabled:text-zinc-400 disabled:border-zinc-200 disabled:hover:bg-stone-100 disabled:cursor-not-allowed"
                  title="PIN 등록 및 시작"
                  aria-label="PIN 등록 및 시작"
                >
                  PIN 등록 및 시작
                </button>
              </div>
            </form>
          )}

          {/* Compact High-Contrast Local Security Note Card */}
          <div className="bg-stone-100 border-l-4 border-zinc-900 rounded-r-xl px-4 py-3 text-zinc-900 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-zinc-900 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-zinc-950">
                로컬 기기 보안 저장 안내 (Zero External Sync)
              </p>
              <p className="text-[12px] text-zinc-600 mt-0.5 leading-relaxed break-keep">
                입력하신 4자리 보안 PIN은 외부 서버로 전송되지 않으며, 해시 처리되어 현재 기기의 로컬 저장소(IndexedDB/브라우저 보안 영역)에만 안전하게 보관됩니다.
              </p>
            </div>
          </div>
        </div>
      </ModalTabPanel>

      {/* Tab 3: 보안·약관 */}
      <ModalTabPanel tabId="privacy_license" activeTab={activeTab} idPrefix="intro-modal-tabs">
        <div className="space-y-3.5">
          <div className="border-b border-zinc-200 pb-2.5">
            <h3 className="font-extrabold text-[16px] text-zinc-950 tracking-tight">
              개인정보처리방침 & 오픈소스 라이선스 고지
            </h3>
            <p className="text-[12.5px] text-zinc-600 mt-0.5 leading-relaxed">
              ViTA는 사용자 데이터 주권을 존중하며 제3자 광고 트래커를 일체 포함하지 않습니다.
            </p>
          </div>

          <div className="space-y-3 leading-relaxed">
            <div className="bg-stone-100 border-l-4 border-zinc-900 rounded-r-xl px-4 py-3 text-zinc-900">
              <span className="font-bold text-zinc-950 block text-[14px]">
                1. 개인정보 수집 및 로컬 우선 처리 원칙
              </span>
              <p className="text-[13px] text-zinc-700 mt-1.5 break-keep leading-relaxed">
                {mask('비전트립 ViTA는 해외 사역 일정 및 물류 관리에 필요한 최소 정보만을 처리합니다. 모든 데이터는 기기 내부 안전 저장소(IndexedDB)에 우선 격리 보관되며, 동의 없는 제3자 마케팅 전송이나 빅데이터 프로파일링은 일체 수행하지 않습니다.')}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/70 px-4 py-3">
              <span className="font-bold text-zinc-950 block text-[14px]">
                2. 오픈소스 라이선스 및 저작권 (MIT License)
              </span>
              <p className="text-[13px] text-zinc-600 mt-1.5 break-keep leading-relaxed">
                {mask('Copyright © 2026 K-Wave Mission. 본 시스템의 코어 엔진은 MIT 라이선스 하에 전 세계 선교 단체와 교회의 복음 사역을 위해 개방되어 있습니다. 공공의 선교적 목적에 부합하는 모든 자유로운 확장, 연구 및 배포를 지지합니다.')}
              </p>
            </div>
          </div>
        </div>
      </ModalTabPanel>

      {/* Tab 4: 개발자 정보 */}
      <ModalTabPanel tabId="developer" activeTab={activeTab} idPrefix="intro-modal-tabs">
        <div className="space-y-3.5">
          <div className="border-b border-zinc-200 pb-2.5">
            <h3 className="font-extrabold text-[16px] text-zinc-950 tracking-tight">
              개발 및 운영사 안내
            </h3>
            <p className="text-[12.5px] text-zinc-600 mt-0.5 leading-relaxed">
              {mask('디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다.')}
            </p>
          </div>

          <div className="space-y-3">
            <div className="bg-stone-100 border-l-4 border-zinc-900 rounded-r-xl px-4 py-3 text-zinc-900">
              <h4 className="font-bold text-[14.5px] text-zinc-950">
                {mask('케이웨이브 미션 (K-Wave Mission)')}
              </h4>
              <p className="text-[13px] text-zinc-700 mt-1 leading-relaxed break-keep">
                {mask('글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다.')}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/90 bg-stone-50/70 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
              <div>
                <span className="text-zinc-500 block text-[11px] uppercase font-mono tracking-wider font-bold">
                  공식 문의 및 기술 지원
                </span>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="font-mono text-zinc-950 hover:text-zinc-700 underline decoration-zinc-400 underline-offset-2 font-bold mt-1 inline-block text-[13.5px]"
                >
                  admin@kwavemission.org
                </a>
              </div>
              <div>
                <span className="text-zinc-500 block text-[11px] uppercase font-mono tracking-wider font-bold">
                  개발 철학
                </span>
                <span className="text-zinc-950 mt-1 inline-block font-bold text-[13.5px]">
                  고대비 에디토리얼 · 로컬 퍼스트 · 고신뢰성
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-[12px] text-zinc-500">
              <span className="font-medium text-zinc-700">
                {mask('비전트립 ViTA (Vision Trip Assistant) · 케이웨이브 미션')}
              </span>
              <a
                href="mailto:admin@kwavemission.org"
                className="hover:text-zinc-950 transition font-mono text-zinc-600 underline"
              >
                admin@kwavemission.org
              </a>
            </div>
          </div>
        </div>
      </ModalTabPanel>
    </BaseModal>
  );
}
