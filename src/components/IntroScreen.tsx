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
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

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
  const { mask, terms } = useSecurityCamouflage();
  const [activeTab, setActiveTab] = useState<IntroTab>('overview');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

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
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col justify-between p-6 sm:p-10 font-sans antialiased selection:bg-[#5BC2E7] selection:text-[#111111]">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between w-full max-w-4xl mx-auto pb-5 border-b-2 border-[#111111] shrink-0">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-[#111111] text-[#FFFFFF] flex items-center justify-center font-extrabold text-base tracking-tight">
            V
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-extrabold text-[18px] sm:text-[20px] tracking-tight text-[#111111]">
                {terms.brandName}
              </span>
              <span className="px-2.5 py-0.5 text-[13px] font-bold bg-[#5BC2E7] text-[#111111]">
                v2.6
              </span>
            </div>
            <span className="text-[13px] text-[#555555] block leading-none mt-1.5 font-medium">
              {terms.brandSub} · Local-First Operations Tech
            </span>
          </div>
        </div>

        {isClosable && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] text-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="w-full max-w-4xl mx-auto my-auto py-8 space-y-10">
        <div className="text-center py-8">
          <h1 className="text-[32px] sm:text-[36px] font-extrabold tracking-tight text-[#111111] break-keep leading-tight">
            {mask('빠르고 안전한 올인원 비전트립 관리 앱')}
          </h1>
        </div>

        {/* 4-Tab Navigation Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-2 border-[#111111] bg-[#F8F9FA] text-[15px]">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 px-4 font-bold transition cursor-pointer text-center flex items-center justify-center gap-2 ${
              activeTab === 'overview'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#111111] hover:bg-[#FFFFFF]'
            }`}
            title="소개 & 특징"
            aria-label="소개 & 특징"
          >
            <span className="truncate">소개 & 특징</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pin_setup')}
            className={`py-3.5 px-4 font-bold transition cursor-pointer text-center flex items-center justify-center gap-2 border-l border-[#E2E8F0] ${
              activeTab === 'pin_setup'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#111111] hover:bg-[#FFFFFF]'
            }`}
            title="보안 PIN & 게스트 모드"
            aria-label="보안 PIN & 게스트 모드"
          >
            <span className="truncate">보안 PIN</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy_license')}
            className={`py-3.5 px-4 font-bold transition cursor-pointer text-center flex items-center justify-center gap-2 border-t sm:border-t-0 sm:border-l border-[#E2E8F0] ${
              activeTab === 'privacy_license'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#111111] hover:bg-[#FFFFFF]'
            }`}
            title="개인정보보호 및 오픈소스 라이선스"
            aria-label="개인정보보호 및 오픈소스 라이선스"
          >
            <span className="truncate">보안·약관</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('developer')}
            className={`py-3.5 px-4 font-bold transition cursor-pointer text-center flex items-center justify-center gap-2 border-t sm:border-t-0 border-l border-[#E2E8F0] ${
              activeTab === 'developer'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#111111] hover:bg-[#FFFFFF]'
            }`}
            title="개발자 정보"
            aria-label="개발자 정보"
          >
            <span className="truncate">개발자 정보</span>
          </button>
        </div>

        {/* Tab Content Enclosure */}
        <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6 sm:p-8 min-h-[340px] flex flex-col justify-start">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="border-b border-[#E2E8F0] pb-4">
                <h2 className="font-bold text-[20px] sm:text-[24px] text-[#111111] leading-snug">
                  {mask('비전트립 ViTA 핵심 아키텍처 및 사용 안내')}
                </h2>
                <p className="text-[15px] text-[#555555] mt-1.5 leading-relaxed">
                  {mask('현대적인 테크 스타트업 엔지니어링 표준으로 구축된 고신뢰성 사역 솔루션입니다.')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-1">
                <div className="pt-4 border-t-2 border-[#111111]">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-6 h-6 rounded-full bg-[#3182CE] text-white text-[13px] font-bold flex items-center justify-center shrink-0">L</span>
                    <h3 className="text-[#111111] font-bold text-[20px] tracking-tight">
                      로컬 퍼스트 (Local-First)
                    </h3>
                  </div>
                  <p className="text-[15px] text-[#555555] leading-relaxed break-keep">
                    비행기나 오지에서도 모든 일정·숙소·명단·재정을 열람·수정하며, 온라인 복귀 시 충돌 없이 자동 동기화됩니다.
                  </p>
                </div>

                <div className="pt-4 border-t-2 border-[#111111]">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-6 h-6 rounded-full bg-[#38A169] text-white text-[13px] font-bold flex items-center justify-center shrink-0">S</span>
                    <h3 className="text-[#111111] font-bold text-[20px] tracking-tight">
                      보안 및 세션 암호화
                    </h3>
                  </div>
                  <p className="text-[15px] text-[#555555] leading-relaxed break-keep">
                    여권 신원과 재정 데이터는 기기 안전 영역에 암호화 보관되며, 4자리 간편 PIN 및 역할 권한(RBAC)으로 보호됩니다.
                  </p>
                </div>

                <div className="pt-4 border-t-2 border-[#111111]">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-6 h-6 rounded-full bg-[#E53E3E] text-white text-[13px] font-bold flex items-center justify-center shrink-0">M</span>
                    <h3 className="text-[#111111] font-bold text-[20px] tracking-tight">
                      {mask('사역 올인원 워크플로우')}
                    </h3>
                  </div>
                  <p className="text-[15px] text-[#555555] leading-relaxed break-keep">
                    {mask('3단 계층형 캘린더, 숙소·차량·사역지 물류, 화물 패킹 체크리스트, 영수증 및 다국가 환율 장부를 통합 관리합니다.')}
                  </p>
                </div>

                <div className="pt-4 border-t-2 border-[#111111]">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-6 h-6 rounded-full bg-[#DD6B20] text-white text-[13px] font-bold flex items-center justify-center shrink-0">P</span>
                    <h3 className="text-[#111111] font-bold text-[20px] tracking-tight">
                      모바일 최적화 & PWA
                    </h3>
                  </div>
                  <p className="text-[15px] text-[#555555] leading-relaxed break-keep">
                    스마트폰 화면에 맞춘 모바일 컨시어지 뷰와 홈 화면 앱 설치(PWA)를 지원하여 현장 이동 중 최상의 사용성을 보장합니다.
                  </p>

                  {!isInstalled && isInstallable && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={install}
                        className="py-2 px-4 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] text-[13px] font-bold flex items-center gap-2 transition cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>지금 홈 화면에 앱 추가하기 (1-Tap 설치)</span>
                      </button>
                    </div>
                  )}
                  {!isInstalled && isIOS && (
                    <p className="text-[13px] text-[#3182CE] font-medium mt-3 leading-relaxed">
                      iOS: Safari 하단 공유 버튼(⎋) → [홈 화면에 추가]를 선택하여 네이티브 앱으로 사용하세요.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pin_setup' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-4">
                <h2 className="font-bold text-[20px] sm:text-[24px] text-[#111111]">
                  빠른 인증용 4자리 보안 PIN 설정
                </h2>
                <p className="text-[15px] text-[#555555] mt-1.5 leading-relaxed">
                  현장에서 번거로운 비밀번호 입력 대신 4자리 PIN으로 안전하고 신속하게 접근할 수 있습니다. (게스트 모드 가능)
                </p>
              </div>

              {pinSuccess ? (
                <div className="py-10 text-center space-y-3 my-auto">
                  <CheckCircle2 className="w-10 h-10 text-[#38A169] mx-auto" />
                  <p className="text-[16px] font-bold text-[#111111]">
                    보안 PIN이 성공적으로 설정되었습니다.
                  </p>
                  <p className="text-[15px] text-[#555555] leading-relaxed">
                    {mask('설정된 PIN으로 사역 데이터가 안전하게 보호됩니다.')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSavePinAndStart} className="space-y-5 max-w-md mx-auto pt-2">
                  {pinError && (
                    <div className="px-4 py-3 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[14px] font-medium">
                      {pinError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] text-[#111111] mb-1.5 font-bold">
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
                        className="w-full h-12 px-3 bg-[#FFFFFF] border border-[#111111] text-center font-mono text-base tracking-widest text-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] text-[#111111] mb-1.5 font-bold">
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
                        className="w-full h-12 px-3 bg-[#FFFFFF] border border-[#111111] text-center font-mono text-base tracking-widest text-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleContinueGuest}
                      className="flex-1 h-12 bg-[#F8F9FA] hover:bg-[#FFFFFF] border border-[#111111] text-[#111111] font-bold transition cursor-pointer text-center text-[15px]"
                    >
                      PIN 없이 게스트 시작
                    </button>
                    <button
                      type="submit"
                      disabled={pin.length !== 4 || pin !== pinConfirm}
                      className="flex-1 h-12 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-bold transition cursor-pointer text-center text-[15px] disabled:opacity-40"
                    >
                      PIN 등록 및 시작
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'privacy_license' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-4">
                <h2 className="font-bold text-[20px] sm:text-[24px] text-[#111111]">
                  개인정보처리방침 & 오픈소스 라이선스 고지
                </h2>
                <p className="text-[15px] text-[#555555] mt-1.5 leading-relaxed">
                  ViTA는 사용자 데이터 주권을 존중하며 제3자 광고 트래커를 일체 포함하지 않습니다.
                </p>
              </div>

              <div className="space-y-6 pt-1 leading-relaxed">
                <div className="pt-4 border-t-2 border-[#111111]">
                  <span className="font-bold text-[#111111] block text-[20px]">
                    1. 개인정보 수집 및 로컬 우선 처리 원칙
                  </span>
                  <p className="text-[15px] text-[#555555] mt-2 break-keep leading-relaxed">
                    {mask('비전트립 ViTA는 해외 사역 일정 및 물류 관리에 필요한 최소 정보만을 처리합니다. 모든 데이터는 기기 내부 안전 저장소(IndexedDB)에 우선 격리 보관되며, 동의 없는 제3자 마케팅 전송이나 빅데이터 프로파일링은 일체 수행하지 않습니다.')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <span className="font-bold text-[#111111] block text-[20px]">
                    2. 오픈소스 라이선스 및 저작권 (MIT License)
                  </span>
                  <p className="text-[15px] text-[#555555] mt-2 break-keep leading-relaxed">
                    {mask('Copyright © 2026 K-Wave Mission. 본 시스템의 코어 엔진은 MIT 라이선스 하에 전 세계 선교 단체와 교회의 복음 사역을 위해 개방되어 있습니다. 공공의 선교적 목적에 부합하는 모든 자유로운 확장, 연구 및 배포를 지지합니다.')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'developer' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-4">
                <h2 className="font-bold text-[20px] sm:text-[24px] text-[#111111]">
                  개발 및 운영사 안내
                </h2>
                <p className="text-[15px] text-[#555555] mt-1.5 leading-relaxed">
                  {mask('디지털 테크놀로지를 통해 열방의 다음 세대와 선교지를 연결하는 케이웨이브 미션입니다.')}
                </p>
              </div>

              <div className="space-y-6 pt-1">
                <div className="pt-4 border-t-2 border-[#111111]">
                  <h3 className="font-bold text-[20px] text-[#111111]">
                    {mask('케이웨이브 미션 (K-Wave Mission)')}
                  </h3>
                  <p className="text-[15px] text-[#555555] mt-2 leading-relaxed break-keep">
                    {mask('글로벌 K-Culture 워십 페스티벌, 현지 선교센터 구축 및 크리스천 테크 스타트업 솔루션 개발 사역을 감당하고 있습니다.')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-6 text-[15px]">
                  <div>
                    <span className="text-[#555555] block text-[13px] uppercase font-mono tracking-wider font-bold">
                      공식 문의 및 기술 지원
                    </span>
                    <a
                      href="mailto:admin@kwavemission.org"
                      className="font-mono text-[#3182CE] hover:text-[#111111] underline font-bold mt-1.5 inline-block text-[15px]"
                    >
                      admin@kwavemission.org
                    </a>
                  </div>
                  <div>
                    <span className="text-[#555555] block text-[13px] uppercase font-mono tracking-wider font-bold">
                      개발 철학
                    </span>
                    <span className="text-[#111111] mt-1.5 inline-block font-bold text-[15px]">
                      고대비 에디토리얼 · 로컬 퍼스트 · 고신뢰성
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isInstalled && isInstallable && (
          <div className="bg-[#F8F9FA] border border-[#111111] px-5 py-4 flex items-center justify-between text-[15px] gap-4">
            <span className="text-[15px] font-bold text-[#111111] truncate flex items-center gap-2.5">
              <Download className="w-4 h-4 text-[#3182CE] shrink-0" />
              <span>{mask('오프라인 단기선교 지원: 홈 화면에 앱 설치하기')}</span>
            </span>
            <button
              type="button"
              onClick={install}
              className="px-4 py-2 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] text-[13px] font-bold shrink-0 transition cursor-pointer"
            >
              설치
            </button>
          </div>
        )}

        {/* Global Bottom Gateway Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleContinueGuest}
              className="flex-1 sm:flex-initial h-12 px-5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] font-bold transition cursor-pointer flex items-center justify-center gap-2 text-[15px]"
              title="게스트 모드로 시작하기"
            >
              <Eye className="w-4 h-4 text-[#555555]" />
              <span>게스트 모드로 시작</span>
            </button>

            <button
              type="button"
              onClick={() => {
                localStorage.setItem('vita_intro_dismissed', 'true');
                onOpenLogin();
              }}
              className="flex-1 sm:flex-initial h-12 px-5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] font-bold transition cursor-pointer flex items-center justify-center gap-2 text-[15px]"
              title="관리자 및 팀원 로그인"
            >
              <Lock className="w-4 h-4 text-[#555555]" />
              <span>팀원 로그인</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinueGuest}
            className="w-full sm:w-auto h-12 px-7 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-extrabold transition cursor-pointer flex items-center justify-center gap-2 text-[16px]"
            title={mask('비전트립 ViTA 사역 센터 시작하기')}
          >
            <span>{mask('사역 센터 시작하기')}</span>
            <ArrowRight className="w-4 h-4 text-[#111111]" />
          </button>
        </div>
      </main>

      <footer className="w-full max-w-4xl mx-auto pt-5 pb-2 border-t border-[#E2E8F0] flex flex-col items-center justify-center text-center text-[13px] text-[#555555] gap-1.5 shrink-0">
        <span className="font-medium">{mask('비전트립 ViTA (Vision Trip Assistant) · 케이웨이브 미션')}</span>
        <a
          href="mailto:admin@kwavemission.org"
          className="hover:text-[#111111] transition font-mono text-[13px] text-[#555555] underline"
        >
          admin@kwavemission.org
        </a>
      </footer>
    </div>
  );
}
