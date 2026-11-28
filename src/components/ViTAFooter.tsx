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

const PRODUCT_NAV_ITEMS: readonly FooterNavItem[] = [
  { id: 'overview', label: '제품 소개' },
  { id: 'techstack', label: '기술 스택' },
  { id: 'developer', label: '개발자·운영사' },
];

const POLICY_NAV_ITEMS: readonly FooterNavItem[] = [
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
  editorial: 'max-w-[1160px] w-full mx-auto px-4 sm:px-10 lg:px-12',
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8',
  narrow: 'max-w-4xl w-full mx-auto px-4 sm:px-8 md:px-10',
  full: 'max-w-[1160px] w-full mx-auto px-4 sm:px-10 lg:px-12',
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
  const { mask, terms } = useSecurityCamouflage();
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
        className="w-full bg-canvas text-ink mt-auto no-print"
      >
        <div className={containerClass}>
          <div className="border-t border-line py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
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
                    className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center transition cursor-pointer whitespace-nowrap shrink-0 text-left ${
                      item.highlight
                        ? 'text-ink font-semibold hover:text-accent hover:underline underline-offset-4'
                        : isActive
                        ? 'text-accent font-semibold underline underline-offset-4'
                        : 'text-ink-secondary hover:text-ink font-normal'
                    }`}
                  >
                    {mask(item.label)}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-[12px] text-ink-muted">
              <span className="tracking-wide">
                © K-Wave Mission · {mask('비전트립 ViTA')} (MIT)
              </span>
              <button
                type="button"
                onClick={handleScrollTop}
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-[6px] border border-line-strong hover:border-accent bg-surface hover:bg-surface-hover text-ink-secondary hover:text-accent transition cursor-pointer flex items-center justify-center shrink-0"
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
      className="w-full bg-canvas text-ink mt-auto no-print"
    >
      <div className={containerClass}>
        <div className="border-t border-line py-6 sm:py-8">
          {/* Mobile Compact Identity + Collapsible <details> Accordions (< 768px) */}
          <div className="md:hidden">
            <div className="pb-4 border-b border-line space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-[4px] bg-accent text-accent-ink flex items-center justify-center font-serif lining-nums font-bold text-xs shrink-0">
                    V
                  </span>
                  <span className="text-[15px] font-bold tracking-tight text-ink">
                    {terms.brandName}
                  </span>
                </div>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="inline-flex items-center gap-1 min-h-[36px] text-[12.5px] font-medium text-ink hover:text-accent hover:underline underline-offset-4 transition"
                >
                  <span>admin@kwavemission.org</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                </a>
              </div>

              <div className="text-[12.5px] text-ink-secondary space-y-0.5 tabular-nums">
                <p className="text-ink-secondary break-keep">
                  {mask('오프라인 우선 · 역할별 사역 운영 워크스페이스')}
                </p>
                <p className="text-ink-muted text-[12px] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-medium text-ink">{mask('케이웨이브 미션 사역지원팀')}</span>
                  <span aria-hidden="true" className="text-line-strong">·</span>
                  <span>고유번호 106-82-76139</span>
                  <span aria-hidden="true" className="text-line-strong">·</span>
                  <span>카카오톡 kwavemission</span>
                </p>
              </div>
            </div>

            {/* Accordion 1: 제품 및 기술 */}
            <details className="group border-b border-line">
              <summary className="py-3 min-h-[44px] flex items-center justify-between gap-2 text-[13.5px] font-semibold text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none">
                <span>제품 및 기술</span>
                <ChevronDown className="w-4 h-4 text-ink-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent shrink-0" />
              </summary>
              <nav aria-label="제품 및 기술 안내" className="pb-2.5 flex flex-col items-start">
                {PRODUCT_NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[44px] py-1 w-full inline-flex items-center text-[13.5px] transition cursor-pointer text-left ${
                        isActive
                          ? 'text-accent font-semibold underline underline-offset-4'
                          : 'text-ink-secondary hover:text-ink font-medium'
                      }`}
                    >
                      {mask(item.label)}
                    </button>
                  );
                })}
              </nav>
            </details>

            {/* Accordion 2: 정책 및 라이선스 */}
            <details className="group border-b border-line">
              <summary className="py-3 min-h-[44px] flex items-center justify-between gap-2 text-[13.5px] font-semibold text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none">
                <span>정책 및 라이선스</span>
                <ChevronDown className="w-4 h-4 text-ink-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent shrink-0" />
              </summary>
              <nav aria-label="하단 정책 및 안내 메뉴" className="pb-2.5 flex flex-col items-start">
                {POLICY_NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[44px] py-1 w-full inline-flex items-center text-[13.5px] transition cursor-pointer text-left ${
                        isActive
                          ? 'text-accent font-semibold underline underline-offset-4'
                          : item.highlight
                          ? 'text-ink font-semibold hover:text-accent hover:underline underline-offset-4'
                          : 'text-ink-secondary hover:text-ink font-medium'
                      }`}
                    >
                      {mask(item.label)}
                    </button>
                  );
                })}
              </nav>
            </details>

            {/* Accordion 3: 관련 에코시스템 */}
            <details className="group border-b border-line">
              <summary className="py-3 min-h-[44px] flex items-center justify-between gap-2 text-[13.5px] font-semibold text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none">
                <span>관련 에코시스템</span>
                <ChevronDown className="w-4 h-4 text-ink-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent shrink-0" />
              </summary>
              <div className="pb-3 flex flex-col items-start">
                <a
                  href="https://nettodot.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] py-1 w-full flex items-center justify-between gap-2 text-[13.5px] font-medium text-ink hover:text-accent transition group/link"
                >
                  <span className="truncate">Net-to-Dot Movement</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover/link:text-accent transition shrink-0" />
                </a>
                <a
                  href="https://report.kwavemission.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] py-1 w-full flex items-center justify-between gap-2 text-[13.5px] font-medium text-ink-secondary hover:text-accent transition group/link"
                >
                  <span className="truncate">미션 리포트 앱</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover/link:text-accent transition shrink-0" />
                </a>
                <div className="w-full pt-1.5 mt-1 border-t border-line grid grid-cols-2 gap-x-3 gap-y-0.5">
                  {RELATED_SITES.map((site) => (
                    <a
                      key={site.url}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] py-1 flex items-center justify-between gap-2 text-[12.5px] text-ink-secondary hover:text-accent transition group/site"
                    >
                      <span className="truncate">{site.label}</span>
                      <ArrowUpRight className="w-3 h-3 text-ink-muted group-hover/site:text-accent shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </details>
          </div>

          {/* Desktop Commercial SaaS 4-Column Footer Grid (>= 768px) */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-12 md:gap-6 lg:gap-8">
            {/* Column 1: Product Identity & Support Contact */}
            <div className="lg:col-span-4 space-y-4 min-w-0">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-[4px] bg-accent text-accent-ink flex items-center justify-center font-serif lining-nums font-bold text-xs shrink-0">
                    V
                  </span>
                  <span className="text-[15.5px] font-bold tracking-tight text-ink">
                    {terms.brandName}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed break-keep">
                  {mask('오프라인 우선 · 역할별 사역 운영 워크스페이스')}
                </p>
              </div>

              <div className="space-y-1 text-[13px] text-ink-secondary tabular-nums">
                <p className="font-medium text-ink">
                  {mask('케이웨이브 미션 사역지원팀')}
                </p>
                <p className="text-ink-muted">
                  <span>고유번호 106-82-76139</span>
                  <span aria-hidden="true" className="mx-2 text-line-strong">·</span>
                  <span>카카오톡 kwavemission</span>
                </p>
                <a
                  href="mailto:admin@kwavemission.org"
                  className="inline-flex items-center gap-1 min-h-[36px] text-[13.5px] font-medium text-ink hover:text-accent hover:underline underline-offset-4 transition break-all"
                >
                  <span>admin@kwavemission.org</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                </a>
              </div>
            </div>

            {/* Column 2: Product & Architecture */}
            <div className="lg:col-span-2 space-y-2.5 min-w-0">
              <p className="text-[12px] font-semibold text-ink-muted">
                제품 및 기술
              </p>
              <nav aria-label="제품 및 기술 안내" className="flex flex-col items-start">
                {PRODUCT_NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[38px] py-1 inline-flex items-center text-[13.5px] transition cursor-pointer text-left whitespace-nowrap ${
                        isActive
                          ? 'text-accent font-semibold underline underline-offset-4'
                          : 'text-ink-secondary hover:text-ink font-medium'
                      }`}
                    >
                      {mask(item.label)}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Column 3: Policies & License */}
            <div className="lg:col-span-3 space-y-2.5 min-w-0">
              <p className="text-[12px] font-semibold text-ink-muted">
                정책 및 라이선스
              </p>
              <nav aria-label="하단 정책 및 안내 메뉴" className="flex flex-col items-start">
                {POLICY_NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[38px] py-1 inline-flex items-center text-[13.5px] transition cursor-pointer text-left whitespace-nowrap ${
                        isActive
                          ? 'text-accent font-semibold underline underline-offset-4'
                          : item.highlight
                          ? 'text-ink font-semibold hover:text-accent hover:underline underline-offset-4'
                          : 'text-ink-secondary hover:text-ink font-medium'
                      }`}
                    >
                      {mask(item.label)}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Column 4: Ecosystem & Related Sites */}
            <div className="lg:col-span-3 space-y-2.5 min-w-0">
              <p className="text-[12px] font-semibold text-ink-muted">
                관련 에코시스템
              </p>

              <div className="flex flex-col items-start">
                <a
                  href="https://nettodot.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] py-1 w-full flex items-center justify-between gap-2 text-[13.5px] font-medium text-ink hover:text-accent transition group"
                  title="Net-to-Dot Movement (nettodot.org) 새 창으로 열기"
                >
                  <span className="truncate">Net-to-Dot Movement</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent transition shrink-0" />
                </a>

                <a
                  href="https://report.kwavemission.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] py-1 w-full flex items-center justify-between gap-2 text-[13.5px] font-medium text-ink-secondary hover:text-accent transition group"
                  title="미션 리포트 앱 (report.kwavemission.org) 새 창으로 열기"
                >
                  <span className="truncate">미션 리포트 앱</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent transition shrink-0" />
                </a>

                <div className="w-full pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEcosystemOpen((prev) => !prev)}
                    aria-expanded={isEcosystemOpen}
                    className="min-h-[38px] py-1 w-full flex items-center justify-between gap-2 text-[13px] font-medium text-ink-muted hover:text-ink transition cursor-pointer text-left"
                  >
                    <span>관련 서비스 전체 보기 ({RELATED_SITES.length})</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                        isEcosystemOpen ? 'rotate-180 text-accent' : ''
                      }`}
                    />
                  </button>

                  {isEcosystemOpen && (
                    <div className="mt-2 pt-2 border-t border-line grid grid-cols-2 lg:grid-cols-1 gap-x-3 gap-y-0.5">
                      {RELATED_SITES.map((site) => (
                        <a
                          key={site.url}
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[34px] py-1 flex items-center justify-between gap-2 text-[12.5px] text-ink-secondary hover:text-accent transition group"
                        >
                          <span className="truncate">{site.label}</span>
                          <ArrowUpRight className="w-3 h-3 text-ink-muted group-hover:text-accent shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Colophon & Copyright Rule */}
          <div className="mt-4 md:mt-7 pt-2 md:pt-4 md:border-t border-line flex items-center justify-between gap-3 sm:gap-4 text-[12px] text-ink-muted">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              <span className="tracking-wide leading-relaxed">© 2026 K-Wave Mission Support Team. All rights reserved.</span>
              <span aria-hidden="true" className="hidden sm:inline text-line-strong">·</span>
              <span className="hidden sm:inline">{mask('비전트립 ViTA')} · MIT License</span>
            </div>

            <button
              type="button"
              onClick={handleScrollTop}
              className="w-11 h-11 md:w-9 md:h-9 rounded-[6px] border border-line-strong hover:border-accent bg-surface hover:bg-surface-hover text-ink-secondary hover:text-accent transition cursor-pointer flex items-center justify-center shrink-0"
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
