import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  CheckCircle2,
  Lock,
  X,
} from 'lucide-react';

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
    <div className="min-h-screen bg-[#0E1015] text-[#ECEEF2] flex flex-col justify-between p-3 sm:p-6 md:p-8 font-sans antialiased relative overflow-hidden selection:bg-[#2D323E] selection:text-[#ECEEF2]">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-gradient-to-tr from-emerald-500/5 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-2xl mx-auto pb-3 border-b border-[#23262F]/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181A22] border border-[#2D3240] flex items-center justify-center font-bold text-xs tracking-tight text-[#ECEEF2] shadow-inner">
            V
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight text-[#ECEEF2]">
                비전트립 ViTA
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                v2.6
              </span>
            </div>
            <span className="text-[10px] text-[#616773] block leading-none mt-0.5">
              Vision Trip Assistant · Local-First Ministry Tech
            </span>
          </div>
        </div>

        {/* Dismiss / Close button if launched from within the app */}
        {isClosable && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#16181D] hover:bg-[#20232B] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full max-w-2xl mx-auto my-auto py-4 sm:py-6 space-y-4">
        {/* Intro Hero Badge - Clean title without extra subtitles */}
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#ECEEF2] break-keep">
            빠르고 안전한 올인원 비전트립 관리 앱
          </h1>
        </div>

        {/* 4-Tab Navigation Strip - Clean Segmented Control (No redundant icons) */}
        <div className="grid grid-cols-4 p-1 bg-[#13151A] rounded-xl border border-[#23262F] text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 rounded-lg font-medium transition cursor-pointer text-center text-[11px] sm:text-xs ${
              activeTab === 'overview'
                ? 'bg-[#222631] text-[#ECEEF2] border border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2]'
            }`}
            title="소개 & 특징"
            aria-label="소개 & 특징"
          >
            <span className="truncate block">소개 & 특징</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pin_setup')}
            className={`py-2 px-1 rounded-lg font-medium transition cursor-pointer text-center text-[11px] sm:text-xs ${
              activeTab === 'pin_setup'
                ? 'bg-[#222631] text-[#ECEEF2] border border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2]'
            }`}
            title="PIN & 게스트"
            aria-label="PIN & 게스트"
          >
            <span className="truncate block">PIN & 게스트</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy_license')}
            className={`py-2 px-1 rounded-lg font-medium transition cursor-pointer text-center text-[11px] sm:text-xs ${
              activeTab === 'privacy_license'
                ? 'bg-[#222631] text-[#ECEEF2] border border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2]'
            }`}
            title="보안 & 라이선스"
            aria-label="보안 & 라이선스"
          >
            <span className="truncate block">보안 & 라이선스</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('developer')}
            className={`py-2 px-1 rounded-lg font-medium transition cursor-pointer text-center text-[11px] sm:text-xs ${
              activeTab === 'developer'
                ? 'bg-[#222631] text-[#ECEEF2] border border-[#343B4D] shadow-xs font-semibold'
                : 'text-[#848B98] hover:text-[#ECEEF2]'
            }`}
            title="개발자 정보"
            aria-label="개발자 정보"
          >
            <span className="truncate block">개발자 정보</span>
          </button>
        </div>

        {/* Tab Content Enclosure - Fixed height across all tabs to prevent vertical height shifts */}
        <div className="rounded-2xl bg-[#14161C] border border-[#23262F] p-4 sm:p-5 shadow-xl text-xs h-[300px] overflow-y-auto">
          
          {/* TAB 1: 앱 소개 & 사용 안내 (로컬 퍼스트, 보안 인증 등) */}
          {activeTab === 'overview' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="border-b border-[#23262F] pb-2">
                <h2 className="font-semibold text-sm text-[#ECEEF2]">
                  비전트립 ViTA 핵심 아키텍처 및 사용 안내
                </h2>
                <p className="text-[11px] text-[#848B98] mt-0.5">
                  현대적인 테크 스타트업의 풀스택 엔지니어링 표준으로 구축된 고신뢰성 사역 시스템입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <div className="text-[#ECEEF2] font-semibold text-xs">
                    로컬 퍼스트 (Local-First)
                  </div>
                  <p className="text-[11px] text-[#848B98] leading-relaxed break-keep">
                    비행기 안이나 데이터 통신이 단절된 해외 오지에서도 모든 일정과 숙소, 명단, 재정을 열람하고 수정할 수 있습니다. 온라인 복귀 시 충돌 없이 자동 동기화됩니다.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <div className="text-[#ECEEF2] font-semibold text-xs">
                    보안 및 세션 암호화
                  </div>
                  <p className="text-[11px] text-[#848B98] leading-relaxed break-keep">
                    사용자 여권·신원 데이터와 재정 내역은 기기 내부 안전 영역(IndexedDB)에 암호화 보관되며, 4자리 간편 PIN 및 역할 기반 권한 제어(RBAC)로 철저히 보호됩니다.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <div className="text-[#ECEEF2] font-semibold text-xs">
                    사역 올인원 워크플로우
                  </div>
                  <p className="text-[11px] text-[#848B98] leading-relaxed break-keep">
                    3단 캘린더(월-주-일정) 및 숙소/차량/사역지/선교사 물류, 화물 패킹 체크리스트, 현장 영수증 및 다국가 환율 재정 장부를 원스톱으로 관리합니다.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <div className="text-[#ECEEF2] font-semibold text-xs">
                    모바일 최적화 & PWA 지원
                  </div>
                  <p className="text-[11px] text-[#848B98] leading-relaxed break-keep">
                    스마트폰 화면에 맞춘 모바일 컨시어지 뷰와 홈 화면 앱 설치(PWA)를 지원하여 현장 이동 중에도 최상의 반응형 사용성을 제공합니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PIN 설정 (게스트 모드 가능) */}
          {activeTab === 'pin_setup' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="border-b border-[#23262F] pb-2">
                <h2 className="font-semibold text-sm text-[#ECEEF2]">
                  빠른 인증용 4자리 보안 PIN 설정
                </h2>
                <p className="text-[11px] text-[#848B98] mt-0.5">
                  현장에서 번거로운 비밀번호 입력 대신 4자리 PIN으로 안전하고 신속하게 앱에 접근할 수 있습니다. (설정 없이 게스트 모드로도 이용 가능)
                </p>
              </div>

              {pinSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center space-y-2 my-auto">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                  <p className="text-xs font-semibold text-emerald-300">
                    보안 PIN이 성공적으로 설정되었습니다.
                  </p>
                  <p className="text-[11px] text-[#848B98]">
                    설정된 PIN으로 사역 데이터가 안전하게 보호됩니다.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSavePinAndStart} className="space-y-3 max-w-sm mx-auto pt-1">
                  {pinError && (
                    <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[11px]">
                      {pinError}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] text-[#9BA1AE] mb-1 font-medium">
                      4자리 숫자 PIN 입력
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
                      placeholder="예: 7777 (숫자 4자리)"
                      className="w-full px-3 py-2 bg-[#181A22] border border-[#2B2F3D] rounded-lg text-center font-mono text-base tracking-widest text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#9BA1AE] mb-1 font-medium">
                      PIN 번호 재입력 확인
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
                      placeholder="동일한 4자리 PIN 입력"
                      className="w-full px-3 py-2 bg-[#181A22] border border-[#2B2F3D] rounded-lg text-center font-mono text-base tracking-widest text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                    />
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="flex-1 py-2 rounded-lg bg-[#1C1E25] hover:bg-[#252833] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] font-medium transition cursor-pointer text-center text-xs"
                    >
                      PIN 없이 게스트로 시작
                    </button>
                    <button
                      type="submit"
                      disabled={pin.length !== 4 || pin !== pinConfirm}
                      className="flex-1 py-2 rounded-lg bg-[#252833] hover:bg-[#303544] border border-[#3A4154] text-[#ECEEF2] font-semibold transition cursor-pointer text-center text-xs disabled:opacity-40"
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
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="border-b border-[#23262F] pb-2">
                <h2 className="font-semibold text-sm text-[#ECEEF2]">
                  개인정보처리방침 & 오픈소스 라이선스 고지
                </h2>
                <p className="text-[11px] text-[#848B98] mt-0.5">
                  ViTA는 사용자 데이터 주권을 존중하며 제3자 광고 트래커를 일체 포함하지 않습니다.
                </p>
              </div>

              <div className="space-y-2.5 leading-relaxed text-[11px] text-[#848B98]">
                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <span className="font-semibold text-[#ECEEF2] block text-xs">
                    1. 개인정보 수집 및 로컬 우선 처리 원칙
                  </span>
                  <p className="break-keep">
                    비전트립 ViTA는 해외 사역의 안전 및 원활한 일정 관리를 위해 필요한 최소한의 정보(성명, 현지 연락처, 여권 만료일 등)만을 처리합니다. 모든 정보는 사용자의 기기 내부 안전 저장소에 우선 격리 보관되며, 동의 없는 제3자 마케팅 전송이나 빅데이터 프로파일링은 일체 수행하지 않습니다.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#181A22] border border-[#262A36] space-y-1">
                  <span className="font-semibold text-[#ECEEF2] block text-xs">
                    2. 오픈소스 라이선스 및 저작권 안내 (MIT License)
                  </span>
                  <p className="break-keep">
                    Copyright © 2026 K-Wave Mission. 본 시스템의 코어 엔진은 MIT 라이선스 하에 전 세계 선교 단체와 교회의 복음 사역을 위해 개방되어 있습니다. 공공의 선교적 목적에 부합하는 모든 자유로운 확장, 연구 및 배포를 지지합니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 개발자 안내 케이웨이브 미션 admin@kwavemission.org */}
          {activeTab === 'developer' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="border-b border-[#23262F] pb-2">
                <h2 className="font-semibold text-sm text-[#ECEEF2]">
                  개발 및 운영사 안내
                </h2>
                <p className="text-[11px] text-[#848B98] mt-0.5">
                  디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#181A22] border border-[#262A36] space-y-3">
                <div>
                  <h3 className="font-bold text-sm text-[#ECEEF2]">케이웨이브 미션 (K-Wave Mission)</h3>
                  <p className="text-[11px] text-[#848B98] mt-0.5 break-keep">
                    글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#23262F] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#616773] block">공식 문의 및 기술 지원</span>
                    <a
                      href="mailto:admin@kwavemission.org"
                      className="font-mono text-indigo-400 hover:text-indigo-300 underline font-medium"
                    >
                      admin@kwavemission.org
                    </a>
                  </div>
                  <div>
                    <span className="text-[#616773] block">개발 철학</span>
                    <span className="text-[#ECEEF2]">미니멀리즘 · 로컬 퍼스트 · 고신뢰성</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Global Bottom Gateway Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* 게스트 모드로 둘러보기 */}
            <button
              type="button"
              onClick={handleContinueGuest}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-[#181A22] hover:bg-[#20232C] border border-[#2A2E3D] hover:border-[#3D4355] text-[#ECEEF2] font-medium transition cursor-pointer flex items-center justify-center gap-2 text-xs"
              title="게스트 모드로 시작하기"
            >
              <Eye className="w-3.5 h-3.5 text-[#9BA1AE]" />
              <span>게스트 모드로 시작</span>
            </button>

            {/* 관리자 / 팀원 직접 로그인 */}
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('vita_intro_dismissed', 'true');
                onOpenLogin();
              }}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-[#181A22] hover:bg-[#20232C] border border-[#2A2E3D] hover:border-[#3D4355] text-[#ECEEF2] font-medium transition cursor-pointer flex items-center justify-center gap-2 text-xs"
              title="관리자 및 팀원 로그인"
            >
              <Lock className="w-3.5 h-3.5 text-[#9BA1AE]" />
              <span>팀원 로그인</span>
            </button>
          </div>

          {/* Quick proceed to Dashboard */}
          <button
            type="button"
            onClick={handleContinueGuest}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#252833] hover:bg-[#303544] border border-[#3A4154] hover:border-[#4B546D] text-[#ECEEF2] font-semibold transition cursor-pointer flex items-center justify-center gap-2 text-xs shadow-md"
            title="비전트립 ViTA 사역 센터 시작하기"
          >
            <span>사역 센터 시작하기</span>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-2xl mx-auto pt-3 border-t border-[#23262F]/60 flex items-center justify-between text-[10px] text-[#616773] flex-wrap gap-2">
        <span>비전트립 ViTA (Vision Trip Assistant) · 케이웨이브 미션</span>
        <span>admin@kwavemission.org</span>
      </footer>
    </div>
  );
}
