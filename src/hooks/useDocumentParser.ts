import { useState, useEffect, useMemo, useRef } from 'react';
import { ScheduleEvent } from '../types';
import { formatDateStr } from '../utils/format';

export interface ParsedEventData {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  assignedStaff: string;
  attendees: string[];
  category: string;
  status: '준비중' | '진행예정' | '진행중' | '완료';
  memo: string;
  contact: string;
}

/**
 * Parses freeform natural language & markdown document text into structured event metadata.
 */
export function parseDocumentToEvent(
  rawTitle: string,
  rawContent: string,
  fallbackDate?: string
): ParsedEventData {
  const lines = rawContent.split('\n');
  let extractedTitle = rawTitle.trim();
  let extractedDate = fallbackDate || formatDateStr(new Date());
  let extractedStartTime = '10:00';
  let extractedEndTime = '11:00';
  let extractedLocation = '';
  let extractedStaff = '';
  const extractedAttendees: string[] = [];
  let extractedCategory = '현지사역(VBS/전도)';
  let extractedStatus: '준비중' | '진행예정' | '진행중' | '완료' = '진행예정';
  let extractedContact = '';
  const memoLines: string[] = [];

  // 1. If Title is empty, check first heading (# Title) in content
  if (!extractedTitle) {
    for (const line of lines) {
      const headingMatch = line.match(/^#\s+(.+)$/);
      if (headingMatch) {
        extractedTitle = headingMatch[1].trim();
        break;
      }
    }
  }
  if (!extractedTitle) {
    // Fallback to first non-empty line
    const firstLine = lines.find((l) => l.trim().length > 0 && !l.startsWith('@') && !l.startsWith('일시:') && !l.startsWith('시간:'));
    if (firstLine) {
      extractedTitle = firstLine.replace(/^#+\s*/, '').trim();
    }
  }

  // 2. Parse content line by line and with regex patterns
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip the line if it was used as the # Heading title
    if (trimmed === `# ${extractedTitle}`) {
      continue;
    }

    // A. Date Pattern: 2026-09-08 or 2026.09.08 or 2026/09/08 or 9월 8일
    const dateMatch = trimmed.match(
      /(?:날짜|일자|일시|date)?[:\s]*(\b20\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\d|3[01])\b)/i
    );
    if (dateMatch) {
      const normalizedDate = dateMatch[1].replace(/[./]/g, '-');
      const parts = normalizedDate.split('-');
      if (parts.length === 3) {
        extractedDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
      }
    } else {
      // Korean date: 2026년 9월 8일 or 9월 8일
      const korDateMatch = trimmed.match(/(?:(\d{4})년\s*)?(\d{1,2})월\s*(\d{1,2})일/);
      if (korDateMatch) {
        const year = korDateMatch[1] || (fallbackDate ? fallbackDate.split('-')[0] : '2026');
        const month = String(korDateMatch[2]).padStart(2, '0');
        const day = String(korDateMatch[3]).padStart(2, '0');
        extractedDate = `${year}-${month}-${day}`;
      }
    }

    // B. Time Range: 14:00 - 16:30 or 14:00 ~ 16:30 or 2:00 PM - 4:30 PM or 오후 2시 ~ 오후 4시
    const timeRangeMatch = trimmed.match(
      /(?:시간|일시|time)?[:\s]*(\d{1,2}:\d{2})\s*(?:~|-|to)\s*(\d{1,2}:\d{2})/i
    );
    if (timeRangeMatch) {
      extractedStartTime = timeRangeMatch[1].padStart(5, '0');
      extractedEndTime = timeRangeMatch[2].padStart(5, '0');
    } else {
      // Korean 12-hour: 오후 2시 ~ 4시 or 오후 2:30 ~ 4:00
      const korTimeMatch = trimmed.match(
        /(오전|오후)\s*(\d{1,2})(?::(\d{2})|시)?\s*(?:~|-)\s*(?:(오전|오후)\s*)?(\d{1,2})(?::(\d{2})|시)?/
      );
      if (korTimeMatch) {
        const isPm1 = korTimeMatch[1] === '오후';
        let h1 = parseInt(korTimeMatch[2], 10);
        if (isPm1 && h1 < 12) h1 += 12;
        if (!isPm1 && h1 === 12) h1 = 0;
        const m1 = korTimeMatch[3] || '00';

        const isPm2 = korTimeMatch[4] ? korTimeMatch[4] === '오후' : isPm1;
        let h2 = parseInt(korTimeMatch[5], 10);
        if (isPm2 && h2 < 12) h2 += 12;
        if (!isPm2 && h2 === 12) h2 = 0;
        const m2 = korTimeMatch[6] || '00';

        extractedStartTime = `${String(h1).padStart(2, '0')}:${m1}`;
        extractedEndTime = `${String(h2).padStart(2, '0')}:${m2}`;
      } else {
        // Single time: 14:00
        const singleTimeMatch = trimmed.match(/(?:시작|시간)?[:\s]*(\b(?:[01]?\d|2[0-3]):[0-5]\d\b)/);
        if (singleTimeMatch && !trimmed.includes('~') && !trimmed.includes('-')) {
          extractedStartTime = singleTimeMatch[1].padStart(5, '0');
          // auto +1 hour
          const [sh, sm] = extractedStartTime.split(':').map(Number);
          extractedEndTime = `${String((sh + 1) % 24).padStart(2, '0')}:${String(sm).padStart(2, '0')}`;
        }
      }
    }

    // C. Location: @Location or 장소: Location or 장소 - Location
    const locAtMatch = trimmed.match(/@([^\s,;]+(?:\s+[^\s,;]+)*)/);
    const locPrefixMatch = trimmed.match(/(?:장소|위치|location|venue)[:\s-]+\s*([^\n]+)/i);
    if (locPrefixMatch) {
      extractedLocation = locPrefixMatch[1].trim();
    } else if (locAtMatch) {
      extractedLocation = locAtMatch[1].trim();
    }

    // D. Staff / Attendees: 담당: 홍길동 or 스태프: 이몽룡 or 참석자: A, B, C
    const staffMatch = trimmed.match(/(?:담당자?|스태프|책임자|assigned)[:\s-]+\s*([^\n,;]+)/i);
    if (staffMatch) {
      extractedStaff = staffMatch[1].trim();
    }

    const attendeesMatch = trimmed.match(/(?:참석자|참가자|참여|attendees?)[:\s-]+\s*([^\n]+)/i);
    if (attendeesMatch) {
      const names = attendeesMatch[1]
        .split(/[,/·+&]/)
        .map((n) => n.trim())
        .filter((n) => n.length > 0);
      extractedAttendees.push(...names);
    }

    // E. Category: #Category or 카테고리: 세션/발표
    const catMatch = trimmed.match(/(?:카테고리|분류|구분|category)[:\s-]+\s*([^\n]+)/i);
    const hashCatMatch = trimmed.match(/#(행정\/준비|공식행사|세션\/발표|식사\/네트워킹|운영\/철수)/);
    if (catMatch) {
      const val = catMatch[1].trim();
      extractedCategory = val;
    } else if (hashCatMatch) {
      extractedCategory = hashCatMatch[1];
    }

    // F. Status: 상태: 완료 or 상태: 진행중 or [x]
    const statusMatch = trimmed.match(/(?:상태|status)[:\s-]+\s*(준비중|진행예정|진행중|완료)/i);
    if (statusMatch) {
      extractedStatus = statusMatch[1] as any;
    }

    // G. Contact: 연락처: 010-1234-5678 or 전화: 010-...
    const phoneMatch = trimmed.match(/(?:연락처|전화|tel|contact)[:\s-]*([0-9-]{9,15})/i);
    if (phoneMatch) {
      extractedContact = phoneMatch[1].trim();
    }

    // Accumulate the rest into memo / notes
    memoLines.push(line);
  }

  // Clean memo: keep the actual prose and markdown notes
  const cleanedMemo = memoLines.join('\n').trim();

  return {
    title: extractedTitle || '제목 없는 행사 일정',
    date: extractedDate,
    startTime: extractedStartTime,
    endTime: extractedEndTime,
    location: extractedLocation,
    assignedStaff: extractedStaff,
    attendees: Array.from(new Set(extractedAttendees)),
    category: extractedCategory,
    status: extractedStatus,
    memo: cleanedMemo,
    contact: extractedContact,
  };
}

/**
 * Convert structured event into document markdown prose
 */
export function eventToDocumentText(event: ScheduleEvent): { title: string; content: string } {
  const title = event.title || '';

  // If the document content was previously entered directly, display it exactly as entered
  if (typeof event.documentContent === 'string' && event.documentContent.length > 0) {
    return {
      title,
      content: event.documentContent,
    };
  }

  const lines: string[] = [];

  // Metadata block
  lines.push(`일시: ${event.date} ${event.startTime} ~ ${event.endTime}`);
  if (event.location) {
    lines.push(`장소: @${event.location}`);
  }
  if (event.category) {
    lines.push(`카테고리: #${event.category}`);
  }
  if (event.assignedStaff) {
    lines.push(`담당: ${event.assignedStaff}`);
  }
  if (event.contact) {
    lines.push(`연락처: ${event.contact}`);
  }
  if (event.status) {
    lines.push(`상태: ${event.status}`);
  }

  lines.push(''); // Spacer

  // Notes / Memo
  if (event.memo) {
    lines.push(event.memo);
  } else {
    lines.push('### 실행 계획 & 아젠다');
    lines.push('- [ ] 사전 점검 및 리허설');
    lines.push('- [ ] 참석자 등록 부스 운영');
  }

  return {
    title,
    content: lines.join('\n'),
  };
}

export interface UseDocumentParserOptions {
  initialTitle?: string;
  initialContent?: string;
  fallbackDate?: string;
  debounceMs?: number;
  onParsedChange?: (parsed: ParsedEventData, rawContent: string) => void;
}

/**
 * Reactive hook that parses document text into structured event metadata with debouncing.
 */
export function useDocumentParser({
  initialTitle = '',
  initialContent = '',
  fallbackDate,
  debounceMs = 350,
  onParsedChange,
}: UseDocumentParserOptions) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isDirty, setIsDirty] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const lastSavedRef = useRef<string>('');

  // Synchronize when initial properties change (e.g. user selects a different event)
  useEffect(() => {
    setTitle(initialTitle);
    setContent(initialContent);
    setIsDirty(false);
    lastSavedRef.current = `${initialTitle}:::${initialContent}`;
  }, [initialTitle, initialContent]);

  // Realtime parse
  const parsedData = useMemo(() => {
    return parseDocumentToEvent(title, content, fallbackDate);
  }, [title, content, fallbackDate]);

  return {
    title,
    setTitle,
    content,
    setContent,
    parsedData,
    isDirty: false,
    isAutoSaving: false,
  };
}
