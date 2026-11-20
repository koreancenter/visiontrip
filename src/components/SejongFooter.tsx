import { Mail, Code2, ShieldCheck, Compass } from 'lucide-react';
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

const FOOTER_NAV_ITEMS: readonly FooterNavItem[] = [
  { id: 'privacy', label: '개인정보처리방침', highlight: true },
  { id: 'terms', label: '이용약관' },
  { id: 'opensource', label: '오픈소스 라이선스(MIT)' },
  { id: 'techstack', label: '사용 기술 스택' },
  { id: 'overview', label: '앱 소개·특징' },
  { id: 'pin_setup', label: '보안 PIN 설정' },
  { id: 'developer', label: '개발자·운영사 안내' },
];

interface SejongFooterProps {
  onNavigatePage: (page: IntroPageId) => void;
  activePage?: IntroPageId | null;
}

export function SejongFooter({ onNavigatePage, activePage = null }: SejongFooterProps) {
  const { mask } = useSecurityCamouflage();

  const handleLinkClick = (page: IntroPageId) => {
    onNavigatePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      aria-label="사이트 정책 및 안내 푸터"
      className="w-full bg-[#000000] text-[#FFFFFF] border-t border-[#111111] mt-auto no-print"
    >
      {/* Primary Sejong-Style Black Footer Menu Strip */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <nav
          aria-label="하단 정책 및 안내 메뉴"
          className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[14px]"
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
        <div className="flex items-center gap-2 shrink-0">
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

      {/* Institutional Colophon Line */}
      <div className="border-t border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[13px] text-white/65">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-white/90">
              {mask('비전트립 ViTA (Vision Trip Assistant)')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{mask('케이웨이브 미션 (K-Wave Mission)')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-white/80">MIT License</span>
          </div>
          <div className="font-mono text-[12.5px] text-white/60">
            Copyright © 2026 K-Wave Mission · admin@kwavemission.org
          </div>
        </div>
      </div>
    </footer>
  );
}
