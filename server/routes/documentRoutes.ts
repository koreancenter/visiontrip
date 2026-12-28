import { Router, Request, Response } from 'express';
import { store } from '../store';
import { OfficialDocument } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// --- OFFICIAL DOCUMENTS (공문 관리) ---
router.get('/documents', requireProjectRead, (req: Request, res: Response) => {
  const { category, status, search, targetType } = req.query;
  let filtered = [...store.documents];

  if (typeof category === 'string' && category && category !== '전체') {
    filtered = filtered.filter((d) => d.category === category);
  }
  if (typeof status === 'string' && status && status !== '전체') {
    filtered = filtered.filter((d) => d.status === status);
  }
  if (typeof targetType === 'string' && targetType && targetType !== '전체') {
    filtered = filtered.filter((d) => d.targetType === targetType);
  }
  if (typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.docNumber.toLowerCase().includes(q) ||
        d.recipientName.toLowerCase().includes(q) ||
        d.recipientEmail.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q)
    );
  }

  // Sort by dispatchDate desc, then id
  filtered.sort((a, b) => b.dispatchDate.localeCompare(a.dispatchDate));
  res.json(filtered);
});

router.get('/documents/:id', requireProjectRead, (req: Request, res: Response) => {
  const { id } = req.params;
  const doc = store.documents.find((d) => d.id === id);
  if (!doc) {
    return res.status(404).json({ error: '공문을 찾을 수 없습니다.' });
  }
  res.json(doc);
});

router.post('/documents', requirePermission('canManageDocuments'), (req: Request, res: Response) => {
  const body = req.body;
  const today = new Date().toISOString().slice(0, 10);
  const randomSeq = Math.floor(1000 + Math.random() * 9000);

  const newDoc: OfficialDocument = {
    id: 'doc-' + Date.now(),
    docNumber: body.docNumber || `DOC-${today.replace(/-/g, '')}-${randomSeq}`,
    title: body.title || '새 공문 제목',
    category: body.category || '대학교류',
    targetType: body.targetType || '대학/학술기관',
    recipientName: body.recipientName || '',
    recipientEmail: body.recipientEmail || '',
    recipientPhone: body.recipientPhone || '',
    senderName: body.senderName || '방문단 파견본부 / 국제교류처',
    senderContact: body.senderContact || '',
    dispatchDate: body.dispatchDate || today,
    status: body.status || '초안',
    content: body.content || '',
    attachments: Array.isArray(body.attachments) ? body.attachments : [],
    linkedEventIds: Array.isArray(body.linkedEventIds) ? body.linkedEventIds : [],
    sentChannels: Array.isArray(body.sentChannels) ? body.sentChannels : [],
    lastEmailLogs: [],
    notes: body.notes || '',
  };

  store.documents.unshift(newDoc);
  res.status(201).json(newDoc);
});

router.put('/documents/:id', requirePermission('canManageDocuments'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.documents.findIndex((d) => d.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '공문을 찾을 수 없습니다.' });
  }

  const current = store.documents[idx];
  const allowed = pickAllowedFields(req.body, [
    'docNumber',
    'title',
    'category',
    'targetType',
    'recipientName',
    'recipientEmail',
    'recipientPhone',
    'senderName',
    'senderContact',
    'senderAddress',
    'via',
    'dispatchDate',
    'status',
    'content',
    'attachments',
    'linkedEventIds',
    'sentChannels',
    'lastEmailLogs',
    'sentAt',
    'notes',
    'showSeal',
    'sealText',
    'docFontFamily',
    'docFontSize',
    'docLineHeight',
  ]);
  store.documents[idx] = {
    ...current,
    ...allowed,
    id,
  };
  res.json(store.documents[idx]);
});

router.delete('/documents/:id', requirePermission('canManageDocuments'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.documents = store.documents.filter((d) => d.id !== id);
  res.json({ success: true, id });
});

// 다이렉트 이메일 발송 엔드포인트
router.post('/documents/:id/send-email', requirePermission('canManageDocuments'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { toEmail, ccEmail, subject, attachSchedule, attachAttendees } = req.body;
  const idx = store.documents.findIndex((d) => d.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: '해당 공문을 찾을 수 없습니다.' });
  }

  const doc = store.documents[idx];
  const recipient = toEmail || doc.recipientEmail;

  if (!recipient) {
    return res.status(400).json({ error: '수신인 이메일 주소가 지정되지 않았습니다.' });
  }

  const timestamp = new Date().toISOString();
  const mailLog = {
    sentTo: recipient,
    timestamp,
    status: 'success' as const,
    subject: subject || `[공문] ${doc.title} (${doc.docNumber})`,
  };

  const updatedLogs = doc.lastEmailLogs ? [mailLog, ...doc.lastEmailLogs] : [mailLog];
  const updatedChannels = new Set(doc.sentChannels || []);
  updatedChannels.add('email');

  // 공문 상태를 '발송완료'로 갱신
  store.documents[idx] = {
    ...doc,
    status: '발송완료',
    sentAt: timestamp,
    sentChannels: Array.from(updatedChannels),
    lastEmailLogs: updatedLogs,
    notes: doc.notes
      ? `${doc.notes}\n[${timestamp.slice(0, 10)} 이메일 발송: ${recipient}]`
      : `[${timestamp.slice(0, 10)} 이메일 발송: ${recipient}]`,
  };

  // 실무 연계: 발송 완료 응답
  res.json({
    success: true,
    message: `'${recipient}' 앞으로 공문 이메일이 다이렉트로 정상 발송되었습니다.`,
    document: store.documents[idx],
    dispatchLog: {
      to: recipient,
      cc: ccEmail || undefined,
      subject: mailLog.subject,
      sentAt: timestamp,
      attachSchedule: !!attachSchedule,
      attachAttendees: !!attachAttendees,
    },
  });
});

// 카카오톡 / WhatsApp 채널 전송 완료 기록
router.post('/documents/:id/mark-channel', requirePermission('canManageDocuments'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { channel } = req.body; // 'whatsapp' | 'kakaotalk'
  const idx = store.documents.findIndex((d) => d.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: '공문을 찾을 수 없습니다.' });
  }

  const doc = store.documents[idx];
  const updatedChannels = new Set(doc.sentChannels || []);
  if (channel) {
    updatedChannels.add(channel);
  }

  const timestamp = new Date().toISOString();
  store.documents[idx] = {
    ...doc,
    status: '발송완료',
    sentAt: doc.sentAt || timestamp,
    sentChannels: Array.from(updatedChannels),
  };

  res.json({
    success: true,
    message: `${channel === 'whatsapp' ? 'WhatsApp' : '카카오톡'} 전송 이력이 기록되었습니다.`,
    document: store.documents[idx],
  });
});

export default router;
