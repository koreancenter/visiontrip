import { useState, useEffect, useRef, useCallback, KeyboardEvent, RefObject } from 'react';
import { Attendee, Accommodation, Vehicle, Venue, Vendor, Task } from '../types';
import { MentionCategory, MentionItem, MENTION_CATEGORIES } from '../components/SlashMentionDropdown';
import { getCaretCoordinates } from '../utils/caretCoordinates';
import { api } from '../services/api';

interface UseSlashMentionProps {
  textareaRef: RefObject<HTMLTextAreaElement>;
  content: string;
  setContent: (val: string) => void;
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  vehicles?: Vehicle[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
}

export function useSlashMention({
  textareaRef,
  content,
  setContent,
  attendees: initialAttendees,
  accommodations: initialAccommodations,
  vehicles: initialVehicles,
  venues: initialVenues,
  vendors: initialVendors,
  tasks: initialTasks,
}: UseSlashMentionProps) {
  // Local cached data if props were not provided
  const [attendees, setAttendees] = useState<Attendee[]>(initialAttendees || []);
  const [accommodations, setAccommodations] = useState<Accommodation[]>(initialAccommodations || []);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles || []);
  const [venues, setVenues] = useState<Venue[]>(initialVenues || []);
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors || []);
  const [tasks, setTasks] = useState<Task[]>(initialTasks || []);

  // Update if props change
  useEffect(() => {
    if (initialAttendees) setAttendees(Array.isArray(initialAttendees) ? initialAttendees : []);
  }, [initialAttendees]);
  useEffect(() => {
    if (initialAccommodations) setAccommodations(Array.isArray(initialAccommodations) ? initialAccommodations : []);
  }, [initialAccommodations]);
  useEffect(() => {
    if (initialVehicles) setVehicles(Array.isArray(initialVehicles) ? initialVehicles : []);
  }, [initialVehicles]);
  useEffect(() => {
    if (initialVenues) setVenues(Array.isArray(initialVenues) ? initialVenues : []);
  }, [initialVenues]);
  useEffect(() => {
    if (initialVendors) setVendors(Array.isArray(initialVendors) ? initialVendors : []);
  }, [initialVendors]);
  useEffect(() => {
    if (initialTasks) setTasks(Array.isArray(initialTasks) ? initialTasks : []);
  }, [initialTasks]);

  // Fallback API fetch if lists are completely empty
  useEffect(() => {
    let isMounted = true;
    const loadFallbacks = async () => {
      try {
        if (!initialAttendees?.length && attendees.length === 0) {
          const a = await api.getAttendees();
          if (isMounted) setAttendees(a);
        }
        if (!initialAccommodations?.length && accommodations.length === 0) {
          const acc = await api.getAccommodations();
          if (isMounted) setAccommodations(acc);
        }
        if (!initialVehicles?.length && vehicles.length === 0) {
          const vehs = await api.getVehicles();
          if (isMounted) setVehicles(vehs);
        }
        if (!initialVenues?.length && venues.length === 0) {
          const v = await api.getVenues();
          if (isMounted) setVenues(v);
        }
        if (!initialVendors?.length && vendors.length === 0) {
          const vnd = await api.getVendors();
          if (isMounted) setVendors(vnd);
        }
        if (!initialTasks?.length && tasks.length === 0) {
          const t = await api.getTasks();
          if (isMounted) setTasks(t);
        }
      } catch (err) {
        console.warn('Slash mention failed to load some background entities:', err);
      }
    };
    loadFallbacks();
    return () => {
      isMounted = false;
    };
  }, []);

  // Dropdown UI state
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; isBelow?: boolean }>({
    top: 0,
    left: 0,
  });
  const [currentCategory, setCurrentCategory] = useState<MentionCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Position & line info for replacement
  const commandContextRef = useRef<{
    lineStart: number;
    slashIndex: number;
    query: string;
    category: MentionCategory;
  } | null>(null);

  /**
   * Helper: extract words from text fields (split by whitespace & punctuation)
   */
  const extractWords = (texts: (string | undefined | null)[]): string[] => {
    const combined = texts.filter(Boolean).join(' ');
    return combined
      .split(/[\s,.:;/()[\]{}#@!?"'·\-_~+]+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0);
  };

  /**
   * Helper: Word-based search matcher (단어 단위 검색)
   * A match requires every query word to match the start of, or exactly equal,
   * a distinct word in the target item.
   */
  const matchByWords = (queryWords: string[], targetWords: string[]): boolean => {
    if (queryWords.length === 0) return true;
    return queryWords.every((qWord) => {
      const qLower = qWord.toLowerCase();
      return targetWords.some((tWord) => {
        const tLower = tWord.toLowerCase();
        return tLower === qLower || tLower.startsWith(qLower);
      });
    });
  };

  // Convert raw entities into unified MentionItems
  const allItems: MentionItem[] = [
    ...attendees.map((a) => ({
      id: a.id,
      category: 'attendee' as const,
      title: a.name,
      subtitle: [a.organization, a.position].filter(Boolean).join(' · '),
      badge: a.role,
      extra: a.phone || a.email,
      raw: a,
    })),
    ...accommodations.map((acc) => ({
      id: acc.id,
      category: 'accommodation' as const,
      title: `${acc.name} (${acc.roomType} ${acc.roomNumber ? `${acc.roomNumber}호` : ''})`,
      subtitle: `정원 ${acc.capacity}명 · 상태: ${acc.status}`,
      badge: acc.status,
      extra: acc.address,
      raw: acc,
    })),
    ...vehicles.map((veh) => ({
      id: veh.id,
      category: 'vehicle' as const,
      title: veh.name,
      subtitle: `${veh.model} · ${veh.licensePlate || '번호 미등록'} (정원 ${veh.capacity}명)`,
      badge: veh.status,
      extra: veh.driverName ? `기사: ${veh.driverName} (${veh.driverContact})` : veh.rentalCompany,
      raw: veh,
    })),
    ...venues.map((v) => ({
      id: v.id,
      category: 'venue' as const,
      title: v.name,
      subtitle: `${v.facilityType} · 수용 ${v.capacity}명`,
      badge: v.status,
      extra: v.managerName ? `담당: ${v.managerName} (${v.managerContact})` : v.address,
      raw: v,
    })),
    ...vendors.map((vnd) => ({
      id: vnd.id,
      category: 'vendor' as const,
      title: vnd.name,
      subtitle: `${vnd.category} · 담당: ${vnd.contactPerson}`,
      badge: vnd.contractStatus,
      extra: vnd.phone || vnd.email,
      raw: vnd,
    })),
    ...tasks.map((t) => ({
      id: t.id,
      category: 'task' as const,
      title: t.title,
      subtitle: `마감: ${t.dueDate} · ${t.priority} 우선순위`,
      badge: t.status,
      extra: t.assignee ? `담당: ${t.assignee}` : undefined,
      raw: t,
    })),
  ];

  // Filter items based on category and word-based search term
  const filteredItems = (() => {
    let pool = allItems;
    if (currentCategory !== 'all') {
      pool = pool.filter((item) => item.category === currentCategory);
    }

    const trimmed = searchTerm.trim();
    if (!trimmed) {
      return pool;
    }

    const queryWords = trimmed.split(/\s+/).filter(Boolean);

    return pool.filter((item) => {
      // Build searchable word tokens for this item
      let words: string[] = [];
      if (item.category === 'attendee') {
        const a = item.raw as Attendee;
        words = extractWords([a.name, a.organization, a.position, a.role, a.phone, a.email]);
      } else if (item.category === 'accommodation') {
        const acc = item.raw as Accommodation;
        words = extractWords([acc.name, acc.roomType, acc.roomNumber, acc.address, acc.status]);
      } else if (item.category === 'venue') {
        const v = item.raw as Venue;
        words = extractWords([v.name, v.facilityType, v.address, v.managerName, v.managerContact]);
      } else if (item.category === 'vendor') {
        const vnd = item.raw as Vendor;
        words = extractWords([vnd.name, vnd.category, vnd.contactPerson, vnd.phone, vnd.email]);
      } else if (item.category === 'task') {
        const t = item.raw as Task;
        words = extractWords([t.title, t.assignee, t.category, t.priority, t.status]);
      }
      return matchByWords(queryWords, words);
    });
  })();

  // Reset selected index when items or category change
  useEffect(() => {
    setSelectedIndex(0);
  }, [currentCategory, searchTerm]);

  /**
   * Checks cursor position and determines if the current line starts with '/'
   * STRICT RULE:
   * Only triggers when '/' is at the very beginning of the line (with optional leading indentation).
   * Slashing inside normal sentences (e.g. '행정/준비', 'A / B', '2026/09/08') remains purely literal!
   */
  const handleCheckTrigger = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursor = textarea.selectionStart;
    const text = textarea.value;

    // Line start for cursor
    const lineStart = text.lastIndexOf('\n', cursor - 1) + 1;
    const linePrefix = text.slice(lineStart, cursor);

    // Regex checking if line starts with optional whitespace followed by '/'
    // Any line having other characters before '/' will NOT match.
    const slashMatch = linePrefix.match(/^([\t ]*)\/([^\n]*)$/);

    if (!slashMatch) {
      setIsOpen(false);
      commandContextRef.current = null;
      return;
    }

    const indentation = slashMatch[1];
    const rawAfterSlash = slashMatch[2];
    const slashIndex = lineStart + indentation.length;

    // Determine category from command text
    // Supported aliases:
    // /참가자, /참석자 -> attendee
    // /숙소 -> accommodation
    // /장소 -> venue
    // /거래처 -> vendor
    // /할일, /할 일 -> task
    let cat: MentionCategory = 'all';
    let term = rawAfterSlash;

    const lower = rawAfterSlash.trim().toLowerCase();

    if (lower.startsWith('팀원') || lower.startsWith('참가자') || lower.startsWith('참석자') || lower.startsWith('단원')) {
      cat = 'attendee';
      term = rawAfterSlash.replace(/^(팀원|참가자|참석자|단원)\s*/, '');
    } else if (lower.startsWith('숙소') || lower.startsWith('게스트하우스') || lower.startsWith('호텔') || lower.startsWith('객실')) {
      cat = 'accommodation';
      term = rawAfterSlash.replace(/^(숙소|게스트하우스|호텔|객실)\s*/, '');
    } else if (lower.startsWith('차량') || lower.startsWith('버스') || lower.startsWith('밴')) {
      cat = 'vehicle';
      term = rawAfterSlash.replace(/^(차량|버스|밴)\s*/, '');
    } else if (lower.startsWith('선교지') || lower.startsWith('사역지') || lower.startsWith('장소') || lower.startsWith('교회')) {
      cat = 'venue';
      term = rawAfterSlash.replace(/^(선교지|사역지|장소|교회)\s*/, '');
    } else if (lower.startsWith('동역자') || lower.startsWith('선교사') || lower.startsWith('협력') || lower.startsWith('거래처')) {
      cat = 'vendor';
      term = rawAfterSlash.replace(/^(동역자|선교사|협력|거래처)\s*/, '');
    } else if (lower.startsWith('과제') || lower.startsWith('준비물') || lower.startsWith('할일') || lower.startsWith('할 일') || lower.startsWith('체크')) {
      cat = 'task';
      term = rawAfterSlash.replace(/^(과제|준비물|할일|할\s*일|체크)\s*/, '');
    }

    setCurrentCategory(cat);
    setSearchTerm(term);

    // Compute caret coordinates
    const coords = getCaretCoordinates(textarea, slashIndex);
    const textareaRect = textarea.getBoundingClientRect();
    const caretX = coords.left - textarea.scrollLeft;
    const caretY = coords.top - textarea.scrollTop;

    // Dropdown dimensions estimate
    const DROPDOWN_WIDTH = 420;
    const DROPDOWN_HEIGHT = 350;

    let posX = caretX;
    if (posX + DROPDOWN_WIDTH > textarea.clientWidth - 10) {
      posX = Math.max(10, textarea.clientWidth - DROPDOWN_WIDTH - 10);
    }

    let posY = caretY + coords.lineHeight + 6;
    let isBelow = false;

    // Organic expansion gives textarea an effective height of at least 480px when open
    const effectiveHeight = Math.max(textarea.clientHeight, 480);

    // If overflowing below effective container height or close to bottom
    if (posY + DROPDOWN_HEIGHT > effectiveHeight - 10) {
      if (caretY > DROPDOWN_HEIGHT + 10) {
        posY = caretY - DROPDOWN_HEIGHT - 6;
        isBelow = true;
      } else {
        posY = Math.max(caretY + coords.lineHeight + 6, 10);
      }
    }

    setPosition({ top: posY, left: posX, isBelow });
    setIsOpen(true);

    // Smoothly re-evaluate position once organic expansion layout settles
    setTimeout(() => {
      const activeTextarea = textareaRef.current;
      if (!activeTextarea) return;
      const c = getCaretCoordinates(activeTextarea, slashIndex);
      const cX = c.left - activeTextarea.scrollLeft;
      const cY = c.top - activeTextarea.scrollTop;
      let pX = cX;
      if (pX + DROPDOWN_WIDTH > activeTextarea.clientWidth - 10) {
        pX = Math.max(10, activeTextarea.clientWidth - DROPDOWN_WIDTH - 10);
      }
      let pY = cY + c.lineHeight + 6;
      let below = false;
      const curHeight = activeTextarea.clientHeight;
      if (pY + DROPDOWN_HEIGHT > curHeight - 10) {
        if (cY > DROPDOWN_HEIGHT + 10) {
          pY = cY - DROPDOWN_HEIGHT - 6;
          below = true;
        } else {
          pY = Math.max(10, Math.min(cY + c.lineHeight + 6, curHeight - DROPDOWN_HEIGHT - 10));
        }
      }
      setPosition({ top: pY, left: pX, isBelow: below });
    }, 60);

    commandContextRef.current = {
      lineStart,
      slashIndex,
      query: rawAfterSlash,
      category: cat,
    };
  }, [textareaRef]);

  /**
   * Inserts the structured markdown mention text in place of the slash command
   */
  const handleSelectItem = useCallback(
    (item: MentionItem) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const cursor = textarea.selectionStart;
      const text = textarea.value;

      // Find line start and indentation
      const lineStart = text.lastIndexOf('\n', cursor - 1) + 1;
      const currentLine = text.slice(lineStart, cursor);
      const indentMatch = currentLine.match(/^([\t ]*)/);
      const indentation = indentMatch ? indentMatch[1] : '';

      // Find next newline or end of line from cursor
      const nextNewline = text.indexOf('\n', cursor);
      const lineEnd = nextNewline === -1 ? text.length : nextNewline;

      // Generate structured replacement markdown
      let formattedText = '';
      switch (item.category) {
        case 'attendee': {
          const a = item.raw as Attendee;
          const orgPos = [a.organization, a.position].filter(Boolean).join(' ');
          const details = [orgPos, a.phone].filter(Boolean).join(', ');
          formattedText = `참석자: ${a.name}${details ? ` (${details})` : ''}`;
          break;
        }
        case 'accommodation': {
          const acc = item.raw as Accommodation;
          const roomInfo = [acc.roomType, acc.roomNumber ? `${acc.roomNumber}호` : ''].filter(Boolean).join(' ');
          formattedText = `숙소: ${acc.name} (${roomInfo}${acc.capacity ? `, 정원 ${acc.capacity}명` : ''})`;
          break;
        }
        case 'vehicle': {
          const veh = item.raw as Vehicle;
          const driver = [veh.driverName, veh.driverContact].filter(Boolean).join(' ');
          formattedText = `차량: @${veh.name} (${veh.model}, ${veh.licensePlate}${driver ? ` / 기사: ${driver}` : ''})`;
          break;
        }
        case 'venue': {
          const v = item.raw as Venue;
          const mgr = [v.managerName, v.managerContact].filter(Boolean).join(' ');
          formattedText = `장소: @${v.name} (${v.facilityType}, 정원 ${v.capacity}명${mgr ? ` / 담당: ${mgr}` : ''})`;
          break;
        }
        case 'vendor': {
          const vnd = item.raw as Vendor;
          const contact = [vnd.contactPerson, vnd.phone].filter(Boolean).join(' ');
          formattedText = `거래처: ${vnd.name} [${vnd.category}]${contact ? ` (담당: ${contact})` : ''}`;
          break;
        }
        case 'task': {
          const t = item.raw as Task;
          formattedText = `- [ ] ${t.title}${t.assignee ? ` (담당: ${t.assignee})` : ''}`;
          break;
        }
      }

      // Preserve indentation if any
      const replacement = indentation + formattedText;

      // Replace from lineStart to lineEnd
      const updated = text.substring(0, lineStart) + replacement + text.substring(lineEnd);
      setContent(updated);

      setIsOpen(false);
      commandContextRef.current = null;

      // Place cursor right after inserted line
      const newCursor = lineStart + replacement.length;
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(newCursor, newCursor);
        }
      }, 20);
    },
    [textareaRef, setContent]
  );

  /**
   * Keyboard handler for arrow navigation, enter/tab selection, escape
   */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (!isOpen) return;

      const isCategoryMode = currentCategory === 'all' && !searchTerm;
      const maxItems = isCategoryMode ? MENTION_CATEGORIES.length : filteredItems.length;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (maxItems > 0) {
          setSelectedIndex((prev) => (prev + 1) % maxItems);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (maxItems > 0) {
          setSelectedIndex((prev) => (prev - 1 + maxItems) % maxItems);
        }
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        if (isCategoryMode) {
          e.preventDefault();
          const targetCat = MENTION_CATEGORIES[selectedIndex]?.id || 'attendee';
          setCurrentCategory(targetCat);
          setSelectedIndex(0);
        } else if (filteredItems.length > 0) {
          e.preventDefault();
          const selected = filteredItems[selectedIndex] || filteredItems[0];
          if (selected) {
            handleSelectItem(selected);
          }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        commandContextRef.current = null;
      } else if (e.key === 'Backspace' && currentCategory !== 'all' && !searchTerm) {
        // Backspace on empty query within subcategory returns to category overview
        setCurrentCategory('all');
        setSelectedIndex(0);
      }
    },
    [isOpen, currentCategory, searchTerm, filteredItems, selectedIndex, handleSelectItem]
  );

  return {
    isOpen,
    position,
    currentCategory,
    searchTerm,
    items: filteredItems,
    selectedIndex,
    onSelectCategory: (cat: MentionCategory) => {
      setCurrentCategory(cat);
      setSelectedIndex(0);
    },
    onSelectItem: handleSelectItem,
    onClose: () => {
      setIsOpen(false);
      commandContextRef.current = null;
    },
    handleCheckTrigger,
    handleKeyDown,
  };
}
