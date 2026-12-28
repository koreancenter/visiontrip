import { get, set, del } from 'idb-keyval';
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
  fallbackProjectMemberships,
} from './offlineFallbackData';
import { normalizeGlobalRole } from '../utils/permissions';

export interface QueuedMutation {
  id: string;
  timestamp: number;
  description: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'DELETE';
  body?: any;
  entityType: string;
  entityId?: string;
  projectId?: string;
  retryCount?: number;
}

const STORAGE_KEYS = {
  PROJECTS: 'vt_projects',
  ACTIVE_PROJECT_ID: 'vt_activeProjectId',
  EVENTS: 'vt_events',
  DOCUMENTS: 'vt_documents',
  ATTENDEES: 'vt_attendees',
  ACCOMMODATIONS: 'vt_accommodations',
  VEHICLES: 'vt_vehicles',
  VENUES: 'vt_venues',
  VENDORS: 'vt_vendors',
  TASKS: 'vt_tasks',
  BUDGET: 'vt_budget',
  SUMMARY: 'vt_summary',
  ALL_PROJECTS_CALENDAR: 'vt_allProjectsCalendar',
  CURRENT_USER: 'vt_currentUser',
  ALL_USERS: 'vt_allUsers',
  PROJECT_MEMBERSHIPS: 'vt_project_memberships',
  LOCAL_ACCOUNTS: 'vt_local_accounts',
  MUTATIONS_QUEUE: 'vt_mutations_queue',
  LAST_SYNC: 'vt_last_sync_timestamp',
};

// Primary IndexedDB read with one-time migration fallback from legacy localStorage
async function safeGet<T>(key: string): Promise<T | null> {
  try {
    const val = await get<T>(key);
    if (val !== undefined && val !== null) return val;
  } catch (err) {
    console.warn(`[OfflineStorage] idb get failed for ${key}, falling back to localStorage`, err);
  }

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    // Migrate legacy localStorage entry into IndexedDB asynchronously
    set(key, parsed)
      .then(() => {
        try {
          localStorage.removeItem(key);
        } catch {
          // ignore
        }
      })
      .catch(() => null);
    return parsed;
  } catch {
    return null;
  }
}

// Write to IndexedDB only; fall back to synchronous localStorage only if IDB fails
async function safeSet<T>(key: string, value: T): Promise<void> {
  try {
    await set(key, value);
    // Remove any legacy duplicate localStorage copy to free quota and avoid stale fallback
    try {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
    return;
  } catch (err) {
    console.warn(`[OfflineStorage] idb set failed for ${key}, falling back to localStorage`, err);
  }

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded or storage disabled
  }
}

async function safeDel(key: string): Promise<void> {
  try {
    await del(key);
  } catch (err) {
    console.warn(`[OfflineStorage] idb del failed for ${key}`, err);
  }

  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const offlineStorage = {
  KEYS: STORAGE_KEYS,

  async get<T>(key: string): Promise<T | null> {
    return safeGet<T>(key);
  },

  async set<T>(key: string, value: T): Promise<void> {
    return safeSet<T>(key, value);
  },

  async delete(key: string): Promise<void> {
    return safeDel(key);
  },

  // Save all main datasets at once
  async saveAllData(data: {
    projects?: any[];
    activeProjectId?: string;
    events?: any[];
    documents?: any[];
    attendees?: any[];
    accommodations?: any[];
    vehicles?: any[];
    venues?: any[];
    vendors?: any[];
    tasks?: any[];
    budget?: any[];
    summary?: any;
    currentUser?: any;
    allUsers?: any[];
    projectMemberships?: any[];
  }): Promise<void> {
    const promises: Promise<void>[] = [];
    if (data.projects !== undefined) promises.push(safeSet(STORAGE_KEYS.PROJECTS, data.projects));
    if (data.activeProjectId !== undefined) promises.push(safeSet(STORAGE_KEYS.ACTIVE_PROJECT_ID, data.activeProjectId));
    if (data.events !== undefined) promises.push(safeSet(STORAGE_KEYS.EVENTS, data.events));
    if (data.documents !== undefined) promises.push(safeSet(STORAGE_KEYS.DOCUMENTS, data.documents));
    if (data.attendees !== undefined) promises.push(safeSet(STORAGE_KEYS.ATTENDEES, data.attendees));
    if (data.accommodations !== undefined) promises.push(safeSet(STORAGE_KEYS.ACCOMMODATIONS, data.accommodations));
    if (data.vehicles !== undefined) promises.push(safeSet(STORAGE_KEYS.VEHICLES, data.vehicles));
    if (data.venues !== undefined) promises.push(safeSet(STORAGE_KEYS.VENUES, data.venues));
    if (data.vendors !== undefined) promises.push(safeSet(STORAGE_KEYS.VENDORS, data.vendors));
    if (data.tasks !== undefined) promises.push(safeSet(STORAGE_KEYS.TASKS, data.tasks));
    if (data.budget !== undefined) promises.push(safeSet(STORAGE_KEYS.BUDGET, data.budget));
    if (data.summary !== undefined) promises.push(safeSet(STORAGE_KEYS.SUMMARY, data.summary));
    if (data.currentUser !== undefined) promises.push(safeSet(STORAGE_KEYS.CURRENT_USER, data.currentUser));
    if (data.allUsers !== undefined) promises.push(safeSet(STORAGE_KEYS.ALL_USERS, data.allUsers));
    if (data.projectMemberships !== undefined) promises.push(safeSet(STORAGE_KEYS.PROJECT_MEMBERSHIPS, data.projectMemberships));

    promises.push(safeSet(STORAGE_KEYS.LAST_SYNC, Date.now()));
    await Promise.all(promises);
  },

  // Load all cached data in 0ms
  async loadAllData(): Promise<{
    projects: any[] | null;
    activeProjectId: string | null;
    events: any[] | null;
    documents: any[] | null;
    attendees: any[] | null;
    accommodations: any[] | null;
    vehicles: any[] | null;
    venues: any[] | null;
    vendors: any[] | null;
    tasks: any[] | null;
    budget: any[] | null;
    summary: any | null;
    currentUser: any | null;
    allUsers: any[] | null;
    projectMemberships: any[] | null;
    lastSync: number | null;
  }> {
    const [
      projects,
      activeProjectId,
      events,
      documents,
      attendees,
      accommodations,
      vehicles,
      venues,
      vendors,
      tasks,
      budget,
      summary,
      currentUser,
      allUsers,
      projectMemberships,
      lastSync,
    ] = await Promise.all([
      safeGet<any[]>(STORAGE_KEYS.PROJECTS),
      safeGet<string>(STORAGE_KEYS.ACTIVE_PROJECT_ID),
      safeGet<any[]>(STORAGE_KEYS.EVENTS),
      safeGet<any[]>(STORAGE_KEYS.DOCUMENTS),
      safeGet<any[]>(STORAGE_KEYS.ATTENDEES),
      safeGet<any[]>(STORAGE_KEYS.ACCOMMODATIONS),
      safeGet<any[]>(STORAGE_KEYS.VEHICLES),
      safeGet<any[]>(STORAGE_KEYS.VENUES),
      safeGet<any[]>(STORAGE_KEYS.VENDORS),
      safeGet<any[]>(STORAGE_KEYS.TASKS),
      safeGet<any[]>(STORAGE_KEYS.BUDGET),
      safeGet<any>(STORAGE_KEYS.SUMMARY),
      safeGet<any>(STORAGE_KEYS.CURRENT_USER),
      safeGet<any[]>(STORAGE_KEYS.ALL_USERS),
      safeGet<any[]>(STORAGE_KEYS.PROJECT_MEMBERSHIPS),
      safeGet<number>(STORAGE_KEYS.LAST_SYNC),
    ]);

    let normalizedProjects: any[] = [];
    let normalizedActiveId = activeProjectId || 'project-cebu-2026';

    if (Array.isArray(projects)) {
      normalizedProjects = projects;
    } else if (projects && Array.isArray((projects as any).projects)) {
      normalizedProjects = (projects as any).projects;
      if ((projects as any).activeProjectId) {
        normalizedActiveId = (projects as any).activeProjectId;
      }
    }

    const hasSeededCebu = normalizedProjects.some((p) => p?.id === 'project-cebu-2026');
    const hasValidMemberships = Array.isArray(projectMemberships) && projectMemberships.length > 0;

    if (!normalizedProjects || normalizedProjects.length === 0 || !hasSeededCebu) {
      // First-time or version-upgrade seed guarantee
      const initialSeed = {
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
      };
      this.saveAllData(initialSeed).catch(() => null);

      return {
        ...initialSeed,
        lastSync: Date.now(),
      };
    }

    const fallbackCodeById = new Map(fallbackProjects.map((fp) => [fp.id, fp.inviteCode]));
    normalizedProjects = normalizedProjects.map((proj, idx) => ({
      ...proj,
      inviteCode:
        proj.inviteCode ||
        fallbackCodeById.get(proj.id) ||
        `VT${String(idx + 26).padStart(4, '0')}`,
    }));

    const normalizedUsers =
      Array.isArray(allUsers) && allUsers.length > 0
        ? allUsers.map((u) => ({
            ...u,
            role: normalizeGlobalRole(u.role, u.isSuperAdmin),
          }))
        : fallbackUsers;

    return {
      projects: normalizedProjects,
      activeProjectId: normalizedActiveId,
      events: Array.isArray(events) ? events : fallbackEvents,
      documents: Array.isArray(documents) ? documents : fallbackDocuments,
      attendees: Array.isArray(attendees) ? attendees : fallbackAttendees,
      accommodations: Array.isArray(accommodations) ? accommodations : fallbackAccommodations,
      vehicles: Array.isArray(vehicles) ? vehicles : fallbackVehicles,
      venues: Array.isArray(venues) ? venues : fallbackVenues,
      vendors: Array.isArray(vendors) ? vendors : fallbackVendors,
      tasks: Array.isArray(tasks) ? tasks : fallbackTasks,
      budget: Array.isArray(budget) ? budget : fallbackBudget,
      summary: summary || fallbackSummary,
      currentUser: currentUser
        ? { ...currentUser, role: normalizeGlobalRole(currentUser.role, currentUser.isSuperAdmin) }
        : fallbackCurrentUser,
      allUsers: normalizedUsers,
      projectMemberships: hasValidMemberships ? projectMemberships : fallbackProjectMemberships,
      lastSync,
    };
  },

  // Outbox / Mutation Queue Management
  async getQueuedMutations(): Promise<QueuedMutation[]> {
    const list = await safeGet<QueuedMutation[]>(STORAGE_KEYS.MUTATIONS_QUEUE);
    return Array.isArray(list) ? list : [];
  },

  async enqueueMutation(mutation: Omit<QueuedMutation, 'id' | 'timestamp' | 'retryCount'>): Promise<QueuedMutation> {
    const list = await this.getQueuedMutations();
    const newMutation: QueuedMutation = {
      ...mutation,
      id: `mut-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      retryCount: 0,
    };
    list.push(newMutation);
    await safeSet(STORAGE_KEYS.MUTATIONS_QUEUE, list);
    return newMutation;
  },

  async removeMutation(id: string): Promise<void> {
    const list = await this.getQueuedMutations();
    const updated = list.filter((m) => m.id !== id);
    await safeSet(STORAGE_KEYS.MUTATIONS_QUEUE, updated);
  },

  async clearMutations(): Promise<void> {
    await safeSet(STORAGE_KEYS.MUTATIONS_QUEUE, []);
  },

  async clearSensitiveCache(): Promise<void> {
    const keysToRemove = [
      STORAGE_KEYS.CURRENT_USER,
      STORAGE_KEYS.ALL_USERS,
      STORAGE_KEYS.ATTENDEES,
      STORAGE_KEYS.ACCOMMODATIONS,
      STORAGE_KEYS.DOCUMENTS,
      STORAGE_KEYS.BUDGET,
      STORAGE_KEYS.PROJECT_MEMBERSHIPS,
      STORAGE_KEYS.EVENTS,
      STORAGE_KEYS.TASKS,
      STORAGE_KEYS.VEHICLES,
      STORAGE_KEYS.VENUES,
      STORAGE_KEYS.VENDORS,
      STORAGE_KEYS.SUMMARY,
      STORAGE_KEYS.ALL_PROJECTS_CALENDAR,
    ];
    await Promise.all(keysToRemove.map((key) => safeDel(key)));
  },
};
