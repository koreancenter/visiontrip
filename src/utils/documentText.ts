import DOMPurify from 'dompurify';
import { Accommodation, Attendee, ScheduleEvent } from '../types';

/**
 * Converts rich hybrid Markdown/HTML official document content to clean plain text
 * for KakaoTalk sharing, mailto bodies, and search matching.
 */
export function stripHtmlForPlainText(input?: string): string {
  if (!input) return '';
  return input
    // Turn table cell boundaries into tab/space separators
    .replace(/<\/t[hd]>\s*<t[hd][^>]*>/gi, ' | ')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    // Strip remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // Decode common HTML entities
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    // Lightly strip common markdown markers for cleaner plain-text sharing
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function escapeHtml(value: string | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds a clean, editable HTML table of team members for one-click insertion into official documents.
 */
export function buildAttendeesTableHtml(attendees: Attendee[]): string {
  const rows =
    attendees.length > 0
      ? attendees
          .map(
            (a, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.organization || '-')}</td>
        <td>${escapeHtml(a.role || a.position || '-')}</td>
        <td>${escapeHtml(a.phone || '-')}</td>
      </tr>`
          )
          .join('')
      : `
      <tr>
        <td>1</td>
        <td>홍길동</td>
        <td>소속 교회/기관</td>
        <td>팀원</td>
        <td>010-0000-0000</td>
      </tr>`;

  return `<h3>파견 인원 명단 (총 ${attendees.length || 1}명)</h3><table><thead><tr><th>연번</th><th>성명</th><th>소속</th><th>직분·역할</th><th>연락처</th></tr></thead><tbody>${rows}</tbody></table><p></p>`;
}

/**
 * Builds an editable HTML summary table of accommodations.
 */
export function buildAccommodationsTableHtml(accommodations: Accommodation[]): string {
  const rows =
    accommodations.length > 0
      ? accommodations
          .map(
            (acc) => `
      <tr>
        <td>${escapeHtml(acc.name)}</td>
        <td>${escapeHtml(acc.roomNumber || '-')}</td>
        <td>${escapeHtml(acc.roomType || '-')}</td>
        <td>${acc.capacity || 0}명</td>
        <td>${escapeHtml(acc.address || '-')}</td>
      </tr>`
          )
          .join('')
      : `
      <tr>
        <td>숙소명 입력</td>
        <td>호수</td>
        <td>객실 유형</td>
        <td>4명</td>
        <td>주소 입력</td>
      </tr>`;

  return `<h3>체류 숙소 배정 현황</h3><table><thead><tr><th>숙소명</th><th>호실</th><th>유형</th><th>정원</th><th>주소</th></tr></thead><tbody>${rows}</tbody></table><p></p>`;
}

/**
 * Builds an editable HTML summary table of schedule events.
 */
export function buildScheduleTableHtml(events: ScheduleEvent[]): string {
  const sorted = [...events].sort((a, b) =>
    `${a.date || ''} ${a.startTime || ''}`.localeCompare(`${b.date || ''} ${b.startTime || ''}`)
  );
  const rows =
    sorted.length > 0
      ? sorted
          .slice(0, 20)
          .map(
            (ev) => `
      <tr>
        <td>${escapeHtml(ev.date || '-')}</td>
        <td>${escapeHtml(ev.startTime || '-')}${ev.endTime ? ` ~ ${escapeHtml(ev.endTime)}` : ''}</td>
        <td>${escapeHtml(ev.title)}</td>
        <td>${escapeHtml(ev.location || '-')}</td>
      </tr>`
          )
          .join('')
      : `
      <tr>
        <td>YYYY-MM-DD</td>
        <td>09:00 ~ 12:00</td>
        <td>주요 사역 일정</td>
        <td>장소명</td>
      </tr>`;

  return `<h3>주요 일정 요약</h3><table><thead><tr><th>일자</th><th>시간</th><th>일정 내용</th><th>장소</th></tr></thead><tbody>${rows}</tbody></table><p></p>`;
}

/**
 * Standard official document outline table (일시 / 장소 / 대상 / 내용 / 비고).
 */
export function buildOfficialOutlineTableHtml(): string {
  return `<table><thead><tr><th>구분</th><th>세부 내용</th></tr></thead><tbody><tr><td>일시</td><td>2026년 0월 0일(요일) 00:00 ~ 00:00</td></tr><tr><td>장소</td><td>현지 사역지 명칭 및 주소</td></tr><tr><td>대상</td><td>파견 인원 및 현지 협력 대상</td></tr><tr><td>주요 내용</td><td>세부 프로그램 및 협조 요청 사항</td></tr><tr><td>비고</td><td>준비물 및 담당자 연락처</td></tr></tbody></table><p></p>`;
}

/**
 * Standard Korean official approval box (결재란: 담당 / 팀장 / 위원장 / 담임목사).
 */
export function buildApprovalBoxHtml(): string {
  return `<table><thead><tr><th>구분</th><th>담당</th><th>팀장</th><th>위원장</th><th>최종결재</th></tr></thead><tbody><tr><td>서명</td><td><br></td><td><br></td><td><br></td><td><br></td></tr><tr><td>일자</td><td>. .</td><td>. .</td><td>. .</td><td>. .</td></tr></tbody></table><p></p>`;
}

/**
 * Standard formal sign-off / pledge signature block.
 */
export function buildSignatureBlockHtml(senderName?: string, dispatchDate?: string): string {
  const dateLabel = dispatchDate
    ? dispatchDate.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1년 $2월 $3일')
    : '2026년   월   일';
  return `<table><thead><tr><th>작성 일자</th><th>소속 / 직분</th><th>성명</th><th>서명 (인)</th></tr></thead><tbody><tr><td>${escapeHtml(dateLabel)}</td><td>${escapeHtml(senderName || '소속 입력')}</td><td></td><td>(서명)</td></tr></tbody></table><p></p>`;
}

/**
 * Builds a standalone printable HTML document for downloading/archiving.
 */
export function buildExportableHtmlDocument(options: {
  title: string;
  docNumber: string;
  dispatchDate: string;
  senderName: string;
  senderContact: string;
  senderAddress?: string;
  recipientName: string;
  recipientEmail?: string;
  via?: string;
  bodyHtml: string;
  attachments?: string[];
  showSeal?: boolean;
  sealText?: string;
  fontFamily?: 'sans' | 'serif';
}): string {
  const fontCss =
    options.fontFamily === 'serif'
      ? `"Noto Serif KR", Georgia, serif`
      : `"Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif`;

  const attachmentsHtml =
    options.attachments && options.attachments.length > 0
      ? `<div class="attachments"><strong>[붙임 서류]</strong><ul>${options.attachments
          .map((a) => `<li>${escapeHtml(a)}</li>`)
          .join('')}</ul></div>`
      : '';

  const sealHtml =
    options.showSeal !== false
      ? `<div class="seal"><div>대한민국</div><div class="mid">${escapeHtml(
          options.sealText || '공 식'
        )}</div><div>직 인</div></div>`
      : '';

  const safeBodyHtml = DOMPurify.sanitize(options.bodyHtml || '', {
    USE_PROFILES: { html: true },
    ALLOW_DATA_ATTR: true,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(options.title)} (${escapeHtml(options.docNumber)})</title>
<style>
  @page { size: A4 portrait; margin: 18mm 20mm; }
  body { font-family: ${fontCss}; color: #0f172a; line-height: 1.65; margin: 0; padding: 24px; background: #f1f5f9; }
  .sheet { max-width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; padding: 20mm; box-sizing: border-box; border-top: 4px solid #1b4332; }
  .header { text-align: center; border-bottom: 2px solid #1b4332; padding-bottom: 14px; margin-bottom: 18px; }
  .header h1 { margin: 6px 0; font-size: 24px; font-family: "Noto Serif KR", Georgia, serif; }
  .header p { margin: 2px 0; font-size: 12px; color: #475569; }
  .meta { border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; background: #f8fafc; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; }
  .meta div { margin: 4px 0; }
  .meta span.lbl { display: inline-block; width: 76px; font-weight: 700; color: #334155; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
  th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; font-weight: 700; }
  [data-indent="1"] { padding-left: 10mm; }
  [data-indent="2"] { padding-left: 20mm; }
  [data-indent="3"] { padding-left: 30mm; }
  [data-indent="4"] { padding-left: 40mm; }
  [data-indent="5"] { padding-left: 50mm; }
  [data-indent="6"] { padding-left: 60mm; }
  [data-first-line="true"] { text-indent: 10mm; }
  [data-hanging="true"] { padding-left: 10mm; text-indent: -10mm; }
  mark { background: #fef08a; padding: 0 2px; }
  .attachments { margin-top: 24px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 13px; }
  .footer { margin-top: 36px; padding-top: 16px; border-top: 2px solid #cbd5e1; display: flex; justify-content: space-between; align-items: center; }
  .seal { width: 78px; height: 78px; border: 2px solid rgba(185,28,28,0.75); border-radius: 50%; color: #b91c1c; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Georgia, serif; font-size: 11px; font-weight: 700; transform: rotate(-6deg); }
  .seal .mid { border-top: 1px solid rgba(185,28,28,0.75); border-bottom: 1px solid rgba(185,28,28,0.75); width: 100%; text-align: center; margin: 2px 0; padding: 2px 0; }
  @media print { body { padding: 0; background: #fff; } .sheet { padding: 0; border-top: none; min-height: auto; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <h1>${escapeHtml(options.senderName)}</h1>
      <p>${escapeHtml(options.senderAddress || '우편: 04000 대한민국 서울특별시')} / ${escapeHtml(options.senderContact)}</p>
    </div>
    <div class="meta">
      <div><span class="lbl">문서번호</span> ${escapeHtml(options.docNumber)} &nbsp;&nbsp;|&nbsp;&nbsp; <span class="lbl">시행일자</span> ${escapeHtml(options.dispatchDate)}</div>
      <div><span class="lbl">수 신 처</span> <strong>${escapeHtml(options.recipientName)}</strong>${options.recipientEmail ? ` (${escapeHtml(options.recipientEmail)})` : ''}</div>
      ${options.via ? `<div><span class="lbl">경 유</span> ${escapeHtml(options.via)}</div>` : ''}
      <div style="border-top:1px solid #e2e8f0; padding-top:6px; margin-top:6px;"><span class="lbl">제 목</span> <strong>${escapeHtml(options.title)}</strong></div>
    </div>
    <div class="body">${safeBodyHtml}</div>
    ${attachmentsHtml}
    <div class="footer">
      <div><div style="font-size:12px;color:#64748b;">위와 같이 정식 공문을 발송합니다.</div><div style="font-size:18px;font-weight:800;margin-top:4px;">${escapeHtml(options.senderName)}</div></div>
      ${sealHtml}
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates a sanitized standalone HTML document and triggers a browser file download.
 */
export function downloadExportableHtmlDocument(
  options: Parameters<typeof buildExportableHtmlDocument>[0]
): void {
  const html = buildExportableHtmlDocument(options);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = window.document.createElement('a');
  a.href = url;
  a.download = `${options.docNumber || 'document'}_${(options.title || '공문').slice(0, 24)}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
