import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import type { ViTAContentWidth } from './ViTALayout';

export type IntroPageId =
  | 'overview'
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
];

const COMPACT_FOOTER_ITEMS: readonly FooterNavItem[] = [
  { id: 'privacy', label: '개인정보처리방침', highlight: true },
  { id: 'terms', label: '이용약관' },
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

const FOOTER_CONTAINER_CLASSES: Record<ViTAContentWidth, string> = {
  editorial: 'max-w-[1160px] w-full mx-auto px-6 sm:px-10 lg:px-12',
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8',
  narrow: 'max-w-4xl w-full mx-auto px-4 sm:px-8 md:px-10',
  full: 'max-w-[1160px] w-full mx-auto px-6 sm:px-10 lg:px-12',
};

interface ViTAFooterProps {
  onNavigatePage: (page: IntroPageId) => void;
  activePage?: IntroPageId | null;
  variant?: 'full' | 'compact';
  contentWidth?: ViTAContentWidth;
}

export function ViTAFooter({
  onNavigatePage,
  activePage = null,
  variant = 'full',
  contentWidth = 'editorial',
}: ViTAFooterProps) {
  const { mask } = useSecurityCamouflage();
  const [isEcosystemOpen, setIsEcosystemOpen] = useState(false);
  const containerClass = FOOTER_CONTAINER_CLASSES[contentWidth];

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
        className="w-full bg-[#FAF9F6] dark:bg-[#1A1110] text-[#0F172A] dark:text-[#F7F4ED] mt-auto no-print"
      >
        <div className={containerClass}>
          <div className="border-t border-[#E2E8F0] dark:border-[#F7F4ED]/16 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <nav
              aria-label="하단 정책 및 안내 메뉴"
              className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px]"
            >
              {COMPACT_FOOTER_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLinkClick(item.id)}
                    className={`min-h-[40px] inline-flex items-center transition cursor-pointer whitespace-nowrap shrink-0 text-left ${
                      item.highlight
                        ? 'text-[#0F172A] dark:text-[#F7F4ED] font-semibold hover:text-[#1B4332] dark:hover:text-[#E2C38B] hover:underline underline-offset-4'
                        : isActive
                        ? 'text-[#1B4332] dark:text-[#E2C38B] font-semibold underline underline-offset-4'
                        : 'text-[#334155] dark:text-[#C7C1B5] hover:text-[#0F172A] dark:hover:text-[#F7F4ED] font-normal'
                    }`}
                  >
                    {mask(item.label)}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-[12px] text-[#64748B] dark:text-[#948E82]">
              <span className="tracking-wide">
                © K-Wave Mission · {mask('비전트립 ViTA')} (MIT)
              </span>
              <button
                type="button"
                onClick={handleScrollTop}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 hover:border-[#1B4332] dark:hover:border-[#E2C38B]/70 bg-white dark:bg-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#261C1A] text-[#334155] dark:text-[#C7C1B5] hover:text-[#1B4332] dark:hover:text-[#E2C38B] transition cursor-pointer flex items-center justify-center shrink-0"
                title="페이지 최상단으로 이동"
                aria-label="페이지 최상단으로 이동"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      aria-label="사이트 정책 및 단체 안내 푸터"
      className="w-full bg-[#FAF9F6] dark:bg-[#1A1110] text-[#0F172A] dark:text-[#F7F4ED] mt-auto no-print"
    >
      <div className={containerClass}>
        <div className="border-t border-[#E2E8F0] dark:border-[#F7F4ED]/16 pt-10 pb-8 sm:pt-12 sm:pb-10">
          {/* Minimalist 3-Column Editorial Colophon Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: Organization & Direct Inquiry */}
            <div className="md:col-span-5 space-y-3 min-w-0">
              <p className="text-[11.5px] font-serif italic tracking-[0.14em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                K-WAVE MISSION
              </p>
              <div className="space-y-1.5">
                <p className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight">
                  {mask('케이웨이브 미션 사역지원팀')}
                </p>
                <p className="text-[13.5px] text-[#334155] dark:text-[#C7C1B5] tabular-nums leading-relaxed break-keep">
                  <span>고유번호 141-82-83410</span>
                  <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-[#F7F4ED]/25">·</span>
                  <span>
                    카카오톡 <strong className="font-medium text-[#0F172A] dark:text-[#F7F4ED]">kwavemission</strong>
                  </span>
                </p>
              </div>
              <div className="pt-1">
                <span className="block text-[11.5px] text-[#64748B] dark:text-[#948E82] mb-0.5">
                  {mask('사역 문의 및 지원')}
                </span>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="inline-flex items-center min-h-[44px] text-[17px] sm:text-[18px] font-serif lining-nums font-semibold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] hover:text-[#1B4332] dark:hover:text-[#E2C38B] hover:underline underline-offset-4 tabular-nums break-all transition"
                >
                  admin@kwavemission.org
                </a>
              </div>
            </div>

            {/* Column 2: Policies & License */}
            <div className="md:col-span-3 space-y-2.5 min-w-0">
              <p className="text-[11.5px] font-serif italic tracking-[0.14em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                POLICIES &amp; LICENSE
              </p>
              <nav aria-label="하단 정책 및 안내 메뉴" className="flex flex-col items-start">
                {FOOTER_NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[42px] py-1.5 w-full sm:w-auto inline-flex items-center text-[14px] transition cursor-pointer text-left ${
                        isActive
                          ? 'text-[#1B4332] dark:text-[#E2C38B] font-semibold underline underline-offset-4'
                          : item.highlight
                          ? 'text-[#0F172A] dark:text-[#F7F4ED] font-semibold hover:text-[#1B4332] dark:hover:text-[#E2C38B] hover:underline underline-offset-4'
                          : 'text-[#334155] dark:text-[#C7C1B5] hover:text-[#0F172A] dark:hover:text-[#F7F4ED] font-normal'
                      }`}
                    >
                      {mask(item.label)}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Column 3: Ecosystem & Mobile-Friendly Related Sites */}
            <div className="md:col-span-4 space-y-2.5 min-w-0">
              <p className="text-[11.5px] font-serif italic tracking-[0.14em] uppercase text-[#1B4332] dark:text-[#E2C38B]">
                ECOSYSTEM
              </p>

              <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 border-y border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                <a
                  href="https://nettodot.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] py-2 w-full flex items-center justify-between gap-3 text-[14px] font-medium text-[#0F172A] dark:text-[#F7F4ED] hover:text-[#1B4332] dark:hover:text-[#E2C38B] transition group"
                  title="Net-to-Dot Movement (nettodot.org) 새 창으로 열기"
                >
                  <span className="truncate">Net-to-Dot Movement</span>
                  <ArrowUpRight className="w-4 h-4 text-[#64748B] dark:text-[#948E82] group-hover:text-[#1B4332] dark:group-hover:text-[#E2C38B] transition shrink-0" />
                </a>

                <div>
                  <button
                    type="button"
                    onClick={() => setIsEcosystemOpen((prev) => !prev)}
                    aria-expanded={isEcosystemOpen}
                    className="min-h-[44px] py-2 w-full flex items-center justify-between gap-3 text-[14px] font-medium text-[#334155] dark:text-[#C7C1B5] hover:text-[#0F172A] dark:hover:text-[#F7F4ED] transition cursor-pointer text-left"
                  >
                    <span>관련 사이트 ({RELATED_SITES.length})</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] dark:text-[#948E82] transition-transform duration-200 shrink-0 ${
                        isEcosystemOpen ? 'rotate-180 text-[#1B4332] dark:text-[#E2C38B]' : ''
                      }`}
                    />
                  </button>

                  {isEcosystemOpen && (
                    <div className="pb-3 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                      {RELATED_SITES.map((site) => (
                        <a
                          key={site.url}
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] py-1.5 flex items-center justify-between gap-2 text-[13.5px] text-[#334155] dark:text-[#C7C1B5] hover:text-[#1B4332] dark:hover:text-[#E2C38B] transition group"
                        >
                          <span className="truncate">{site.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82] group-hover:text-[#1B4332] dark:group-hover:text-[#E2C38B] shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Colophon & Copyright Rule */}
          <div className="mt-8 pt-5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 flex items-center justify-between gap-4 text-[12px] text-[#64748B] dark:text-[#948E82]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              <span className="tracking-wide">© K-Wave Mission Support Team. All rights reserved.</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
              <span className="hidden sm:inline">{mask('비전트립 ViTA')} · MIT License</span>
            </div>

            <button
              type="button"
              onClick={handleScrollTop}
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 hover:border-[#1B4332] dark:hover:border-[#E2C38B]/70 bg-white dark:bg-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#261C1A] text-[#334155] dark:text-[#C7C1B5] hover:text-[#1B4332] dark:hover:text-[#E2C38B] transition cursor-pointer flex items-center justify-center shrink-0"
              title="페이지 최상단으로 이동"
              aria-label="페이지 최상단으로 이동"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
