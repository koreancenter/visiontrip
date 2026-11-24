import { ReactNode } from 'react';
import { ViTAFooter, IntroPageId } from './ViTAFooter';

export type ViTAContentWidth = 'wide' | 'editorial' | 'narrow' | 'full';

export const VITA_CONTENT_WIDTH_CLASSES: Record<ViTAContentWidth, string> = {
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8',
  editorial: 'max-w-[1160px] w-full mx-auto px-6 sm:px-10 lg:px-12 pb-20 sm:pb-24',
  narrow: 'max-w-md w-full mx-auto my-auto py-8 px-4 sm:px-0',
  full: 'w-full',
};

export interface ViTALayoutProps {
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
  contentWidth?: ViTAContentWidth;
  /** Optional custom footer override; defaults to ViTAFooter when `onNavigateFooterPage` is supplied */
  footer?: ReactNode;
  /** Footer display density preset ('full' on public portal, 'compact' inside workspace/login) */
  footerVariant?: 'full' | 'compact';
  /** Handler for ViTAFooter navigation links */
  onNavigateFooterPage?: (page: IntroPageId) => void;
  /** Currently highlighted page ID in ViTAFooter */
  activeFooterPage?: IntroPageId | null;
  /** Optional global modals / portals slot */
  modals?: ReactNode;
  /** Optional extra classes on outer shell */
  shellClassName?: string;
  /** Optional extra classes on <main> */
  mainClassName?: string;
}

/**
 * Unified ViTA Luminous Sumi & Champagne Editorial Layout Shell.
 *
 * Enforces Deep Warm Sumi canvas (`#1A1110`) with subtle top-center ambient gallery light sheen,
 * Warm Alabaster typography (`#F7F4ED`), Bright Warm Stone secondary text (`#C7C1B5`),
 * and translucent architectural framing across all views.
 */
export function ViTALayout({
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
}: ViTALayoutProps) {
  const containerClasses = VITA_CONTENT_WIDTH_CLASSES[contentWidth];

  const resolvedFooter =
    footer !== undefined
      ? footer
      : onNavigateFooterPage
      ? (
        <ViTAFooter
          onNavigatePage={onNavigateFooterPage}
          activePage={activeFooterPage}
          variant={footerVariant}
          contentWidth={contentWidth}
        />
      )
      : null;

  return (
    <div
      style={{
        backgroundImage:
          'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(247, 244, 237, 0.05), transparent)',
      }}
      className={`relative min-h-screen bg-[#1A1110] text-[#F7F4ED] flex flex-col font-sans antialiased text-[15px] leading-[1.7] tracking-[-0.012em] selection:bg-[#E2C38B]/30 selection:text-[#F7F4ED] ${shellClassName}`}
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

export interface ViTABrandMarkProps {
  brandName: string;
  brandSub: string;
}

/**
 * Unified ViTA brand lockup used consistently across all portal, auth, and workspace headers.
 */
export function ViTABrandMark({ brandName, brandSub }: ViTABrandMarkProps) {
  return (
    <div className="flex items-center gap-3 text-left min-w-0">
      <div className="w-8 h-8 rounded-[4px] bg-[#F7F4ED] text-[#1A1110] group-hover:bg-[#E2C38B] group-hover:text-[#1A1110] flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight transition shrink-0">
        V
      </div>
      <div className="min-w-0">
        <span className="text-[15px] font-bold tracking-tight text-[#F7F4ED] block leading-tight truncate">
          {brandName}
        </span>
        <span className="text-[12.5px] text-[#C7C1B5] tracking-wider uppercase font-serif italic block leading-tight truncate">
          {brandSub}
        </span>
      </div>
    </div>
  );
}

export interface ViTAPageHeroProps {
  kicker?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/**
 * Standardized ViTA centered editorial document hero header with architectural hairline rule.
 */
export function ViTAPageHero({ kicker, title, subtitle }: ViTAPageHeroProps) {
  return (
    <div
      style={{ borderColor: 'rgba(247, 244, 237, 0.32)' }}
      className="py-12 sm:py-16 border-b text-center"
    >
      {kicker && (
        <p className="text-[13px] font-serif italic tracking-[0.14em] uppercase text-[#E2C38B] mb-3">
          {kicker}
        </p>
      )}
      <h1
        style={{ textWrap: 'balance', fontVariantNumeric: 'lining-nums tabular-nums' }}
        className="text-[32px] sm:text-[42px] lg:text-[46px] font-serif lining-nums font-semibold tracking-tight text-[#F7F4ED] leading-[1.2] break-keep"
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-[15.5px] sm:text-[16.5px] text-[#C7C1B5] mt-4 max-w-2xl mx-auto leading-[1.75] break-keep">
          {subtitle}
        </p>
      )}
    </div>
  );
}
