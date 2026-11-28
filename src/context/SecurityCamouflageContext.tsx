import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
  ElementType,
} from 'react';

/**
 * Key Terminology Mapping Dictionary
 * Maps sensitive mission/church terms to neutral global volunteer/cultural exchange terms.
 */
export interface TerminologyCategory {
  category: string;
  original: string;
  camouflaged: string;
  englishNeutral: string;
}

export const KEY_TERMINOLOGY_LIST: TerminologyCategory[] = [
  {
    category: 'Event / Trip',
    original: '비전트립',
    camouflaged: '한국문화 교류 캠프',
    englishNeutral: 'Cultural Exchange Camp',
  },
  {
    category: 'Event / Trip',
    original: '단기선교',
    camouflaged: '한국문화 교류 캠프',
    englishNeutral: 'Cultural Exchange Camp',
  },
  {
    category: 'Leader / Role',
    original: '파송 선교사',
    camouflaged: '현지 프로젝트 코디네이터',
    englishNeutral: 'Project Coordinator',
  },
  {
    category: 'Leader / Role',
    original: '인솔 목사',
    camouflaged: '현지 프로젝트 코디네이터',
    englishNeutral: 'Project Coordinator',
  },
  {
    category: 'Program',
    original: 'VBS',
    camouflaged: 'K-Youth 문화 체험 워크숍',
    englishNeutral: 'Youth Cultural Workshop',
  },
  {
    category: 'Program',
    original: '여름성경학교',
    camouflaged: 'K-Youth 문화 체험 워크숍',
    englishNeutral: 'Youth Cultural Workshop',
  },
  {
    category: 'Ceremony',
    original: '파송식',
    camouflaged: '오프닝 세션',
    englishNeutral: 'Opening Session',
  },
  {
    category: 'Ceremony',
    original: '주일예배',
    camouflaged: '문화 페스티벌',
    englishNeutral: 'Cultural Festival',
  },
  {
    category: 'Ceremony',
    original: '집회',
    camouflaged: '문화 페스티벌',
    englishNeutral: 'Festival',
  },
  {
    category: 'Daily Note',
    original: 'QT',
    camouflaged: 'Daily Reflection',
    englishNeutral: 'Daily Reflection',
  },
  {
    category: 'Daily Note',
    original: '묵상',
    camouflaged: 'Daily Reflection',
    englishNeutral: 'Daily Reflection',
  },
  {
    category: 'Daily Note',
    original: '기도제목',
    camouflaged: '팀 공유 메모',
    englishNeutral: 'Team Note',
  },
  {
    category: 'Document',
    original: '파송확인서',
    camouflaged: '대외 교류 봉사단 파견증명서',
    englishNeutral: 'Official Exchange Certificate',
  },
  {
    category: 'Document',
    original: '선교공문',
    camouflaged: '대외 교류 봉사단 파견증명서',
    englishNeutral: 'Official Exchange Certificate',
  },
];

/**
 * Key-Value Translation Map for translation helper `t(key, defaultText)`
 */
export const TRANSLATION_KEY_MAP: Record<string, { original: string; camouflaged: string }> = {
  // Category keys
  'event.trip': { original: '비전트립 / 단기선교', camouflaged: '한국문화 교류 캠프' },
  'leader.role': { original: '파송 선교사 / 인솔 목사', camouflaged: '현지 프로젝트 코디네이터' },
  'program.vbs': { original: 'VBS / 여름성경학교', camouflaged: 'K-Youth 문화 체험 워크숍' },
  'ceremony.sending': { original: '파송식', camouflaged: '오프닝 세션' },
  'ceremony.worship': { original: '주일예배 / 집회', camouflaged: '문화 페스티벌' },
  'note.qt': { original: 'QT / 묵상', camouflaged: 'Daily Reflection' },
  'note.prayer': { original: '기도제목', camouflaged: '팀 공유 메모' },
  'document.cert': { original: '파송확인서 / 선교공문', camouflaged: '대외 교류 봉사단 파견증명서' },

  // Direct term lookups
  '비전트립': { original: '비전트립', camouflaged: '한국문화 교류 캠프' },
  '단기선교': { original: '단기선교', camouflaged: '한국문화 교류 캠프' },
  '파송 선교사': { original: '파송 선교사', camouflaged: '현지 프로젝트 코디네이터' },
  '인솔 목사': { original: '인솔 목사', camouflaged: '현지 프로젝트 코디네이터' },
  '파송선교사': { original: '파송선교사', camouflaged: '현지프로젝트코디네이터' },
  '인솔목사': { original: '인솔목사', camouflaged: '현지프로젝트코디네이터' },
  'VBS': { original: 'VBS', camouflaged: 'K-Youth 문화 체험 워크숍' },
  '여름성경학교': { original: '여름성경학교', camouflaged: 'K-Youth 문화 체험 워크숍' },
  '파송식': { original: '파송식', camouflaged: '오프닝 세션' },
  '주일예배': { original: '주일예배', camouflaged: '문화 페스티벌' },
  '집회': { original: '집회', camouflaged: '문화 페스티벌' },
  'QT': { original: 'QT', camouflaged: 'Daily Reflection' },
  '묵상': { original: '묵상', camouflaged: 'Daily Reflection' },
  '기도제목': { original: '기도제목', camouflaged: '팀 공유 메모' },
  '파송확인서': { original: '파송확인서', camouflaged: '대외 교류 봉사단 파견증명서' },
  '선교공문': { original: '선교공문', camouflaged: '대외 교류 봉사단 파견증명서' },
};

/**
 * Comprehensive Terminology Replacement Dictionary.
 * Ordered from longest string to shortest string to match composite phrases first.
 */
export const TERMINOLOGY_DICTIONARY: [string, string][] = [
  // 1. Specific High-Priority Target Phrases
  ['대외 교류 봉사단 파견증명서', '대외 교류 봉사단 파견증명서'],
  ['현지 프로젝트 코디네이터', '현지 프로젝트 코디네이터'],
  ['K-Youth 문화 체험 워크숍', 'K-Youth 문화 체험 워크숍'],
  ['한국문화 교류 캠프', '한국문화 교류 캠프'],
  ['Vision Trip Assistant', 'Global Camp Assistant'],
  ['Official Exchange Certificate', 'Official Exchange Certificate'],
  ['Youth Cultural Workshop', 'Youth Cultural Workshop'],
  ['Cultural Exchange Camp', 'Cultural Exchange Camp'],
  ['Project Coordinator', 'Project Coordinator'],
  ['Daily Reflection', 'Daily Reflection'],
  ['Opening Session', 'Opening Session'],
  ['Cultural Festival', 'Cultural Festival'],
  ['Team Note', 'Team Note'],

  // 2. Sensitive Composite Phrases
  ['대외교류 봉사단 파견증명서', '대외교류 봉사단 파견증명서'],
  ['현지프로젝트코디네이터', '현지프로젝트코디네이터'],
  ['현지 프로젝트 코디네이터', '현지 프로젝트 코디네이터'],
  ['개인 사역 및 기도제목', '개인 활동 및 팀 공유 메모'],
  ['비전트립 ViTA', '문화교류 ViTA'],
  ['케이웨이브 미션', '케이웨이브 글로벌'],
  ['K-Wave Mission', 'K-Wave Global'],
  ['선교버스(45인승)', '대형버스(45인승)'],
  ['여름성경학교', 'K-Youth 문화 체험 워크숍'],
  ['파송확인서', '대외 교류 봉사단 파견증명서'],
  ['현지사역(VBS/전도)', '현지활동(Edu/나눔)'],
  ['사역팀(VBS/전도)', '활동팀(Edu/나눔)'],
  ['게스트하우스/수양관', '게스트하우스/연수원'],
  ['동역자·협력선교사', '협력자·현지활동가'],
  ['사역 일정 & 묵상', '활동 일정 & 리뷰'],
  ['인솔목회자/팀장', '현장총괄자/팀장'],
  ['사역지탐방/교제', '활동지탐방/교류'],
  ['현지교회/사역지', '현지센터/활동지'],
  ['파송교단/선교회', '파견본부/협력회'],
  ['영적결산/집회', '활동결산/행사'],
  ['영적훈련/기도', '역량교육/준비'],
  ['사전훈련/기도', '사전교육/준비'],
  ['사역준비/대본', '활동준비/대본'],
  ['선교 문서·안전', '공식 문서·안전'],
  ['워십 페스티벌', '문화 페스티벌'],
  ['선교지/사역지', '활동지/현장지'],
  ['선교지·사역지', '활동지·현장지'],
  ['선교단체/센터', '협력단체/센터'],
  ['책임 교역자', '책임 인솔자'],
  ['파송 선교사', '현지 프로젝트 코디네이터'],
  ['인솔 목사', '현지 프로젝트 코디네이터'],
  ['파송선교사', '현지 프로젝트 코디네이터'],
  ['인솔목사', '현지 프로젝트 코디네이터'],
  ['숙소·선교관', '숙소·연수원'],
  ['선교협조공문', '공식협조공문'],
  ['현지협력교회', '현지협력센터'],
  ['현지인목회자', '현지인총괄자'],
  ['사역비/헌금', '활동비/기금'],
  ['숙소/선교관', '숙소/연수원'],
  ['파견확인서', '파견증명서'],
  ['선교위원회', '운영위원회'],
  ['선교 공문', '공식 공문'],
  ['선교공문', '대외 교류 봉사단 파견증명서'],
  ['인솔 단장', '현장 총괄'],
  ['인솔단장', '현장총괄'],
  ['단기선교', '한국문화 교류 캠프'],
  ['청년선교부', '청년봉사단'],
  ['대학선교회', '대학봉사단'],
  ['선교지원금', '활동지원금'],
  ['선교후원금', '활동지원금'],
  ['교회지원금', '센터지원금'],
  ['주일예배', '문화 페스티벌'],
  ['찬양/예배', '음악/모임'],
  ['사역 일정', '활동 일정'],
  ['선교 팀원', '참여 팀원'],
  ['선교 재정', '운영 재정'],
  ['선교 버스', '전용 버스'],
  ['선교 밴', '전용 밴'],
  ['선교밴', '전용밴'],
  ['기도제목', '팀 공유 메모'],
  ['선교센터', '교류센터'],
  ['감사헌금', '운영기금'],
  ['기도모임', '준비모임'],
  ['소예배실', '소회의실'],
  ['대예배실', '대강당실'],
  ['중보기도', '상호협력'],
  ['사역물품', '활동물품'],
  ['할렐루야', '글로벌팀'],
  ['크리스천', '글로벌팀'],
  ['그리스도', '인류애의'],
  ['비전트립', '문화교류'],
  ['파송식', '오프닝 세션'],
  ['선교적', '공익적'],
  ['복음적', '공익적'],
  ['선교사', '활동가'],
  ['선교단', '봉사단'],
  ['선교국', '운영국'],
  ['사역자', '활동가'],
  ['교역자', '인솔자'],
  ['목회자', '총괄자'],
  ['전도사', '담당자'],
  ['후원금', '지원금'],
  ['사역지', '현장지'],
  ['선교지', '활동지'],
  ['선교관', '연수원'],
  ['동역자', '협력자'],
  ['가스펠', '합창곡'],
  ['예배실', '회의실'],
  ['예배당', '세미나'],
  ['기도회', '준비회'],
  ['사역비', '활동비'],
  ['사역팀', '활동팀'],
  ['목사', '리더'],
  ['선교', '봉사'],
  ['사역', '활동'],
  ['교회', '센터'],
  ['기도', '준비'],
  ['중보', '공유'],
  ['전도', '나눔'],
  ['예배', '모임'],
  ['찬양', '음악'],
  ['워십', '문화'],
  ['열방', '글로벌'],
  ['성경', '교재'],
  ['말씀', '주제'],
  ['큐티', '리딩'],
  ['은혜', '소감'],
  ['헌금', '기금'],
  ['영적', '성찰'],
  ['집회', '문화 페스티벌'],
  ['묵상', 'Daily Reflection'],
  ['파송', '파견'],
  ['복음', '희망'],
  ['성도', '회원'],
  ['VBS', 'K-Youth 문화 체험 워크숍'],
  ['QT', 'Daily Reflection'],
];

// Pre-compiled regex for fast string replacement
const ESCAPED_KEYS = TERMINOLOGY_DICTIONARY.map(([key]) =>
  key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
);
const MASKING_REGEX = new RegExp(ESCAPED_KEYS.join('|'), 'g');
const DICT_MAP = new Map(TERMINOLOGY_DICTIONARY);

export interface SecurityCamouflageContextValue {
  /**
   * Primary state flags
   */
  isSecurityMode: boolean;
  isCamouflage: boolean; // Alias for backward compatibility

  /**
   * Toggle & Setter functions
   */
  toggleSecurityMode: () => void;
  toggleCamouflage: () => void; // Alias for backward compatibility
  setSecurityMode: (val: boolean) => void;
  setCamouflage: (val: boolean) => void; // Alias for backward compatibility

  /**
   * Translation helper: safely resolves text based on active mode
   * @param key Category key (e.g. 'event.trip', 'program.vbs') or literal term (e.g. '비전트립')
   * @param defaultText Optional fallback text
   */
  t: (key: string, defaultText?: string) => string;

  /**
   * Dynamic string replacement function that masks all sensitive terms
   */
  getCamouflagedText: (text?: string | null) => string;
  mask: (text?: string | null) => string; // Alias for backward compatibility

  /**
   * Pre-computed common terminology tokens for UI bindings
   */
  terms: {
    brandName: string;
    brandSub: string;
    visionTrip: string;
    ministry: string;
    mission: string;
    church: string;
    pastor: string;
    missionary: string;
    prayer: string;
    qt: string;
    scripture: string;
    worship: string;
    praise: string;
    scheduleTab: string;
    attendeesTab: string;
    budgetTab: string;
    documentsTab: string;
    venuesTab: string;
    vendorsTab: string;
    dashboardTab: string;
    sendingOff: string;
  };
}

const SecurityCamouflageContext = createContext<SecurityCamouflageContextValue | null>(null);

const STORAGE_KEY = 'vita_camouflage_mode';

interface SecurityCamouflageProviderProps {
  children: ReactNode;
}

export const SecurityCamouflageProvider: React.FC<SecurityCamouflageProviderProps> = ({ children }) => {
  const [isSecurityMode, setIsSecurityModeState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const setSecurityMode = useCallback((val: boolean) => {
    setIsSecurityModeState(val);
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch {}
    setToastMessage(
      val
        ? '보안 모드 활성화 (대외 중립 용어로 마스킹)'
        : '일반 사역 모드 복귀 (표준 선교 명칭 표시)'
    );
  }, []);

  const toggleSecurityMode = useCallback(() => {
    setIsSecurityModeState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {}
      setToastMessage(
        next
          ? '보안 모드 활성화 (대외 중립 용어로 마스킹)'
          : '일반 사역 모드 복귀 (표준 선교 명칭 표시)'
      );
      return next;
    });
  }, []);

  // Sync data-camouflage attribute cleanly on root element without interfering with active data-theme
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isSecurityMode) {
      document.documentElement.setAttribute('data-camouflage', 'true');
    } else {
      document.documentElement.removeAttribute('data-camouflage');
    }
  }, [isSecurityMode]);

  // Auto-dismiss toast notification
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Global Keyboard Shortcut: Alt + C or Option + C or Ctrl + Shift + C
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const isAltC = e.altKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC');
      const isCtrlShiftC =
        e.ctrlKey && e.shiftKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC');

      if (isAltC || isCtrlShiftC) {
        e.preventDefault();
        toggleSecurityMode();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSecurityMode]);

  // Dynamic masking function
  const getCamouflagedText = useCallback(
    (text?: string | null): string => {
      if (!text) return '';
      if (!isSecurityMode) return text;

      return text.replace(MASKING_REGEX, (matched) => {
        return DICT_MAP.get(matched) || matched;
      });
    },
    [isSecurityMode]
  );

  // Translation helper function t(key, defaultText)
  const t = useCallback(
    (key: string, defaultText?: string): string => {
      const entry = TRANSLATION_KEY_MAP[key];
      if (entry) {
        return isSecurityMode ? entry.camouflaged : entry.original;
      }

      if (isSecurityMode) {
        if (DICT_MAP.has(key)) {
          return DICT_MAP.get(key)!;
        }
        return getCamouflagedText(defaultText !== undefined ? defaultText : key);
      }

      return defaultText !== undefined ? defaultText : key;
    },
    [isSecurityMode, getCamouflagedText]
  );

  // Pre-computed common terminology tokens
  const terms = useMemo(
    () => ({
      brandName: isSecurityMode ? '문화교류 ViTA' : '비전트립 ViTA',
      brandSub: isSecurityMode ? 'Global Camp Assistant' : 'Vision Trip Assistant',
      visionTrip: isSecurityMode ? '한국문화 교류 캠프' : '비전트립',
      ministry: isSecurityMode ? '활동' : '사역',
      mission: isSecurityMode ? '봉사' : '선교',
      church: isSecurityMode ? '센터' : '교회',
      pastor: isSecurityMode ? '현지 프로젝트 코디네이터' : '인솔 목사',
      missionary: isSecurityMode ? '현지 프로젝트 코디네이터' : '파송 선교사',
      prayer: isSecurityMode ? '팀 공유 메모' : '기도제목',
      qt: isSecurityMode ? 'Daily Reflection' : 'QT',
      scripture: isSecurityMode ? '주제' : '말씀',
      worship: isSecurityMode ? '문화 페스티벌' : '주일예배',
      praise: isSecurityMode ? '음악' : '찬양',
      scheduleTab: isSecurityMode ? '활동 일정' : '사역 일정',
      attendeesTab: isSecurityMode ? '참여 팀원' : '선교 팀원',
      budgetTab: isSecurityMode ? '운영 재정' : '선교 재정',
      documentsTab: isSecurityMode ? '공식 문서·안전' : '선교 문서·안전',
      venuesTab: isSecurityMode ? '활동지/현장지' : '선교지/사역지',
      vendorsTab: isSecurityMode ? '현지 협력자' : '협력 선교사',
      dashboardTab: isSecurityMode ? '활동 대시보드' : '사역 대시보드',
      sendingOff: isSecurityMode ? '오프닝 세션' : '파송식',
    }),
    [isSecurityMode]
  );

  const value = useMemo(
    () => ({
      isSecurityMode,
      isCamouflage: isSecurityMode, // Backward compatibility alias
      toggleSecurityMode,
      toggleCamouflage: toggleSecurityMode, // Backward compatibility alias
      setSecurityMode,
      setCamouflage: setSecurityMode, // Backward compatibility alias
      t,
      getCamouflagedText,
      mask: getCamouflagedText, // Backward compatibility alias
      terms,
    }),
    [isSecurityMode, toggleSecurityMode, setSecurityMode, t, getCamouflagedText, terms]
  );

  return (
    <SecurityCamouflageContext.Provider value={value}>
      {children}

      {/* Floating Discreet Camouflage Mode Toast Notice */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          <div
            className={`px-5 py-3 rounded-[6px] text-[14px] font-bold border shadow-2xl flex items-center gap-2.5 ${
              isSecurityMode
                ? 'bg-highlight-soft text-ink border-highlight-border dark:bg-highlight-soft dark:text-ink dark:border-accent'
                : 'bg-white text-ink border-line dark:bg-surface dark:text-ink dark:border-line-strong'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isSecurityMode ? 'bg-highlight dark:bg-accent' : 'bg-[#15803D] dark:bg-[#6EE7B7]'
              }`}
            />
            <span className="tracking-tight">{toastMessage}</span>
            <span className="text-[13px] text-ink-muted dark:text-ink-secondary font-mono ml-1 hidden sm:inline">
              [Alt+C]
            </span>
          </div>
        </div>
      )}
    </SecurityCamouflageContext.Provider>
  );
};

/**
 * Backward compatibility alias for SecurityCamouflageProvider
 */
export const CamouflageProvider = SecurityCamouflageProvider;

/**
 * Custom Hook: useSecurityCamouflage
 */
export function useSecurityCamouflage(): SecurityCamouflageContextValue {
  const context = useContext(SecurityCamouflageContext);
  if (!context) {
    throw new Error('useSecurityCamouflage must be used within a SecurityCamouflageProvider');
  }
  return context;
}

/**
 * Backward compatibility alias for useSecurityCamouflage
 */
export const useCamouflage = useSecurityCamouflage;

/**
 * Task 2: UI Safety Wrapper (`CamouflageText` Component)
 *
 * Example Usage:
 * <CamouflageText original="비전트립" camouflaged="한국문화 교류 캠프" className="truncate" />
 * <CamouflageText original="여름성경학교" className="truncate" />
 * <CamouflageText>비전트립 발리 파송식</CamouflageText>
 */
export interface CamouflageTextProps extends React.HTMLAttributes<HTMLElement> {
  original?: string;
  camouflaged?: string;
  category?: string;
  className?: string;
  children?: ReactNode;
  as?: ElementType;
}

export const CamouflageText: React.FC<CamouflageTextProps> = ({
  original,
  camouflaged,
  category,
  className = '',
  children,
  as: Component = 'span',
  ...rest
}) => {
  const { isSecurityMode, getCamouflagedText, t } = useSecurityCamouflage();

  let textToRender: string | ReactNode = '';

  if (isSecurityMode) {
    if (camouflaged !== undefined) {
      textToRender = camouflaged;
    } else if (original !== undefined) {
      textToRender = getCamouflagedText(original);
    } else if (typeof children === 'string') {
      textToRender = getCamouflagedText(children);
    } else if (category && TRANSLATION_KEY_MAP[category]) {
      textToRender = t(category);
    } else {
      textToRender = children;
    }
  } else {
    if (original !== undefined) {
      textToRender = original;
    } else if (children !== undefined) {
      textToRender = children;
    } else if (category && TRANSLATION_KEY_MAP[category]) {
      textToRender = t(category);
    } else if (camouflaged !== undefined) {
      textToRender = camouflaged;
    }
  }

  // Defensive text overflow classes: truncate max-w-full (avoid display class conflict if caller specifies hidden/block/flex/grid)
  const hasDisplayClass = /(?:^|\s)(?:hidden|block|flex|inline-flex|grid|inline-block|inline)(?:\s|$)/.test(
    className
  );
  const resolvedClass = `${hasDisplayClass ? '' : 'inline-block '}max-w-full truncate ${className}`.trim();

  // If textToRender is string, set title attribute for tooltip accessibility
  const titleAttr = typeof textToRender === 'string' ? textToRender : undefined;

  return (
    <Component className={resolvedClass} title={rest.title || titleAttr} {...rest}>
      {textToRender}
    </Component>
  );
};

export default SecurityCamouflageContext;
