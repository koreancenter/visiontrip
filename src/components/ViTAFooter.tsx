import { useState, useRef } from 'react';
import { ChevronUp, ExternalLink } from 'lucide-react';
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
  { id: 'overview', label: '앱 소개·특징' },
  { id: 'pin_setup', label: '보안 PIN 설정' },
  { id: 'developer', label: '개발자·운영사 안내' },
];

const COMPACT_FOOTER_ITEMS: readonly FooterNavItem[] = [
  { id: 'privacy', label: '개인정보처리방침', highlight: true },
  { id: 'terms', label: '이용약관' },
  { id: 'pin_setup', label: '보안 PIN 설정' },
  { id: 'overview', label: '앱 소개' },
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

interface ViTAFooterProps {
  onNavigatePage: (page: IntroPageId) => void;
  activePage?: IntroPageId | null;
  variant?: 'full' | 'compact';
}

export function ViTAFooter({
  onNavigatePage,
  activePage = null,
  variant = 'full',
}: ViTAFooterProps) {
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

  if (variant === 'compact') {
    return (
      <footer
        aria-label="워크스페이스 정책 및 저작권 푸터"
        className="w-full bg-[#111110] text-[#F7F4ED] mt-auto no-print border-t border-[#F7F4ED]/16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <nav
            aria-label="하단 정책 및 안내 메뉴"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]"
          >
            {COMPACT_FOOTER_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`transition cursor-pointer whitespace-nowrap shrink-0 text-left ${
                    item.highlight
                      ? 'text-[#F7F4ED] font-semibold hover:text-[#E2C38B] hover:underline underline-offset-4'
                      : isActive
                      ? 'text-[#E2C38B] font-semibold underline underline-offset-4'
                      : 'text-[#C7C1B5] hover:text-[#F7F4ED] font-medium'
                  }`}
                >
                  {mask(item.label)}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-[12px] text-[#948E82]">
            <span className="tracking-wide">
              © K-Wave Mission · {mask('비전트립 ViTA')} (MIT)
            </span>
            <button
              type="button"
              onClick={handleScrollTop}
              className="w-8 h-8 rounded-[4px] border border-[#F7F4ED]/20 hover:border-[#F7F4ED]/45 bg-[#292724] hover:bg-[#33302C] text-[#F7F4ED] transition cursor-pointer flex items-center justify-center shrink-0"
              title="페이지 최상단으로 이동"
              aria-label="페이지 최상단으로 이동"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      aria-label="사이트 정책 및 단체 안내 푸터"
      className="w-full bg-[#191816] text-[#F7F4ED] mt-auto no-print border-t border-[#F7F4ED]/16"
    >
      {/* TIER 1: Deep Sumi Policy Navigation Strip */}
      <div className="w-full bg-[#111110] text-[#F7F4ED] border-b border-[#F7F4ED]/16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <nav
            aria-label="하단 정책 및 안내 메뉴"
            className="flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-1.5 text-[13px] sm:text-[13.5px]"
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
                      ? 'text-[#F7F4ED] font-semibold hover:text-[#E2C38B] hover:underline underline-offset-4'
                      : isActive
                      ? 'text-[#E2C38B] font-semibold underline underline-offset-4'
                      : 'text-[#C7C1B5] hover:text-[#F7F4ED] font-normal'
                  }`}
                >
                  {mask(item.label)}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* TIER 2: Lifted Charcoal Institutional Colophon + Related Sites Selector */}
      <div className="w-full bg-[#191816] text-[#F7F4ED]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            {/* Left: Compact Organization Details */}
            <div className="space-y-1.5 text-[13px] sm:text-[13.5px] text-[#C7C1B5] leading-relaxed min-w-0">
              <p className="font-semibold text-[#F7F4ED]">
                {mask('케이웨이브 미션 사역지원팀')}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                <span>고유번호 : 141-82-83410</span>
                <span aria-hidden="true" className="text-[#F7F4ED]/25">|</span>
                <span>
                  카카오톡 : <strong className="font-semibold text-[#F7F4ED]">kwavemission</strong>
                </span>
              </div>
            </div>

            {/* Right: Contact Readout + Net-to-Dot Banner + Related Sites Dropdown + TOP Button */}
            <div className="flex flex-col items-start lg:items-end gap-3.5 shrink-0 min-w-0">
              {/* Contact Line */}
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[12.5px] font-medium text-[#C7C1B5]">
                  {mask('사역 문의 및 지원')}
                </span>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="text-[17px] sm:text-[19px] font-serif lining-nums font-semibold tracking-tight text-[#F7F4ED] hover:text-[#E2C38B] hover:underline underline-offset-4 tabular-nums break-all transition"
                >
                  admin@kwavemission.org
                </a>
              </div>

              {/* Banner + Related Sites Dropdown + TOP */}
              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                {/* Net-to-Dot Movement Member Banner */}
                <a
                  href="https://nettodot.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:flex h-10 px-3.5 rounded-[4px] border border-[#F7F4ED]/20 hover:border-[#F7F4ED]/45 bg-[#292724] hover:bg-[#33302C] transition items-center gap-2 shrink-0"
                  title="Net-to-Dot Movement (nettodot.org) 새 창으로 열기"
                >
                  <span className="grid grid-cols-3 gap-[2px]" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F7F4ED]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E2C38B]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F7F4ED]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C7C1B5]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F7F4ED]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E2C38B]/80" />
                  </span>
                  <span className="text-[12.5px] font-semibold tracking-tight text-[#F7F4ED] whitespace-nowrap">
                    Net-to-Dot Movement
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C7C1B5] shrink-0" />
                </a>

                {/* Related Sites Dropdown + Move Action */}
                <div className="flex items-stretch h-10 rounded-[4px] border border-[#F7F4ED]/20 focus-within:border-[#E2C38B] bg-[#292724] overflow-hidden flex-1 sm:flex-initial min-w-0">
                  <select
                    ref={selectRef}
                    value={selectedSiteUrl}
                    onChange={(e) => setSelectedSiteUrl(e.target.value)}
                    aria-label="관련 사이트 선택"
                    className="h-full pl-3 pr-5 text-[13px] font-medium text-[#F7F4ED] bg-[#292724] border-none focus:outline-hidden cursor-pointer flex-1 sm:w-[152px] min-w-0"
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
                      className="px-3.5 h-full border-l border-[#F7F4ED]/16 bg-[#292724] hover:bg-[#33302C] text-[13px] font-semibold text-[#F7F4ED] flex items-center justify-center transition whitespace-nowrap"
                    >
                      이동
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectRef.current?.focus()}
                      className="px-3.5 h-full border-l border-[#F7F4ED]/16 bg-[#292724] hover:bg-[#33302C] text-[13px] font-semibold text-[#C7C1B5] hover:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer whitespace-nowrap"
                    >
                      이동
                    </button>
                  )}
                </div>

                {/* Square TOP Button (Icon-Only Scroll to Top per RULE[AGENTS_md]) */}
                <button
                  type="button"
                  onClick={handleScrollTop}
                  className="w-10 h-10 rounded-[4px] border border-[#F7F4ED]/20 hover:border-[#F7F4ED]/45 bg-[#292724] hover:bg-[#33302C] text-[#F7F4ED] transition cursor-pointer flex items-center justify-center shrink-0"
                  title="페이지 최상단으로 이동"
                  aria-label="페이지 최상단으로 이동"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Rule */}
          <div className="mt-7 pt-4 border-t border-[#F7F4ED]/16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[12px] text-[#948E82]">
            <p className="tracking-wide">
              © K-Wave Mission Support Team. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>{mask('비전트립 ViTA')}</span>
              <span aria-hidden="true">·</span>
              <span>MIT License</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
