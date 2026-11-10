import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  CheckCircle2,
  Lock,
  X,
  Download,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface IntroScreenProps {
  onStartAsGuest: () => void;
  onStartWithPin?: (pin: string) => void;
  onOpenLogin: () => void;
  onClose?: () => void;
  isClosable?: boolean;
}

type IntroTab = 'overview' | 'pin_setup' | 'privacy_license' | 'developer';

export function IntroScreen({
  onStartAsGuest,
  onStartWithPin,
  onOpenLogin,
  onClose,
  isClosable = false,
}: IntroScreenProps) {
  const [activeTab, setActiveTab] = useState<IntroTab>('overview');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);

  // PWA Install prompt and detection
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Handle PIN configuration and start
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

    // Save PIN locally
    localStorage.setItem('vita_quick_pin', pin);
    localStorage.setItem('vita_intro_dismissed', 'true');
    setPinSuccess(true);

    if (onStartWithPin) {
      onStartWithPin(pin);
    } else {
      onStartAsGuest();
    }
  };

  const handleContinueGuest = () => {
    localStorage.setItem('vita_intro_dismissed', 'true');
    onStartAsGuest();
  };

  return (
    <div className="min-h-screen bg-[#0E1015] text-[#ECEEF2] flex flex-col justify-between p-3.5 sm:p-8 md:p-10 font-sans antialiased relative overflow-x-hidden overflow-y-auto selection:bg-[#2D323E] selection:text-[#ECEEF2]">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/5 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-3xl mx-auto pb-3 sm:pb-4 border-b border-[#23262F]/80 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#181A22] border border-[#2D3240] flex items-center justify-center font-bold text-xs sm:text-sm tracking-tight text-[#ECEEF2] shadow-inner">
            V
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-sm sm:text-base tracking-tight text-[#ECEEF2]">
                비전트립 ViTA
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                v2.6
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-[#717886] block leading-none mt-0.5 font-medium">
              Vision Trip Assistant · Local-First Ministry Tech
            </span>
          </div>
        </div>

        {/* Dismiss / Close button if launched from within the app */}
        {isClosable && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#16181D] hover:bg-[#20232B] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] transition cursor-pointer flex items-center justify-center shrink-0"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full max-w-3xl mx-auto my-auto py-2.5 sm:py-6 space-y-3 sm:space-y-4">
        {/* Intro Hero Badge - Clean, spacious headline */}
        <div className="text-center py-0.5 sm:py-1">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#ECEEF2] break-keep leading-tight">
            빠르고 안전한 올인원 비전트립 관리 앱
          </h1>
        </div>

        {/* 4-Tab Navigation Strip - High readability Segmented Control with Refined Dark Mode Accent */}
        <div className="grid grid-cols-4 p-1 sm:p-1.5 bg-[#14161C] rounded-xl border border-[#23262F] text-[11px] sm:text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 sm:px-2 rounded-lg font-medium transition cursor-pointer text-center flex items-center justify-center ${
              activeTab === 'overview'
                ? 'bg-[#1E222D] text-[#ECEEF2] border-b-2 border-b-indigo-500 border-t border-l border-r border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
            }`}
            title="소개 & 특징"
            aria-label="소개 & 특징"
          >
            {activeTab === 'overview' && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5 shrink-0 hidden sm:inline-block" />
            )}
            <span className="truncate block">소개 & 특징</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pin_setup')}
            className={`py-2 px-1 sm:px-2 rounded-lg font-medium transition cursor-pointer text-center flex items-center justify-center ${
              activeTab === 'pin_setup'
                ? 'bg-[#1E222D] text-[#ECEEF2] border-b-2 border-b-indigo-500 border-t border-l border-r border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
            }`}
            title="보안 PIN & 게스트 모드"
            aria-label="보안 PIN & 게스트 모드"
          >
            {activeTab === 'pin_setup' && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5 shrink-0 hidden sm:inline-block" />
            )}
            <span className="truncate block">보안 PIN</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy_license')}
            className={`py-2 px-1 sm:px-2 rounded-lg font-medium transition cursor-pointer text-center flex items-center justify-center ${
              activeTab === 'privacy_license'
                ? 'bg-[#1E222D] text-[#ECEEF2] border-b-2 border-b-indigo-500 border-t border-l border-r border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
            }`}
            title="개인정보보호 및 오픈소스 라이선스"
            aria-label="개인정보보호 및 오픈소스 라이선스"
          >
            {activeTab === 'privacy_license' && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5 shrink-0 hidden sm:inline-block" />
            )}
            <span className="truncate block">보안·약관</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('developer')}
            className={`py-2 px-1 sm:px-2 rounded-lg font-medium transition cursor-pointer text-center flex items-center justify-center ${
              activeTab === 'developer'
                ? 'bg-[#1E222D] text-[#ECEEF2] border-b-2 border-b-indigo-500 border-t border-l border-r border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2] hover:bg-white/[0.03]'
            }`}
            title="개발자 정보"
            aria-label="개발자 정보"
          >
            {activeTab === 'developer' && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5 shrink-0 hidden sm:inline-block" />
            )}
            <span className="truncate block">개발자 정보</span>
          </button>
        </div>

        {/* Tab Content Enclosure - Resilient overflow-y-auto prevents bottom clipping on all mobile viewports */}
        <div className="rounded-2xl bg-[#14161C] border border-[#23262F] p-4 sm:p-7 shadow-2xl min-h-[290px] max-h-[360px] sm:max-h-none sm:h-[315px] flex flex-col justify-start overflow-y-auto custom-scrollbar">
          
          {/* TAB 1: 앱 소개 & 사용 안내 (로컬 퍼스트, 보안 인증 등) */}
          {activeTab === 'overview' && (
            <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-150 pb-3 sm:pb-0">
              <div className="border-b border-[#23262F] pb-2 sm:pb-2.5">
                <h2 className="font-bold text-sm sm:text-base text-[#ECEEF2]">
                  비전트립 ViTA 핵심 아키텍처 및 사용 안내
                </h2>
                <p className="text-[11px] sm:text-xs text-[#848B98] mt-0.5 sm:mt-1">
                  현대적인 테크 스타트업 엔지니어링 표준으로 구축된 고신뢰성 사역 솔루션입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 sm:gap-y-4 pt-0.5 sm:pt-1">
                <div className="border-l-2 border-blue-400/60 pl-3 py-0.5">
                  <h3 className="text-[#ECEEF2] font-semibold text-xs sm:text-[13px] tracking-tight">
                    로컬 퍼스트 (Local-First)
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 leading-relaxed break-keep">
                    비행기나 오지에서도 모든 일정·숙소·명단·재정을 열람·수정하며, 온라인 복귀 시 충돌 없이 자동 동기화됩니다.
                  </p>
                </div>

                <div className="border-l-2 border-emerald-400/60 pl-3 py-0.5">
                  <h3 className="text-[#ECEEF2] font-semibold text-xs sm:text-[13px] tracking-tight">
                    보안 및 세션 암호화
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 leading-relaxed break-keep">
                    여권 신원과 재정 데이터는 기기 안전 영역에 암호화 보관되며, 4자리 간편 PIN 및 역할 권한(RBAC)으로 보호됩니다.
                  </p>
                </div>

                <div className="border-l-2 border-purple-400/60 pl-3 py-0.5">
                  <h3 className="text-[#ECEEF2] font-semibold text-xs sm:text-[13px] tracking-tight">
                    사역 올인원 워크플로우
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 leading-relaxed break-keep">
                    3단 계층형 캘린더, 숙소·차량·사역지 물류, 화물 패킹 체크리스트, 영수증 및 다국가 환율 장부를 통합 관리합니다.
                  </p>
                </div>

                <div className="border-l-2 border-amber-400/60 pl-3 py-0.5">
                  <h3 className="text-[#ECEEF2] font-semibold text-xs sm:text-[13px] tracking-tight">
                    모바일 최적화 & PWA
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 leading-relaxed break-keep">
                    스마트폰 화면에 맞춘 모바일 컨시어지 뷰와 홈 화면 앱 설치(PWA)를 지원하여 현장 이동 중 최상의 사용성을 보장합니다.
                  </p>

                  {/* 1-Tap PWA Install Integration */}
                  {!isInstalled && isInstallable && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={install}
                        className="py-1.5 px-3 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-indigo-400" />
                        <span>지금 홈 화면에 앱 추가하기 (1-Tap 설치)</span>
                      </button>
                    </div>
                  )}
                  {!isInstalled && isIOS && (
                    <p className="text-[10px] text-indigo-300/80 mt-1.5 leading-tight">
                      💡 iOS: Safari 하단 공유 버튼(⎋) → [홈 화면에 추가]를 선택하여 네이티브 앱으로 사용하세요.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PIN 설정 (게스트 모드 가능) */}
          {activeTab === 'pin_setup' && (
            <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-150 pb-3 sm:pb-0">
              <div className="border-b border-[#23262F] pb-2 sm:pb-2.5">
                <h2 className="font-bold text-sm sm:text-base text-[#ECEEF2]">
                  빠른 인증용 4자리 보안 PIN 설정
                </h2>
                <p className="text-[11px] sm:text-xs text-[#848B98] mt-0.5 sm:mt-1">
                  현장에서 번거로운 비밀번호 입력 대신 4자리 PIN으로 안전하고 신속하게 접근할 수 있습니다. (게스트 모드 가능)
                </p>
              </div>

              {pinSuccess ? (
                <div className="py-8 text-center space-y-2 my-auto">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-semibold text-emerald-300">
                    보안 PIN이 성공적으로 설정되었습니다.
                  </p>
                  <p className="text-xs text-[#848B98]">
                    설정된 PIN으로 사역 데이터가 안전하게 보호됩니다.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSavePinAndStart} className="space-y-3.5 sm:space-y-4 max-w-md mx-auto pt-1 sm:pt-2">
                  {pinError && (
                    <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                      {pinError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-[11px] sm:text-xs text-[#9BA1AE] mb-1 font-medium">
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
                        className="w-full h-10 sm:h-11 px-3 bg-[#181A22] border border-[#2B2F3D] rounded-xl text-center font-mono text-sm sm:text-base tracking-widest text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] sm:text-xs text-[#9BA1AE] mb-1 font-medium">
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
                        className="w-full h-10 sm:h-11 px-3 bg-[#181A22] border border-[#2B2F3D] rounded-xl text-center font-mono text-sm sm:text-base tracking-widest text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                      />
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="flex-1 h-10 rounded-xl bg-[#1C1E25] hover:bg-[#252833] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] font-medium transition cursor-pointer text-center text-xs sm:text-[13px]"
                    >
                      PIN 없이 게스트 시작
                    </button>
                    <button
                      type="submit"
                      disabled={pin.length !== 4 || pin !== pinConfirm}
                      className="flex-1 h-10 rounded-xl bg-[#252833] hover:bg-[#303544] border border-[#3A4154] text-[#ECEEF2] font-semibold transition cursor-pointer text-center text-xs sm:text-[13px] disabled:opacity-40"
                    >
                      PIN 등록 및 시작
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: 개인정보처리방침 & 저작권 안내 (오픈소스) */}
          {activeTab === 'privacy_license' && (
            <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-150 pb-4 sm:pb-0">
              <div className="border-b border-[#23262F] pb-2 sm:pb-2.5">
                <h2 className="font-bold text-sm sm:text-base text-[#ECEEF2]">
                  개인정보처리방침 & 오픈소스 라이선스 고지
                </h2>
                <p className="text-[11px] sm:text-xs text-[#848B98] mt-0.5 sm:mt-1">
                  ViTA는 사용자 데이터 주권을 존중하며 제3자 광고 트래커를 일체 포함하지 않습니다.
                </p>
              </div>

              <div className="space-y-3 pt-0.5 sm:pt-1 leading-relaxed">
                <div className="border-l-2 border-indigo-400/60 pl-3 py-0.5">
                  <span className="font-bold text-[#ECEEF2] block text-xs sm:text-[13px]">
                    1. 개인정보 수집 및 로컬 우선 처리 원칙
                  </span>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 break-keep leading-relaxed">
                    비전트립 ViTA는 해외 사역 일정 및 물류 관리에 필요한 최소 정보만을 처리합니다. 모든 데이터는 기기 내부 안전 저장소(IndexedDB)에 우선 격리 보관되며, 동의 없는 제3자 마케팅 전송이나 빅데이터 프로파일링은 일체 수행하지 않습니다.
                  </p>
                </div>

                <div className="border-l-2 border-indigo-400/60 pl-3 py-0.5">
                  <span className="font-bold text-[#ECEEF2] block text-xs sm:text-[13px]">
                    2. 오픈소스 라이선스 및 저작권 (MIT License)
                  </span>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-0.5 sm:mt-1 break-keep leading-relaxed">
                    Copyright © 2026 K-Wave Mission. 본 시스템의 코어 엔진은 MIT 라이선스 하에 전 세계 선교 단체와 교회의 복음 사역을 위해 개방되어 있습니다. 공공의 선교적 목적에 부합하는 모든 자유로운 확장, 연구 및 배포를 지지합니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 개발자 안내 케이웨이브 미션 admin@kwavemission.org */}
          {activeTab === 'developer' && (
            <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-150 pb-4 sm:pb-0">
              <div className="border-b border-[#23262F] pb-2 sm:pb-2.5">
                <h2 className="font-bold text-sm sm:text-base text-[#ECEEF2]">
                  개발 및 운영사 안내
                </h2>
                <p className="text-[11px] sm:text-xs text-[#848B98] mt-0.5 sm:mt-1">
                  디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다.
                </p>
              </div>

              <div className="space-y-3 pt-0.5 sm:pt-1">
                <div className="border-l-2 border-emerald-400/60 pl-3 py-0.5">
                  <h3 className="font-bold text-xs sm:text-sm text-[#ECEEF2]">
                    케이웨이브 미션 (K-Wave Mission)
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#9BA1AE] mt-1 leading-relaxed break-keep">
                    글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다.
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#23262F] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#717886] block text-[10px] sm:text-[11px] uppercase font-mono tracking-wider font-semibold">
                      공식 문의 및 기술 지원
                    </span>
                    <a
                      href="mailto:admin@kwavemission.org"
                      className="font-mono text-indigo-400 hover:text-indigo-300 underline font-medium mt-0.5 inline-block text-xs sm:text-[13px]"
                    >
                      admin@kwavemission.org
                    </a>
                  </div>
                  <div>
                    <span className="text-[#717886] block text-[10px] sm:text-[11px] uppercase font-mono tracking-wider font-semibold">
                      개발 철학
                    </span>
                    <span className="text-[#ECEEF2] mt-0.5 inline-block font-medium text-xs sm:text-[13px]">
                      미니멀리즘 · 로컬 퍼스트 · 고신뢰성
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* 1-Tap PWA Install Bar if available and not yet installed */}
        {!isInstalled && isInstallable && (
          <div className="bg-[#14161C] border border-indigo-500/25 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
            <span className="text-[11px] text-[#ECEEF2] truncate flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>오프라인 단기선교 지원: 홈 화면에 앱 설치하기</span>
            </span>
            <button
              type="button"
              onClick={install}
              className="px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-[11px] font-semibold shrink-0 transition cursor-pointer"
            >
              설치
            </button>
          </div>
        )}

        {/* Global Bottom Gateway Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 pt-1">
          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            {/* 게스트 모드로 둘러보기 */}
            <button
              type="button"
              onClick={handleContinueGuest}
              className="flex-1 sm:flex-initial h-10 sm:h-11 px-3 sm:px-4 rounded-xl bg-[#181A22] hover:bg-[#20232C] border border-[#2A2E3D] hover:border-[#3D4355] text-[#ECEEF2] font-medium transition cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-[13px]"
              title="게스트 모드로 시작하기"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9BA1AE]" />
              <span>게스트 모드로 시작</span>
            </button>

            {/* 관리자 / 팀원 직접 로그인 */}
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('vita_intro_dismissed', 'true');
                onOpenLogin();
              }}
              className="flex-1 sm:flex-initial h-10 sm:h-11 px-3 sm:px-4 rounded-xl bg-[#181A22] hover:bg-[#20232C] border border-[#2A2E3D] hover:border-[#3D4355] text-[#ECEEF2] font-medium transition cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-[13px]"
              title="관리자 및 팀원 로그인"
            >
              <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9BA1AE]" />
              <span>팀원 로그인</span>
            </button>
          </div>

          {/* Quick proceed to Dashboard */}
          <button
            type="button"
            onClick={handleContinueGuest}
            className="w-full sm:w-auto h-10 sm:h-11 px-4 sm:px-5 rounded-xl bg-[#252833] hover:bg-[#303544] border border-[#3A4154] hover:border-[#4B546D] text-[#ECEEF2] font-semibold transition cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-[13px] shadow-md"
            title="비전트립 ViTA 사역 센터 시작하기"
          >
            <span>사역 센터 시작하기</span>
            <ArrowRight className="w-4 h-4 text-indigo-300" />
          </button>
        </div>
      </main>

      {/* Footer - Perfectly centered per user specification */}
      <footer className="relative z-10 w-full max-w-3xl mx-auto pt-3 pb-1 border-t border-[#23262F]/60 flex flex-col items-center justify-center text-center text-xs text-[#717886] gap-1 shrink-0">
        <span>비전트립 ViTA (Vision Trip Assistant) · 케이웨이브 미션</span>
        <a
          href="mailto:admin@kwavemission.org"
          className="hover:text-[#9BA1AE] transition font-mono text-[11px] text-[#848B98]"
        >
          admin@kwavemission.org
        </a>
      </footer>
    </div>
  );
}
