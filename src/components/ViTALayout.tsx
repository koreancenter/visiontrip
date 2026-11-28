import { ReactNode } from 'react';
import { ViTAFooter, IntroPageId } from './ViTAFooter';

export type ViTAContentWidth = 'wide' | 'editorial' | 'narrow' | 'full';

export const VITA_CONTENT_WIDTH_CLASSES: Record<ViTAContentWidth, string> = {
  wide: 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8',
  editorial: 'max-w-[1160px] w-full mx-auto px-4 sm:px-10 lg:px-12 pb-14 sm:pb-24',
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
 * Unified ViTA Layout Shell (Modern Mission Workspace Light-First + Night/Field Low-Light Dark Mode).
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
      className={`relative min-h-screen bg-canvas text-ink flex flex-col font-sans antialiased text-[15px] leading-[1.7] tracking-[-0.012em] selection:bg-accent/15 selection:text-ink dark:selection:bg-accent/25 ${shellClassName}`}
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
  hideSubOnMobile?: boolean;
}

/**
 * Unified ViTA brand lockup used consistently across all portal, auth, and workspace headers.
 */
export function ViTABrandMark({ brandName, brandSub, hideSubOnMobile = false }: ViTABrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0">
      <div className="w-8 h-8 rounded-[4px] bg-accent text-accent-ink group-hover:bg-accent-hover flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight transition shrink-0">
        V
      </div>
      <div className="min-w-0">
        <span className="text-[15px] font-bold tracking-tight text-ink block leading-tight truncate">
          {brandName}
        </span>
        <span
          className={`text-[12.5px] text-ink-muted dark:text-ink-secondary tracking-wider uppercase font-serif italic leading-tight truncate ${
            hideSubOnMobile ? 'hidden sm:block' : 'block'
          }`}
        >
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
    <div className="py-8 sm:py-16 border-b border-line-strong text-center">
      {kicker && (
        <p className="text-[12px] sm:text-[13px] font-serif italic tracking-[0.14em] uppercase text-accent mb-2.5 sm:mb-3">
          {kicker}
        </p>
      )}
      <h1
        style={{ textWrap: 'balance', fontVariantNumeric: 'lining-nums tabular-nums' }}
        className="text-[26px] sm:text-[42px] lg:text-[46px] font-serif lining-nums font-semibold tracking-tight text-ink leading-[1.2] break-keep"
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-[14.5px] sm:text-[16.5px] text-ink-secondary mt-3 sm:mt-4 max-w-2xl mx-auto leading-[1.65] sm:leading-[1.75] break-keep">
          {subtitle}
        </p>
      )}
    </div>
  );
}
