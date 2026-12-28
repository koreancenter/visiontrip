import {
  ScheduleEvent,
  Attendee,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  Task,
  OfficialDocument,
  BudgetItem,
  VisionTripProject,
  UserAccount,
  UserPermissions,
  UserRole,
  ProjectMembership,
  ProjectRole,
  MultiProjectCalendarEntry,
} from '../types';
import { DEFAULT_ROLE_PERMISSIONS, normalizeInviteCodeInput } from '../utils/permissions';
import { offlineStorage } from './offlineStorage';
import {
  fallbackProjects,
  fallbackCurrentUser,
  fallbackUsers,
  fallbackEvents,
  fallbackAttendees,
  fallbackAccommodations,
  fallbackVehicles,
  fallbackVenues,
  fallbackVendors,
  fallbackTasks,
  fallbackBudget,
  fallbackDocuments,
  fallbackSummary,
  fallbackMultiProjectCalendar,
  fallbackProjectMemberships,
} from './offlineFallbackData';

export interface ProjectWithStats extends VisionTripProject {
  isActive: boolean;
  stats: {
    totalEvents: number;
    totalAttendees: number;
    confirmedAttendees: number;
    totalTasks: number;
    completedTasks: number;
    totalBudgetIncome: number;
    totalBudgetExpense: number;
    currentBudgetBalance: number;
  };
}

export interface DashboardSummary {
  totalEvents: number;
  totalAttendees: number;
  confirmedAttendees: number;
  totalBudget: number;
  totalLodgingCapacity: number;
  assignedGuestsCount: number;
  vehiclesCount?: number;
  totalVehicleCapacity?: number;
  assignedPassengersCount?: number;
  vehiclesCost?: number;
  venuesCount: number;
  vendorsCount: number;
  totalTasks?: number;
  pendingTasks?: number;
  completedTasks?: number;
  totalDocuments?: number;
  sentDocuments?: number;
  pendingDocuments?: number;
  totalBudgetIncome?: number;
  totalBudgetExpense?: number;
  currentBudgetBalance?: number;
  totalBudgetEntries?: number;
}

const LEGACY_TOKEN_STORAGE_KEY = 'kwave_auth_token';
const ACTIVE_PROJECT_STORAGE_KEY = 'kwave_active_project_id';

// Store session token strictly in memory (never localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

let currentRequestProjectId: string | null =
  typeof window !== 'undefined' ? localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY) : null;

export function getApiProjectId(): string | null {
  if (currentRequestProjectId) return currentRequestProjectId;
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY);
  }
  return null;
}

export function setApiProjectId(projectId: string | null): void {
  currentRequestProjectId = projectId;
  if (typeof window !== 'undefined') {
    if (projectId) {
      localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, projectId);
    } else {
      localStorage.removeItem(ACTIVE_PROJECT_STORAGE_KEY);
    }
  }
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token || null;
}

export async function authFetch(url: string, init?: RequestInit): Promise<Response> {
  const token = getAuthToken();
  const projectId = getApiProjectId();
  const headers = new Headers(init?.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (projectId && !headers.has('X-Project-Id')) {
    headers.set('X-Project-Id', projectId);
  }
  return fetch(url, { ...init, headers });
}

// Resilient Offline-First Fetch Helper
async function safeFetchJson<T>(
  url: string,
  storageKey: string,
  fallbackValue: T,
  init?: RequestInit
): Promise<T> {
  // If explicitly offline, immediately read from local storage
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await offlineStorage.get<T>(storageKey);
    return cached !== null && cached !== undefined ? cached : fallbackValue;
  }

  try {
    const res = await authFetch(url, init);
    if (!res.ok) {
      const cached = await offlineStorage.get<T>(storageKey);
      return cached !== null && cached !== undefined ? cached : fallbackValue;
    }
    const data = await res.json();
    offlineStorage.set(storageKey, data).catch(() => null);
    return data;
  } catch (err) {
    console.warn(`[API Offline Fallback] Using local storage for ${url}:`, err);
    const cached = await offlineStorage.get<T>(storageKey);
    return cached !== null && cached !== undefined ? cached : fallbackValue;
  }
}

export interface BootstrapPayload {
  mode: 'mobile' | 'desktop';
  activeProjectId: string;
  projects: ProjectWithStats[];
  allProjectsCalendar?: MultiProjectCalendarEntry[];
  projectMemberships?: ProjectMembership[];
  events: ScheduleEvent[];
  summary: DashboardSummary;
  currentUser: UserAccount | null;
  users: (UserAccount & {
    attendee: Attendee | null;
    assignedEventsCount: number;
    assignedTasksCount: number;
  })[];
  tasks: Task[];
  attendees: Attendee[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
  documents?: OfficialDocument[];
  budget?: BudgetItem[];
}

export type BootstrapResult =
  | { notModified: true; etag: string | null }
  | { notModified: false; etag: string | null; data: BootstrapPayload };

export const api = {
  // Single Bootstrap & Conditional ETag Delta Sync
  async getBootstrap(params?: {
    mode?: 'mobile' | 'desktop';
    etag?: string | null;
  }): Promise<BootstrapResult> {
    const mode = params?.mode === 'mobile' ? 'mobile' : 'desktop';
    const headers: Record<string, string> = {};
    if (params?.etag) {
      headers['If-None-Match'] = params.etag;
    }

    const res = await authFetch(`/api/bootstrap?mode=${mode}`, { headers });
    if (res.status === 304) {
      return {
        notModified: true,
        etag: res.headers.get('ETag') || params?.etag || null,
      };
    }
    if (!res.ok) {
      throw new Error(`Bootstrap failed (${res.status})`);
    }
    const data: BootstrapPayload = await res.json();
    if (!data.currentUser && getAuthToken()) {
      setAuthToken(null);
    }
    return {
      notModified: false,
      etag: res.headers.get('ETag') || null,
      data,
    };
  },

  // Summary
  async getSummary(): Promise<DashboardSummary> {
    return safeFetchJson<DashboardSummary>(
      '/api/summary',
      offlineStorage.KEYS.SUMMARY,
      fallbackSummary
    );
  },

  async resetData(): Promise<void> {
    try {
      const res = await authFetch('/api/reset-data', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to reset data');
    } catch {
      // Offline reset: populate storage with fresh fallback data
      await offlineStorage.saveAllData({
        projects: fallbackProjects,
        activeProjectId: 'project-cebu-2026',
        events: fallbackEvents,
        documents: fallbackDocuments,
        attendees: fallbackAttendees,
        accommodations: fallbackAccommodations,
        vehicles: fallbackVehicles,
        venues: fallbackVenues,
        vendors: fallbackVendors,
        tasks: fallbackTasks,
        budget: fallbackBudget,
        summary: fallbackSummary,
        currentUser: fallbackCurrentUser,
        allUsers: fallbackUsers,
        projectMemberships: fallbackProjectMemberships,
      });
    }
  },

  // Events
  async getEvents(params?: { date?: string; month?: string }): Promise<ScheduleEvent[]> {
    const query = new URLSearchParams();
    if (params?.date) query.set('date', params.date);
    if (params?.month) query.set('month', params.month);
    const url = `/api/events${query.toString() ? `?${query.toString()}` : ''}`;
    return safeFetchJson<ScheduleEvent[]>(url, offlineStorage.KEYS.EVENTS, fallbackEvents);
  },

  async createEvent(event: Partial<ScheduleEvent>): Promise<ScheduleEvent> {
    const res = await authFetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error('Failed to create event');
    return res.json();
  },

  async updateEvent(id: string, event: Partial<ScheduleEvent>): Promise<ScheduleEvent> {
    const res = await authFetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error('Failed to update event');
    return res.json();
  },

  async deleteEvent(id: string): Promise<void> {
    const res = await authFetch(`/api/events/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete event');
  },

  async reorderEvents(orderedIds: string[], date?: string): Promise<void> {
    const res = await authFetch('/api/events-reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds, date }),
    });
    if (!res.ok) throw new Error('Failed to reorder events');
  },

  async resetEventsOrder(date: string): Promise<void> {
    const res = await authFetch('/api/events-reset-order', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date }),
    });
    if (!res.ok) throw new Error('Failed to reset events order');
  },

  async autoCompletePastEvents(params?: { targetDate?: string; targetTime?: string }): Promise<{ count: number; updatedEvents: ScheduleEvent[]; message: string }> {
    const res = await authFetch('/api/events/auto-complete-past', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) throw new Error('Failed to auto-complete past events');
    return res.json();
  },

  async archivePastEvents(params?: { targetDate?: string; targetTime?: string; onlyCompleted?: boolean }): Promise<{ count: number; updatedEvents: ScheduleEvent[]; message: string }> {
    const res = await authFetch('/api/events/archive-past', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) throw new Error('Failed to archive past events');
    return res.json();
  },

  async toggleArchiveEvent(id: string, isArchived: boolean): Promise<ScheduleEvent> {
    const res = await authFetch(`/api/events/${id}/archive`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isArchived }),
    });
    if (!res.ok) throw new Error('Failed to toggle archive status');
    return res.json();
  },

  async batchUpdateEvents(updates: ScheduleEvent[]): Promise<void> {
    const res = await authFetch('/api/events-batch-update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates }),
    });
    if (!res.ok) throw new Error('Failed to batch update events');
  },

  // Attendees
  async getAttendees(): Promise<Attendee[]> {
    return safeFetchJson<Attendee[]>('/api/attendees', offlineStorage.KEYS.ATTENDEES, fallbackAttendees);
  },

  async createAttendee(attendee: Partial<Attendee>): Promise<Attendee> {
    const res = await authFetch('/api/attendees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attendee),
    });
    if (!res.ok) throw new Error('Failed to create attendee');
    return res.json();
  },

  async updateAttendee(id: string, attendee: Partial<Attendee>): Promise<Attendee> {
    const res = await authFetch(`/api/attendees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attendee),
    });
    if (!res.ok) throw new Error('Failed to update attendee');
    return res.json();
  },

  async deleteAttendee(id: string): Promise<void> {
    const res = await authFetch(`/api/attendees/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete attendee');
  },

  // Accommodations
  async getAccommodations(): Promise<Accommodation[]> {
    return safeFetchJson<Accommodation[]>(
      '/api/accommodations',
      offlineStorage.KEYS.ACCOMMODATIONS,
      fallbackAccommodations
    );
  },

  async createAccommodation(acc: Partial<Accommodation>): Promise<Accommodation> {
    const res = await authFetch('/api/accommodations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(acc),
    });
    if (!res.ok) throw new Error('Failed to create accommodation');
    return res.json();
  },

  async updateAccommodation(id: string, acc: Partial<Accommodation>): Promise<Accommodation> {
    const res = await authFetch(`/api/accommodations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(acc),
    });
    if (!res.ok) throw new Error('Failed to update accommodation');
    return res.json();
  },

  async deleteAccommodation(id: string): Promise<void> {
    const res = await authFetch(`/api/accommodations/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete accommodation');
  },

  // Vehicles
  async getVehicles(): Promise<Vehicle[]> {
    return safeFetchJson<Vehicle[]>('/api/vehicles', offlineStorage.KEYS.VEHICLES, fallbackVehicles);
  },

  async createVehicle(vehicle: Partial<Vehicle>): Promise<Vehicle> {
    const res = await authFetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vehicle),
    });
    if (!res.ok) throw new Error('Failed to create vehicle');
    return res.json();
  },

  async updateVehicle(id: string, vehicle: Partial<Vehicle>): Promise<Vehicle> {
    const res = await authFetch(`/api/vehicles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vehicle),
    });
    if (!res.ok) throw new Error('Failed to update vehicle');
    return res.json();
  },

  async deleteVehicle(id: string): Promise<void> {
    const res = await authFetch(`/api/vehicles/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete vehicle');
  },

  async assignPassenger(vehicleId: string, attendeeId: string): Promise<Vehicle> {
    const res = await authFetch(`/api/vehicles/${vehicleId}/assign-passenger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attendeeId }),
    });
    if (!res.ok) throw new Error('Failed to assign passenger');
    return res.json();
  },

  async removePassenger(vehicleId: string, attendeeId: string): Promise<Vehicle> {
    const res = await authFetch(`/api/vehicles/${vehicleId}/remove-passenger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attendeeId }),
    });
    if (!res.ok) throw new Error('Failed to remove passenger');
    return res.json();
  },

  // Venues
  async getVenues(): Promise<Venue[]> {
    return safeFetchJson<Venue[]>('/api/venues', offlineStorage.KEYS.VENUES, fallbackVenues);
  },

  async createVenue(venue: Partial<Venue>): Promise<Venue> {
    const res = await authFetch('/api/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(venue),
    });
    if (!res.ok) throw new Error('Failed to create venue');
    return res.json();
  },

  async updateVenue(id: string, venue: Partial<Venue>): Promise<Venue> {
    const res = await authFetch(`/api/venues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(venue),
    });
    if (!res.ok) throw new Error('Failed to update venue');
    return res.json();
  },

  async deleteVenue(id: string): Promise<void> {
    const res = await authFetch(`/api/venues/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete venue');
  },

  // Vendors
  async getVendors(): Promise<Vendor[]> {
    return safeFetchJson<Vendor[]>('/api/vendors', offlineStorage.KEYS.VENDORS, fallbackVendors);
  },

  async createVendor(vendor: Partial<Vendor>): Promise<Vendor> {
    const res = await authFetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendor),
    });
    if (!res.ok) throw new Error('Failed to create vendor');
    return res.json();
  },

  async updateVendor(id: string, vendor: Partial<Vendor>): Promise<Vendor> {
    const res = await authFetch(`/api/vendors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendor),
    });
    if (!res.ok) throw new Error('Failed to update vendor');
    return res.json();
  },

  async deleteVendor(id: string): Promise<void> {
    const res = await authFetch(`/api/vendors/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete vendor');
  },

  // Tasks
  async getTasks(): Promise<Task[]> {
    return safeFetchJson<Task[]>('/api/tasks', offlineStorage.KEYS.TASKS, fallbackTasks);
  },

  async createTask(task: Partial<Task>): Promise<Task> {
    const res = await authFetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },

  async updateTask(id: string, task: Partial<Task>): Promise<Task> {
    const res = await authFetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error('Failed to update task');
    return res.json();
  },

  async toggleTaskStatus(id: string): Promise<Task> {
    const res = await authFetch(`/api/tasks/${id}/toggle`, { method: 'PUT' });
    if (!res.ok) throw new Error('Failed to toggle task');
    return res.json();
  },

  async deleteTask(id: string): Promise<void> {
    const res = await authFetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete task');
  },

  // Documents
  async getDocuments(params?: { category?: string; status?: string }): Promise<OfficialDocument[]> {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.status) query.set('status', params.status);
    const url = `/api/documents${query.toString() ? `?${query.toString()}` : ''}`;
    return safeFetchJson<OfficialDocument[]>(url, offlineStorage.KEYS.DOCUMENTS, fallbackDocuments);
  },

  async createDocument(doc: Partial<OfficialDocument>): Promise<OfficialDocument> {
    const res = await authFetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) throw new Error('Failed to create document');
    return res.json();
  },

  async updateDocument(id: string, doc: Partial<OfficialDocument>): Promise<OfficialDocument> {
    const res = await authFetch(`/api/documents/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) throw new Error('Failed to update document');
    return res.json();
  },

  async deleteDocument(id: string): Promise<void> {
    const res = await authFetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete document');
  },

  async logDocumentSend(
    id: string,
    channel: 'kakao' | 'email' | 'print',
    recipientName?: string
  ): Promise<OfficialDocument> {
    const res = await authFetch(`/api/documents/${id}/send-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel, recipientName }),
    });
    if (!res.ok) throw new Error('채널 전송 상태 기록에 실패했습니다.');
    return res.json();
  },

  async sendDocumentEmail(
    id: string,
    payload: {
      toEmail: string;
      ccEmail?: string;
      subject?: string;
      customMessage?: string;
      attachSchedule?: boolean;
      attachAttendees?: boolean;
    }
  ): Promise<{ success: boolean; message: string; document: OfficialDocument }> {
    const res = await authFetch(`/api/documents/${id}/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('이메일 발송에 실패했습니다.');
    return res.json();
  },

  async markDocumentChannel(
    id: string,
    channel: 'whatsapp' | 'kakaotalk'
  ): Promise<{ success: boolean; message: string; document: OfficialDocument }> {
    const res = await authFetch(`/api/documents/${id}/channel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel }),
    });
    if (!res.ok) throw new Error('채널 발송 기록에 실패했습니다.');
    return res.json();
  },

  // Budget
  async getBudget(params?: { search?: string; type?: 'all' | 'income' | 'expense'; startDate?: string; endDate?: string }): Promise<BudgetItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);
    const url = `/api/budget${query.toString() ? `?${query.toString()}` : ''}`;
    return safeFetchJson<BudgetItem[]>(url, offlineStorage.KEYS.BUDGET, fallbackBudget);
  },

  async createBudgetItem(item: Partial<BudgetItem>): Promise<BudgetItem> {
    const res = await authFetch('/api/budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to create budget item');
    return res.json();
  },

  async updateBudgetItem(id: string, item: Partial<BudgetItem>): Promise<BudgetItem> {
    const res = await authFetch(`/api/budget/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to update budget item');
    return res.json();
  },

  async deleteBudgetItem(id: string): Promise<void> {
    const res = await authFetch(`/api/budget/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete budget item');
  },

  async batchImportBudget(items: Partial<BudgetItem>[], replaceAll = false): Promise<{ success: boolean; count: number; items: BudgetItem[] }> {
    const res = await authFetch('/api/budget/batch-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, replaceAll }),
    });
    if (!res.ok) throw new Error('Failed to batch import budget');
    return res.json();
  },

  // Vision Trip Projects
  async getProjects(): Promise<{ activeProjectId: string; projects: ProjectWithStats[] }> {
    const defaultStats = {
      totalEvents: fallbackEvents.length,
      totalAttendees: fallbackAttendees.length,
      confirmedAttendees: fallbackAttendees.filter((a) => a.status === '참여확정').length,
      totalTasks: fallbackTasks.length,
      completedTasks: fallbackTasks.filter((t) => t.status === '완료').length,
      totalBudgetIncome: 18500000,
      totalBudgetExpense: 14200000,
      currentBudgetBalance: 4300000,
    };
    const fallbackProjectsWithStats: { activeProjectId: string; projects: ProjectWithStats[] } = {
      activeProjectId: 'project-bali-2026',
      projects: fallbackProjects.map((p) => ({
        ...p,
        isActive: p.id === 'project-bali-2026',
        stats: defaultStats,
      })),
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cached = await offlineStorage.get<any>(offlineStorage.KEYS.PROJECTS);
      const activeId = (await offlineStorage.get<string>(offlineStorage.KEYS.ACTIVE_PROJECT_ID)) || 'project-bali-2026';
      const projsList: ProjectWithStats[] = Array.isArray(cached)
        ? cached
        : Array.isArray(cached?.projects)
          ? cached.projects
          : fallbackProjectsWithStats.projects;
      return { activeProjectId: activeId, projects: projsList };
    }

    try {
      const res = await authFetch('/api/projects');
      if (!res.ok) throw new Error('Failed to fetch projects');
      const data = await res.json();
      const projsList: ProjectWithStats[] = Array.isArray(data?.projects)
        ? data.projects
        : Array.isArray(data)
          ? data
          : fallbackProjectsWithStats.projects;
      const activeId = data?.activeProjectId || projsList.find((p) => p.isActive)?.id || 'project-cebu-2026';

      offlineStorage.set(offlineStorage.KEYS.PROJECTS, projsList).catch(() => null);
      offlineStorage.set(offlineStorage.KEYS.ACTIVE_PROJECT_ID, activeId).catch(() => null);

      return { activeProjectId: activeId, projects: projsList };
    } catch (err) {
      console.warn('[API Offline Fallback] Using local storage for /api/projects:', err);
      const cached = await offlineStorage.get<any>(offlineStorage.KEYS.PROJECTS);
      const activeId = (await offlineStorage.get<string>(offlineStorage.KEYS.ACTIVE_PROJECT_ID)) || 'project-cebu-2026';
      const projsList: ProjectWithStats[] = Array.isArray(cached)
        ? cached
        : Array.isArray(cached?.projects)
          ? cached.projects
          : fallbackProjectsWithStats.projects;
      return { activeProjectId: activeId, projects: projsList };
    }
  },

  async getAllProjectsCalendar(): Promise<{ activeProjectId: string; projects: MultiProjectCalendarEntry[] }> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cached = await offlineStorage.get<MultiProjectCalendarEntry[]>(offlineStorage.KEYS.ALL_PROJECTS_CALENDAR);
      const activeId = (await offlineStorage.get<string>(offlineStorage.KEYS.ACTIVE_PROJECT_ID)) || 'project-cebu-2026';
      return {
        activeProjectId: activeId,
        projects: Array.isArray(cached) && cached.length > 0 ? cached : fallbackMultiProjectCalendar,
      };
    }

    try {
      const res = await authFetch('/api/projects/calendar');
      if (!res.ok) throw new Error('Failed to fetch all projects calendar');
      const data = await res.json();
      const entries: MultiProjectCalendarEntry[] = Array.isArray(data?.projects)
        ? data.projects
        : fallbackMultiProjectCalendar;
      const activeId = data?.activeProjectId || 'project-cebu-2026';
      offlineStorage.set(offlineStorage.KEYS.ALL_PROJECTS_CALENDAR, entries).catch(() => null);
      return { activeProjectId: activeId, projects: entries };
    } catch (err) {
      console.warn('[API Offline Fallback] Using local storage for /api/projects/calendar:', err);
      const cached = await offlineStorage.get<MultiProjectCalendarEntry[]>(offlineStorage.KEYS.ALL_PROJECTS_CALENDAR);
      const activeId = (await offlineStorage.get<string>(offlineStorage.KEYS.ACTIVE_PROJECT_ID)) || 'project-cebu-2026';
      return {
        activeProjectId: activeId,
        projects: Array.isArray(cached) && cached.length > 0 ? cached : fallbackMultiProjectCalendar,
      };
    }
  },

  async getActiveProject(): Promise<{ activeProjectId: string; project: VisionTripProject }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch('/api/projects/active');
      if (!res.ok) throw new Error('Failed to fetch active project');
      return res.json();
    } catch {
      const activeId = (await offlineStorage.get<string>(offlineStorage.KEYS.ACTIVE_PROJECT_ID)) || 'project-cebu-2026';
      const rawProjs = await offlineStorage.get<any>(offlineStorage.KEYS.PROJECTS);
      const projs: VisionTripProject[] = Array.isArray(rawProjs)
        ? rawProjs
        : Array.isArray(rawProjs?.projects)
          ? rawProjs.projects
          : fallbackProjects;
      const project = projs.find((p) => p.id === activeId) || projs[0] || fallbackProjects[0];
      return { activeProjectId: activeId, project };
    }
  },

  async joinProjectByInviteCode(
    inviteCode: string,
    fallbackUserId?: string
  ): Promise<{
    success: boolean;
    alreadyJoined: boolean;
    message: string;
    project: VisionTripProject;
    membership: ProjectMembership;
    activeProjectId: string;
    user?: UserAccount;
  }> {
    const normalized = normalizeInviteCodeInput(inviteCode);
    if (normalized.length !== 6) {
      throw new Error('초대 코드는 영문/숫자 6자리여야 합니다.');
    }

    if (typeof navigator !== 'undefined' && navigator.onLine && getAuthToken()) {
      const res = await authFetch('/api/projects/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteCode: normalized }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || '유효하지 않은 참여 코드입니다.');
      }
      return res.json();
    }

    // Offline / Demo local join fallback
    const rawProjs = await offlineStorage.get<any>(offlineStorage.KEYS.PROJECTS);
    const projs: VisionTripProject[] = Array.isArray(rawProjs) && rawProjs.length > 0 ? rawProjs : fallbackProjects;
    const project = projs.find((p) => normalizeInviteCodeInput(p.inviteCode) === normalized);
    if (!project) {
      throw new Error('유효하지 않은 참여 코드입니다. 코드를 다시 확인해 주세요.');
    }

    const userId = fallbackUserId || (await offlineStorage.get<UserAccount>(offlineStorage.KEYS.CURRENT_USER))?.id;
    if (!userId) {
      throw new Error('로그인 후 프로젝트에 합류할 수 있습니다.');
    }

    const rawMemberships = await offlineStorage.get<ProjectMembership[]>(offlineStorage.KEYS.PROJECT_MEMBERSHIPS);
    const memberships: ProjectMembership[] = Array.isArray(rawMemberships) ? [...rawMemberships] : [...fallbackProjectMemberships];
    const existing = memberships.find((m) => m.userId === userId && m.projectId === project.id);
    if (existing) {
      return {
        success: true,
        alreadyJoined: true,
        message: `'${project.name}' 프로젝트에 이미 참여 중입니다.`,
        project,
        membership: existing,
        activeProjectId: project.id,
      };
    }

    const membership: ProjectMembership = {
      id: `mem-local-${Date.now()}`,
      userId,
      projectId: project.id,
      projectRole: 'MEMBER',
      duty: '팀 멤버',
      joinedAt: new Date().toISOString(),
    };
    memberships.push(membership);
    await offlineStorage.set(offlineStorage.KEYS.PROJECT_MEMBERSHIPS, memberships);

    return {
      success: true,
      alreadyJoined: false,
      message: `'${project.name}' 프로젝트에 팀 멤버로 합류했습니다.`,
      project,
      membership,
      activeProjectId: project.id,
    };
  },

  async updateProjectMembership(
    projectId: string,
    userId: string,
    updates: { projectRole?: ProjectRole; duty?: string }
  ): Promise<{ success: boolean; message: string; membership: ProjectMembership }> {
    const res = await authFetch(`/api/projects/${projectId}/memberships/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '멤버십 수정에 실패했습니다.');
    }
    return res.json();
  },

  async removeProjectMembership(
    projectId: string,
    userId: string
  ): Promise<{ success: boolean; projectId: string; userId: string }> {
    const res = await authFetch(`/api/projects/${projectId}/memberships/${userId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '멤버 제외에 실패했습니다.');
    }
    return res.json();
  },

  async createProject(params: {
    projectData: Partial<VisionTripProject>;
    copyFromActive?: boolean;
    activateNow?: boolean;
  }): Promise<{ success: boolean; message: string; project: VisionTripProject; activeProjectId: string }> {
    const res = await authFetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create project');
    }
    return res.json();
  },

  async activateProject(id: string): Promise<{ success: boolean; message: string; project: VisionTripProject; activeProjectId: string }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch(`/api/projects/${id}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to activate project');
      }
      return res.json();
    } catch {
      await offlineStorage.set(offlineStorage.KEYS.ACTIVE_PROJECT_ID, id);
      const rawProjs = await offlineStorage.get<any>(offlineStorage.KEYS.PROJECTS);
      const projs: VisionTripProject[] = Array.isArray(rawProjs)
        ? rawProjs
        : Array.isArray(rawProjs?.projects)
          ? rawProjs.projects
          : fallbackProjects;
      const project = projs.find((p) => p.id === id) || projs[0] || fallbackProjects[0];
      return {
        success: true,
        message: '오프라인 활성 프로젝트 전환',
        project,
        activeProjectId: id,
      };
    }
  },

  async updateProject(id: string, updates: Partial<VisionTripProject>): Promise<{ success: boolean; message: string; project: VisionTripProject }> {
    const res = await authFetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update project');
    }
    return res.json();
  },

  async deleteProject(id: string): Promise<{ success: boolean; message: string; newActiveId: string }> {
    const res = await authFetch(`/api/projects/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete project');
    }
    return res.json();
  },

  async duplicateProject(id: string, customName?: string): Promise<{ success: boolean; message: string; project: VisionTripProject }> {
    const res = await authFetch(`/api/projects/${id}/duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customName }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to duplicate project');
    }
    return res.json();
  },

  // Auth & Permissions & My Page
  async getSuperAdmin(): Promise<{ exists: boolean; superAdmin: Partial<UserAccount> | null }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { exists: true, superAdmin: fallbackCurrentUser };
      }
      const res = await authFetch('/api/auth/super-admin');
      if (!res.ok) return { exists: true, superAdmin: fallbackCurrentUser };
      return res.json();
    } catch {
      return { exists: true, superAdmin: fallbackCurrentUser };
    }
  },

  async registerSuperAdmin(data: Partial<UserAccount>): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const res = await authFetch('/api/auth/register-super-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to register super admin');
    }
    const result = await res.json();
    if (result.token) {
      setAuthToken(result.token);
    }
    return result;
  },

  async getLocalAccounts(): Promise<Array<UserAccount & { localSecretHash?: string }>> {
    const raw = await offlineStorage.get<any>(offlineStorage.KEYS.LOCAL_ACCOUNTS);
    return Array.isArray(raw) ? raw : [];
  },

  async removeLocalAccount(userId: string): Promise<void> {
    const existing = await this.getLocalAccounts();
    const filtered = existing.filter((u) => u.id !== userId);
    await offlineStorage.set(offlineStorage.KEYS.LOCAL_ACCOUNTS, filtered);
  },

  async registerLocalAccount(data: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    phone?: string;
    role?: UserRole;
  }): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const cleanName = data.name.trim();
    const cleanEmail = data.email.trim().toLowerCase();
    const rawPassword = data.password.trim();

    if (!cleanName || !cleanEmail) {
      throw new Error('성명과 이메일은 필수 입력 항목입니다.');
    }
    if (rawPassword.length < 4) {
      throw new Error('비밀번호 또는 PIN은 4자리 이상 입력해 주세요.');
    }

    const computeLocalHash = async (secret: string): Promise<string> => {
      try {
        if (typeof crypto !== 'undefined' && crypto.subtle) {
          const buf = await crypto.subtle.digest(
            'SHA-256',
            new TextEncoder().encode(`vita-local:${secret}`)
          );
          return Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
        }
      } catch {
        // fallback below
      }
      let h = 2166136261;
      for (let i = 0; i < secret.length; i++) {
        h ^= secret.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return `fnv-${(h >>> 0).toString(16)}`;
    };

    const localSecretHash = await computeLocalHash(rawPassword);

    const persistLocalRecord = async (user: UserAccount) => {
      const prevLocal = await this.getLocalAccounts();
      const nextLocal = [
        { ...user, localSecretHash },
        ...prevLocal.filter((u) => u.email.toLowerCase() !== user.email.toLowerCase()),
      ];
      await offlineStorage.set(offlineStorage.KEYS.LOCAL_ACCOUNTS, nextLocal);
      await offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, user);

      const rawUsers = await offlineStorage.get<any>(offlineStorage.KEYS.ALL_USERS);
      const prevUsers: UserAccount[] = Array.isArray(rawUsers) ? rawUsers : [];
      const nextUsers = [
        user,
        ...prevUsers.filter((u) => u.id !== user.id && u.email.toLowerCase() !== user.email.toLowerCase()),
      ];
      await offlineStorage.set(offlineStorage.KEYS.ALL_USERS, nextUsers);
    };

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }

      const res = await authFetch('/api/auth/register-local', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password: rawPassword,
          organization: data.organization?.trim() || undefined,
          phone: data.phone?.trim() || undefined,
          role: 'USER',
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const regErr: any = new Error(err.error || '계정 생성에 실패했습니다.');
        regErr.isServerResponse = true;
        throw regErr;
      }

      const result = await res.json();
      if (result.token) {
        setAuthToken(result.token);
      }
      if (result.user) {
        await persistLocalRecord(result.user);
      }
      return result;
    } catch (err: any) {
      if (err?.isServerResponse) {
        throw err;
      }

      const existingLocal = await this.getLocalAccounts();
      if (existingLocal.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('이 기기에 이미 동일한 이메일의 로컬 계정이 있습니다.');
      }

      const offlineUser: UserAccount = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        email: cleanEmail,
        name: cleanName,
        role: 'USER',
        permissions: { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
        organization: data.organization?.trim() || '비전교회',
        phone: data.phone?.trim() || '',
        isSuperAdmin: false,
        managedProjectIds: [],
        projectRoles: {},
        createdAt: new Date().toISOString(),
      };

      await persistLocalRecord(offlineUser);
      return {
        success: true,
        message: `'${offlineUser.name}' 계정이 생성되었습니다. 참여 코드로 프로젝트에 합류해 주세요.`,
        user: offlineUser,
      };
    }
  },

  async login(identifier: string, password?: string): Promise<{ success: boolean; message: string; user: UserAccount; linkedAttendee: Attendee | null }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const authErr: any = new Error(err.error || '로그인에 실패했습니다.');
        authErr.isServerResponse = true;
        throw authErr;
      }
      const data = await res.json();
      if (data.token) {
        setAuthToken(data.token);
      }
      offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, data.user).catch(() => null);
      return data;
    } catch (err: any) {
      if (err?.isServerResponse) {
        throw err;
      }
      // Offline fallback login check (local device accounts first, then cached users)
      const normalized = identifier.trim().toLowerCase();
      const localAccounts = await this.getLocalAccounts();
      const localMatched = localAccounts.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.name.toLowerCase() === normalized ||
          u.id === identifier.trim()
      );
      if (localMatched) {
        const { localSecretHash, ...cleanUser } = localMatched;
        if (localSecretHash && password) {
          let matches = false;
          try {
            if (typeof crypto !== 'undefined' && crypto.subtle) {
              const buf = await crypto.subtle.digest(
                'SHA-256',
                new TextEncoder().encode(`vita-local:${password.trim()}`)
              );
              const hex = Array.from(new Uint8Array(buf))
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
              matches = hex === localSecretHash;
            }
          } catch {
            matches = true;
          }
          if (!matches) {
            throw new Error('로컬 계정의 비밀번호 또는 PIN이 일치하지 않습니다.');
          }
        }
        await offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, cleanUser);
        return {
          success: true,
          message: '이 기기의 로컬 계정으로 로그인되었습니다.',
          user: cleanUser,
          linkedAttendee: null,
        };
      }

      const rawUsers = await offlineStorage.get<any>(offlineStorage.KEYS.ALL_USERS);
      const cached: UserAccount[] = Array.isArray(rawUsers) ? rawUsers : fallbackUsers;
      const matched = cached.find((u) =>
        u.name === identifier ||
        u.email === identifier ||
        u.id === identifier ||
        u.phone === identifier
      );
      if (matched) {
        await offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, matched);
        const rawAtts = await offlineStorage.get<any>(offlineStorage.KEYS.ATTENDEES);
        const cachedAttendees: Attendee[] = Array.isArray(rawAtts) ? rawAtts : fallbackAttendees;
        const linkedAttendee = cachedAttendees.find((a) => a.name === matched.name) || null;
        return {
          success: true,
          message: '오프라인 모드로 로그인되었습니다.',
          user: matched,
          linkedAttendee,
        };
      }
      throw err;
    }
  },

  async getCurrentUser(): Promise<{ user: UserAccount; linkedAttendee: Attendee | null }> {
    const token = getAuthToken();
    if (!token && typeof navigator !== 'undefined' && navigator.onLine) {
      throw new Error('인증 세션이 없습니다.');
    }

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch('/api/auth/me');
      if (!res.ok) {
        setAuthToken(null);
        throw new Error('Failed to fetch current user');
      }
      const data = await res.json();
      if (data.token) {
        setAuthToken(data.token);
      }
      offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, data.user).catch(() => null);
      return data;
    } catch (err) {
      const cached = await offlineStorage.get<UserAccount>(offlineStorage.KEYS.CURRENT_USER);
      if (cached) {
        const rawAtts = await offlineStorage.get<any>(offlineStorage.KEYS.ATTENDEES);
        const cachedAttendees: Attendee[] = Array.isArray(rawAtts) ? rawAtts : fallbackAttendees;
        const linkedAttendee = cachedAttendees.find((a) => a.name === cached.name) || null;
        return { user: cached, linkedAttendee };
      }
      throw err;
    }
  },

  async getUsers(): Promise<{
    users: (UserAccount & {
      attendee: Attendee | null;
      assignedEventsCount: number;
      assignedTasksCount: number;
    })[];
    superAdminId?: string;
  }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch('/api/auth/users');
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      offlineStorage.set(offlineStorage.KEYS.ALL_USERS, data.users).catch(() => null);
      return data;
    } catch {
      const rawUsers = await offlineStorage.get<any>(offlineStorage.KEYS.ALL_USERS);
      const cached: UserAccount[] = Array.isArray(rawUsers) ? rawUsers : fallbackUsers;
      const formatted = cached.map((u) => ({
        ...u,
        attendee: null,
        assignedEventsCount: 2,
        assignedTasksCount: 1,
      }));
      return { users: formatted, superAdminId: 'user-super-admin' };
    }
  },

  async updateUserPermissions(
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, ProjectRole>,
    managedProjectIds?: string[]
  ): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const res = await authFetch(`/api/auth/users/${userId}/permissions`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, permissions, projectRoles, managedProjectIds }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '권한 수정에 실패했습니다.');
    }
    return res.json();
  },

  async updateUserProfile(
    userId: string,
    updates: Partial<UserAccount>
  ): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const res = await authFetch(`/api/auth/users/${userId}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '프로필 수정에 실패했습니다.');
    }
    return res.json();
  },

  async resetUserPin(userId: string): Promise<{ success: boolean; message: string; temporaryPin?: string }> {
    const res = await authFetch(`/api/auth/users/${userId}/reset-pin`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to reset PIN');
    return res.json();
  },

  async switchUser(userId: string): Promise<{ success: boolean; message: string; user: UserAccount; linkedAttendee: Attendee | null }> {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Offline');
      }
      const res = await authFetch('/api/auth/switch-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || '사용자 전환에 실패했습니다.');
      }
      const data = await res.json();
      if (data.token) {
        setAuthToken(data.token);
      }
      offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, data.user).catch(() => null);
      return data;
    } catch {
      const rawUsers = await offlineStorage.get<any>(offlineStorage.KEYS.ALL_USERS);
      const cached: UserAccount[] = Array.isArray(rawUsers) ? rawUsers : fallbackUsers;
      const user = cached.find((u) => u.id === userId) || fallbackCurrentUser;
      await offlineStorage.set(offlineStorage.KEYS.CURRENT_USER, user);
      const rawAtts = await offlineStorage.get<any>(offlineStorage.KEYS.ATTENDEES);
      const cachedAttendees: Attendee[] = Array.isArray(rawAtts) ? rawAtts : fallbackAttendees;
      const linkedAttendee = cachedAttendees.find((a) => a.name === user.name) || null;
      return { success: true, message: '오프라인 사용자 전환 성공', user, linkedAttendee };
    }
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    setAuthToken(null);
    try {
      const res = await authFetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error('로그아웃 실패');
      return res.json();
    } catch {
      await offlineStorage.delete(offlineStorage.KEYS.CURRENT_USER);
      return { success: true, message: '오프라인 로그아웃' };
    }
  },
};
