import { useEffect, useRef, useState } from 'react';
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

interface FamilyAppItem {
  label: string;
  url: string;
}

const COMPANY_NAME = '케이웨이브 미션 선교지원실';
const COMPANY_EMAIL = 'admin@kwavemission.org';

const PRODUCT_NAV_ITEMS: readonly FooterNavItem[] = [
  { id: 'overview', label: '제품 소개' },
  { id: 'techstack', label: '인프라 · 기술 스택' },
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
  { id: 'opensource', label: '오픈소스(MIT)' },
  { id: 'techstack', label: '인프라·기술 스택' },
];

const FAMILY_APPS: readonly FamilyAppItem[] = [
  { label: '넷투닷 운동', url: 'https://nettodot.org' },
  { label: '케이웨이브 미션', url: 'https://kwavemission.org' },
  { label: 'K-비전트립앱', url: 'https://visiontrip.kwavemission.org' },
  { label: 'K-선교보고앱', url: 'https://report.kwavemission.org' },
];

const FOOTER_CONTAINER_CLASSES: Record<ViTAContentWidth, string> = {
  editorial: 'max-w-[1160px] w-full mx-auto px-4 sm:px-10 lg:px-12',
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8',
  narrow: 'max-w-4xl w-full mx-auto px-4 sm:px-8 md:px-10',
  full: 'max-w-[1160px] w-full mx-auto px-4 sm:px-10 lg:px-12',
};

interface FamilyAppsDropdownProps {
  className?: string;
}

function FamilyAppsDropdown({ className = '' }: FamilyAppsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Family Apps 메뉴 열기"
        className="w-full sm:w-[180px] h-9 px-3 rounded-[6px] border border-line-strong hover:border-accent bg-surface hover:bg-surface-hover text-[13px] font-medium text-ink transition cursor-pointer flex items-center justify-between gap-2"
      >
        <span className="truncate">Family Apps</span>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-accent' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Family Apps 목록"
          className="absolute bottom-full right-0 mb-2 w-full sm:w-[200px] py-1.5 rounded-[6px] border border-line-strong bg-surface shadow-lg z-40"
        >
          {FAMILY_APPS.map((app) => (
            <a
              key={app.url}
              role="menuitem"
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="px-3.5 py-2 flex items-center justify-between gap-2 text-[13px] font-medium text-ink-secondary hover:text-accent hover:bg-surface-hover transition"
            >
              <span className="truncate">{app.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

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
          <div className="border-t border-line py-4 sm:py-5 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-secondary">
                <span className="font-semibold text-ink">{mask(COMPANY_NAME)}</span>
                <span aria-hidden="true" className="text-line-strong">·</span>
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  className="hover:text-accent hover:underline underline-offset-4 transition"
                >
                  {COMPANY_EMAIL}
                </a>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <FamilyAppsDropdown className="flex-1 sm:flex-none" />
                <button
                  type="button"
                  onClick={handleScrollTop}
                  className="w-9 h-9 rounded-[6px] border border-line-strong hover:border-accent bg-surface hover:bg-surface-hover text-ink-secondary hover:text-accent transition cursor-pointer flex items-center justify-center shrink-0"
                  title="페이지 최상단으로 이동"
                  aria-label="페이지 최상단으로 이동"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-2.5 border-t border-line/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <nav
                aria-label="하단 정책 및 안내 메뉴"
                className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px]"
              >
                {COMPACT_FOOTER_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`min-h-[36px] inline-flex items-center transition cursor-pointer whitespace-nowrap shrink-0 text-left ${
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

              <span className="text-[12px] text-ink-muted tracking-wide">
                © {mask(COMPANY_NAME)} · {mask('비전트립 ViTA')} (MIT)
              </span>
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
        <div className="border-t border-line py-5 md:py-7">
          {/* Mobile Compact Identity + Collapsible <details> Accordions (< 768px) */}
          <div className="md:hidden">
            <div className="pb-3.5 border-b border-line space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-[4px] bg-accent text-accent-ink flex items-center justify-center font-serif lining-nums font-bold text-xs shrink-0">
                  V
                </span>
                <span className="text-[15px] font-bold tracking-tight text-ink">
                  {terms.brandName}
                </span>
              </div>

              <div className="text-[12.5px] text-ink-secondary space-y-1">
                <p className="text-ink-secondary break-keep">
                  {mask('오프라인 우선 · 역할별 사역 운영 워크스페이스')}
                </p>
                <p className="font-semibold text-ink">{mask(COMPANY_NAME)}</p>
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  className="inline-flex items-center gap-1 min-h-[32px] text-[12.5px] font-medium text-ink-secondary hover:text-accent hover:underline underline-offset-4 transition"
                >
                  <span>{COMPANY_EMAIL}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                </a>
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

            {/* Mobile Family Apps Dropdown */}
            <div className="pt-3.5 pb-1">
              <FamilyAppsDropdown className="w-full" />
            </div>
          </div>

          {/* Desktop 4-Column Footer Grid (>= 768px) */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-12 md:gap-6 lg:gap-8">
            {/* Column 1: Product Identity & Company Info */}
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

              <div className="space-y-1 text-[13px] text-ink-secondary">
                <p className="font-semibold text-ink">
                  {mask(COMPANY_NAME)}
                </p>
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  className="inline-flex items-center gap-1 min-h-[36px] text-[13.5px] font-medium text-ink-secondary hover:text-accent hover:underline underline-offset-4 transition break-all"
                >
                  <span>{COMPANY_EMAIL}</span>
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

            {/* Column 4: Family Apps Dropdown */}
            <div className="lg:col-span-3 space-y-2.5 min-w-0">
              <p className="text-[12px] font-semibold text-ink-muted">
                Family Apps
              </p>
              <FamilyAppsDropdown />
            </div>
          </div>

          {/* Bottom Colophon & Copyright Rule */}
          <div className="mt-3.5 md:mt-6 pt-3 md:pt-4 md:border-t border-line flex items-center justify-between gap-3 sm:gap-4 text-[12px] text-ink-muted">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              <span className="tracking-wide leading-relaxed">© 2026 {mask(COMPANY_NAME)}. All rights reserved.</span>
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
