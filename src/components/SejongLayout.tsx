import { ReactNode } from 'react';
import { SejongFooter, IntroPageId } from './SejongFooter';

export type SejongContentWidth = 'wide' | 'editorial' | 'narrow' | 'full';

export const SEJONG_CONTENT_WIDTH_CLASSES: Record<SejongContentWidth, string> = {
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8',
  editorial: 'max-w-[1160px] w-full mx-auto px-6 sm:px-10 lg:px-12 pb-20 sm:pb-24',
  narrow: 'max-w-md w-full mx-auto my-auto py-8 px-4 sm:px-0',
  full: 'w-full',
};

export interface SejongLayoutProps {
  /** Optional full-bleed top utility bar or status banner rendered above header */
  topBanner?: ReactNode;
  /** Top navigation bar / header slot */
  header?: ReactNode;
  /** Main content rendered inside standardized <main> editorial container */
  children: ReactNode;
  /**
   * Main container width, horizontal gutter, and vertical padding preset:
   * - `'wide'` (default): `max-w-[1440px]` workspace grid with `px-4 sm:px-6 lg:px-8 py-8`
   * - `'editorial'`: `max-w-[1160px]` airy long-form reading canvas (`px-6 sm:px-10 lg:px-12 pb-20 sm:pb-24`)
   * - `'narrow'`: `max-w-md` centered gate/form layout
   * - `'full'`: Full-bleed container
   */
  contentWidth?: SejongContentWidth;
  /** Optional custom footer override; defaults to SejongFooter when `onNavigateFooterPage` is supplied */
  footer?: ReactNode;
  /** Footer display density preset ('full' on public portal, 'compact' inside workspace/login) */
  footerVariant?: 'full' | 'compact';
  /** Handler for SejongFooter navigation links */
  onNavigateFooterPage?: (page: IntroPageId) => void;
  /** Currently highlighted page ID in SejongFooter */
  activeFooterPage?: IntroPageId | null;
  /** Optional global modals / portals slot */
  modals?: ReactNode;
  /** Optional extra classes on outer shell */
  shellClassName?: string;
  /** Optional extra classes on <main> */
  mainClassName?: string;
}

/**
 * Unified Sejong Cultural Center-inspired High-Contrast Editorial Layout Shell.
 *
 * Enforces consistent global canvas background (`#FFFFFF`), jet-black typography (`#111111`),
 * crisp editorial scale (`15px` base, `1.65` line-height, `-0.015em` tracking),
 * outer container margins, and black institutional footer framing across all views.
 */
export function SejongLayout({
  topBanner,
  header,
  children,
  contentWidth = 'wide',
  footer,
  footerVariant = 'full',
  onNavigateFooterPage,
  activeFooterPage = null,
  modals,
  shellClassName = '',
  mainClassName = '',
}: SejongLayoutProps) {
  const containerClasses = SEJONG_CONTENT_WIDTH_CLASSES[contentWidth];

  const resolvedFooter =
    footer !== undefined
      ? footer
      : onNavigateFooterPage
      ? (
        <SejongFooter
          onNavigatePage={onNavigateFooterPage}
          activePage={activeFooterPage}
          variant={footerVariant}
        />
      )
      : null;

  return (
    <div
      className={`min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col font-sans antialiased text-[15px] leading-[1.65] tracking-[-0.015em] selection:bg-[#5BC2E7] selection:text-[#111111] ${shellClassName}`}
    >
      {topBanner}
      {header}

      <main className={`flex-1 ${containerClasses} ${mainClassName}`}>
        {children}
      </main>

      {resolvedFooter}
      {modals}
    </div>
  );
}

export interface SejongPageHeroProps {
  kicker?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/**
 * Standardized Sejong-style centered document hero header with 2px solid #111111 architectural rule.
 */
export function SejongPageHero({ kicker, title, subtitle }: SejongPageHeroProps) {
  return (
    <div className="py-12 sm:py-16 border-b-2 border-[#111111] text-center">
      {kicker && (
        <p className="text-[13px] font-mono tracking-widest uppercase text-[#555555] mb-3">
          {kicker}
        </p>
      )}
      <h1 className="text-[32px] sm:text-[42px] lg:text-[46px] font-extrabold tracking-tight text-[#111111] leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-[16px] sm:text-[17px] text-[#555555] mt-4 max-w-2xl mx-auto leading-relaxed break-keep">
          {subtitle}
        </p>
      )}
    </div>
  );
}
