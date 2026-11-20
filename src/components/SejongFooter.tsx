import { useState, useRef } from 'react';
import { Mail, Code2, ShieldCheck, Compass, ChevronUp, ExternalLink } from 'lucide-react';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

export type IntroPageId =
  | 'overview'
  | 'pin_setup'
  | 'privacy'
  | 'terms'
  | 'opensource'
  | 'techstack'
  | 'developer';

interface FooterNavItem {
  id: IntroPageId;
  label: string;
  highlight?: boolean;
}

interface RelatedSiteItem {
  label: string;
  domain: string;
  url: string;
}

const FOOTER_NAV_ITEMS: readonly FooterNavItem[] = [
  { id: 'privacy', label: '개인정보처리방침', highlight: true },
  { id: 'terms', label: '이용약관' },
  { id: 'opensource', label: '오픈소스 라이선스(MIT)' },
  { id: 'techstack', label: '사용 기술 스택' },
  { id: 'overview', label: '앱 소개·특징' },
  { id: 'pin_setup', label: '보안 PIN 설정' },
  { id: 'developer', label: '개발자·운영사 안내' },
];

const RELATED_SITES: readonly RelatedSiteItem[] = [
  { label: '넷투닷 운동', domain: 'nettodot.org', url: 'https://nettodot.org' },
  { label: '미션 리포트 앱', domain: 'report.kwavemission.org', url: 'https://report.kwavemission.org' },
  { label: '디지털 명함', domain: 'eerum.goguma.app', url: 'https://eerum.goguma.app' },
  { label: 'AI Podium', domain: 'aipodium.net', url: 'https://aipodium.net' },
  { label: 'AI 앱 기획', domain: 'goguma.app', url: 'https://goguma.app' },
  { label: 'AI 슬라이드', domain: 'vibeslide.goguma.app', url: 'https://vibeslide.goguma.app' },
  { label: 'AI 자산관리', domain: 'vibevault.goguma.app', url: 'https://vibevault.goguma.app' },
  { label: 'AI 일정관리', domain: 'vibecalendar.goguma.app', url: 'https://vibecalendar.goguma.app' },
];

interface SejongFooterProps {
  onNavigatePage: (page: IntroPageId) => void;
  activePage?: IntroPageId | null;
}

export function SejongFooter({ onNavigatePage, activePage = null }: SejongFooterProps) {
  const { mask } = useSecurityCamouflage();
  const [selectedSiteUrl, setSelectedSiteUrl] = useState<string>('');
  const selectRef = useRef<HTMLSelectElement>(null);

  const handleLinkClick = (page: IntroPageId) => {
    onNavigatePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      aria-label="사이트 정책 및 단체 안내 푸터"
      className="w-full bg-[#FFFFFF] text-[#111111] mt-auto no-print border-t border-gray-200"
    >
      {/* TIER 1: Sejong-Style Black Policy Navigation Strip */}
      <div className="w-full bg-[#000000] text-[#FFFFFF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <nav
            aria-label="하단 정책 및 안내 메뉴"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px]"
          >
            {FOOTER_NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`transition cursor-pointer whitespace-nowrap shrink-0 text-left ${
                    item.highlight
                      ? 'text-[#FFE600] font-extrabold hover:underline underline-offset-4'
                      : isActive
                      ? 'text-[#FFE600] font-bold underline underline-offset-4'
                      : 'text-[#FFFFFF]/90 hover:text-[#FFE600] font-medium'
                  }`}
                >
                  {mask(item.label)}
                </button>
              );
            })}
          </nav>

          {/* Right Quick Icon Actions (Icon-Only per RULE[AGENTS_md]) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('overview')}
              className="w-8 h-8 rounded-sm text-[#FFFFFF]/80 hover:text-[#FFE600] hover:bg-white/10 transition cursor-pointer flex items-center justify-center"
              title={mask('앱 소개 및 핵심 특징 보기')}
              aria-label={mask('앱 소개 및 핵심 특징 보기')}
            >
              <Compass className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('privacy')}
              className="w-8 h-8 rounded-sm text-[#FFFFFF]/80 hover:text-[#FFE600] hover:bg-white/10 transition cursor-pointer flex items-center justify-center"
              title="개인정보처리방침 보기"
              aria-label="개인정보처리방침 보기"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('opensource')}
              className="w-8 h-8 rounded-sm text-[#FFFFFF]/80 hover:text-[#FFE600] hover:bg-white/10 transition cursor-pointer flex items-center justify-center"
              title="MIT 오픈소스 라이선스 및 기술 스택 보기"
              aria-label="MIT 오픈소스 라이선스 및 기술 스택 보기"
            >
              <Code2 className="w-4 h-4" />
            </button>
            <a
              href="mailto:admin@kwavemission.org"
              className="w-8 h-8 rounded-sm text-[#FFFFFF]/80 hover:text-[#FFE600] hover:bg-white/10 transition cursor-pointer flex items-center justify-center"
              title="공식 문의 이메일 보내기 (admin@kwavemission.org)"
              aria-label="공식 문의 이메일 보내기 (admin@kwavemission.org)"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* TIER 2: Sejong-Style Institutional White Info + Banner + Related Sites Family Selector */}
      <div className="w-full bg-[#FFFFFF] text-[#111111]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
            {/* Left: Architectural Mark + Organization Details */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              {/* Architectural Pillar Emblem (Sejong Benchmark) */}
              <div
                className="w-12 h-12 shrink-0 flex flex-col justify-between py-0.5 select-none"
                aria-hidden="true"
              >
                <div className="w-full h-1.5 bg-[#111111]" />
                <div className="flex items-stretch justify-between px-1 h-8">
                  <div className="flex gap-1">
                    <span className="w-[3px] h-full bg-[#111111]" />
                    <span className="w-[3px] h-full bg-[#111111]" />
                  </div>
                  <div className="flex gap-1">
                    <span className="w-[3px] h-full bg-[#111111]" />
                    <span className="w-[3px] h-full bg-[#111111]" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-[13.5px] text-[#333333] leading-relaxed">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <strong className="font-extrabold text-[#111111]">
                    {mask('케이웨이브 미션 사역지원팀')}
                  </strong>
                  <span>경기도 부천시 원미구 역곡로 19번길 108동 803호</span>
                </p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                  <span>비영리단체 고유번호 : 141-82-83410</span>
                  <span aria-hidden="true" className="text-gray-300">|</span>
                  <span>
                    이메일 :{' '}
                    <a
                      href="mailto:admin@kwavemission.org"
                      className="font-semibold text-[#111111] hover:underline underline-offset-4"
                    >
                      admin@kwavemission.org
                    </a>
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5">
                  <span>
                    카카오톡 공식 채널 : <strong className="font-bold text-[#111111]">kwavemission</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleLinkClick('developer')}
                    className="px-2.5 py-0.5 border border-gray-300 hover:border-[#111111] text-[12px] font-bold text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition cursor-pointer"
                  >
                    단체정보 확인
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Contact Readout + Net-to-Dot Banner + Related Sites Dropdown + TOP Button */}
            <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
              {/* Prominent Contact Line (Sejong Telephone Benchmark) */}
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[13px] font-bold text-[#555555]">
                  {mask('사역 문의 및 지원')}
                </span>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#111111] hover:underline underline-offset-4 tabular-nums"
                >
                  admin@kwavemission.org
                </a>
              </div>

              {/* Banner + Related Sites Dropdown + TOP */}
              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                {/* 3. Net-to-Dot Movement Member Banner */}
                <a
                  href="https://nettodot.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3.5 border border-gray-300 hover:border-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition flex items-center gap-2.5 shrink-0"
                  title="Net-to-Dot Movement (nettodot.org) 새 창으로 열기"
                >
                  <span className="grid grid-cols-3 gap-[2px]" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFE600] border border-[#111111]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5BC2E7]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E53E3E]" />
                  </span>
                  <span className="text-[13px] font-extrabold tracking-tight text-[#111111] whitespace-nowrap">
                    Net-to-Dot Movement Member
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#555555] shrink-0" />
                </a>

                {/* 2. Related Sites Dropdown + Move Action */}
                <div className="flex items-stretch h-10 border border-gray-300 focus-within:border-[#111111] bg-[#FFFFFF]">
                  <select
                    ref={selectRef}
                    value={selectedSiteUrl}
                    onChange={(e) => setSelectedSiteUrl(e.target.value)}
                    aria-label="관련 사이트 선택"
                    className="h-full pl-3 pr-6 text-[13.5px] font-medium text-[#111111] bg-[#FFFFFF] focus:outline-hidden cursor-pointer w-[148px] sm:w-[160px]"
                  >
                    <option value="">관련 사이트</option>
                    {RELATED_SITES.map((site) => (
                      <option key={site.url} value={site.url}>
                        {site.label}
                      </option>
                    ))}
                  </select>

                  {selectedSiteUrl ? (
                    <a
                      href={selectedSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 h-full border-l border-gray-300 bg-[#FFFFFF] hover:bg-[#FFE600] text-[13.5px] font-bold text-[#111111] flex items-center justify-center transition whitespace-nowrap"
                    >
                      이동
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectRef.current?.focus()}
                      className="px-4 h-full border-l border-gray-300 bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[13.5px] font-bold text-[#555555] hover:text-[#111111] flex items-center justify-center transition cursor-pointer whitespace-nowrap"
                    >
                      이동
                    </button>
                  )}
                </div>

                {/* Square TOP Button (Icon-Only Scroll to Top per RULE[AGENTS_md]) */}
                <button
                  type="button"
                  onClick={handleScrollTop}
                  className="w-10 h-10 border border-gray-300 hover:border-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                  title="페이지 최상단으로 이동 (TOP)"
                  aria-label="페이지 최상단으로 이동 (TOP)"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Rule */}
          <div className="mt-8 pt-5 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12.5px] text-[#555555]">
            <p className="font-mono tracking-tight">
              COPYRIGHT(C) K-WAVE MISSION SUPPORT TEAM. ALL RIGHTS RESERVED.
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{mask('비전트립 ViTA (Vision Trip Assistant)')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">MIT License</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://nettodot.org"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#111111] hover:underline underline-offset-4"
              >
                nettodot.org
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
