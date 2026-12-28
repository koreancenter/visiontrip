import {
  Bed,
  Car,
  CheckSquare,
  FileText,
  Handshake,
  MapPin,
} from 'lucide-react';
import {
  Accommodation,
  Attendee,
  DemoPersonaRole,
  MainTabType,
  OfficialDocument,
  ScheduleEvent,
  Task,
  Vehicle,
  Vendor,
  Venue,
} from '../../types';

export interface SearchableData {
  events: ScheduleEvent[];
  attendees: Attendee[];
  tasks: Task[];
  documents: OfficialDocument[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
}

export interface SearchMatchItem {
  id: string;
  tab: MainTabType;
  categoryLabel: string;
  title: string;
  subtitle: string;
}

export function getShortenedProjectTitle(name: string): string {
  if (!name) return '';
  const clean = name.replace(/\.\.\.$/, '').trim();
  if (clean.length <= 22) return clean;
  return `${clean.slice(0, 20).trim()}...`;
}

export const DEMO_ROLE_ORDER: DemoPersonaRole[] = ['SUPER_ADMIN', 'PROJECT_ADMIN', 'MEMBER'];

// Domain 5: Logistics & Docs (선교 문서·안내 + 현장 물류 서브메뉴)
export const LOGISTICS_DOCS_SUBTABS: {
  id: MainTabType;
  label: string;
  shortLabel: string;
  icon: typeof FileText;
  group: 'docs' | 'logistics';
}[] = [
  { id: 'documents', label: '선교 문서·안내', shortLabel: '문서·안내', icon: FileText, group: 'docs' },
  { id: 'accommodations', label: '숙소', shortLabel: '숙소', icon: Bed, group: 'logistics' },
  { id: 'vehicles', label: '차량', shortLabel: '차량', icon: Car, group: 'logistics' },
  { id: 'vendors', label: '현지 협력처', shortLabel: '현지 협력처', icon: Handshake, group: 'logistics' },
  { id: 'venues', label: '예배·사역지', shortLabel: '예배·사역지', icon: MapPin, group: 'logistics' },
  { id: 'tasks', label: '준비 과제·물품', shortLabel: '준비 과제', icon: CheckSquare, group: 'logistics' },
];
