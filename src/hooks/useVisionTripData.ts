import { useState, useEffect, useCallback, useRef } from 'react';
import { api, DashboardSummary, ProjectWithStats, setApiProjectId, getAuthToken } from '../services/api';
import { offlineStorage } from '../services/offlineStorage';
import { useOfflineSync } from './useOfflineSync';
import { useFeedback } from '../context/FeedbackContext';
import {
  ScheduleEvent,
  Attendee,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  Task,
  OfficialDocument,
  MainTabType,
  BudgetItem,
  VisionTripProject,
  UserAccount,
  ProjectMembership,
  ProjectRole,
  MultiProjectCalendarEntry,
} from '../types';
import {
  fallbackMultiProjectCalendar,
  fallbackProjectMemberships,
  fallbackProjectDatasets,
  fallbackProjects,
  fallbackUsers,
} from '../services/offlineFallbackData';

function generateLocalInviteCode(existingProjects: VisionTripProject[]): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existingProjects.map((p) => (p.inviteCode || '').toUpperCase()));
  for (let i = 0; i < 40; i++) {
    let code = '';
    for (let j = 0; j < 6; j++) {
      code += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    if (!taken.has(code)) return code;
  }
  return `VT${String(Date.now()).slice(-4)}`;
}

export function useVisionTripData(
  onUserHydrated?: (user: UserAccount | null, users: any[]) => void,
  isMobileScreen: boolean = false
) {
  const { confirm: confirmDialog, notify } = useFeedback();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allProjectsCalendar, setAllProjectsCalendar] = useState<MultiProjectCalendarEntry[]>(fallbackMultiProjectCalendar);
  const [projectMemberships, setProjectMemberships] = useState<ProjectMembership[]>(fallbackProjectMemberships);
  const [activeProjectId, setActiveProjectId] = useState<string>('project-cebu-2026');
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [documents, setDocuments] = useState<OfficialDocument[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [budget, setBudget] = useState<BudgetItem[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [serverStatus, setServerStatus] = useState<'connected' | 'connecting' | 'error'>('connecting');

  const tabFetchTimestampRef = useRef<Record<string, number>>({});
  const bootstrapEtagRef = useRef<string | null>(null);

  // Single-Request Bootstrap & ETag Conditional Delta Sync Loader
  const loadData = useCallback(async (showLoading = true) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setServerStatus('error');
      setLoading(false);
      return;
    }

    try {
      if (showLoading) setLoading(true);
      setServerStatus('connecting');

      const result = await api.getBootstrap({
        mode: isMobileScreen ? 'mobile' : 'desktop',
        etag: bootstrapEtagRef.current,
      });

      if (result.notModified || !('data' in result)) {
        setServerStatus('connected');
        setLoading(false);
        return;
      }

      bootstrapEtagRef.current = result.etag;
      const boot = result.data;

      // When unauthenticated (Demo Mode / Intro screen), keep local seeded/demo workspace intact
      if (!boot.currentUser && !getAuthToken()) {
        setServerStatus('connected');
        setLoading(false);
        return;
      }

      const projsList = Array.isArray(boot.projects) ? boot.projects : [];
      const activeId =
        boot.activeProjectId ||
        projsList.find((p) => p.isActive)?.id ||
        projsList[0]?.id ||
        '';

      const safeEvents = Array.isArray(boot.events) ? boot.events : [];
      const safeUsers = Array.isArray(boot.users) ? boot.users : [];
      const safeMemberships = Array.isArray(boot.projectMemberships) ? boot.projectMemberships : [];
      const safeTasks = Array.isArray(boot.tasks) ? boot.tasks : [];
      const safeAttendees = Array.isArray(boot.attendees) ? boot.attendees : [];
      const safeAccommodations = Array.isArray(boot.accommodations) ? boot.accommodations : [];
      const safeVehicles = Array.isArray(boot.vehicles) ? boot.vehicles : [];
      const safeVenues = Array.isArray(boot.venues) ? boot.venues : [];
      const safeVendors = Array.isArray(boot.vendors) ? boot.vendors : [];
      const safeCalendar = Array.isArray(boot.allProjectsCalendar) ? boot.allProjectsCalendar : undefined;
      const safeDocs = Array.isArray(boot.documents) ? boot.documents : undefined;
      const safeBudget = Array.isArray(boot.budget) ? boot.budget : undefined;

      setProjects(projsList);
      setProjectMemberships(safeMemberships);
      if (safeCalendar) {
        setAllProjectsCalendar(safeCalendar);
      }
      setApiProjectId(activeId || null);
      setActiveProjectId(activeId);
      setEvents(safeEvents);
      setSummary(boot.summary);
      setTasks(safeTasks);
      setAttendees(safeAttendees);
      setAccommodations(safeAccommodations);
      setVehicles(safeVehicles);
      setVenues(safeVenues);
      setVendors(safeVendors);
      if (safeDocs) setDocuments(safeDocs);
      if (safeBudget) setBudget(safeBudget);

      if (onUserHydrated) {
        onUserHydrated(boot.currentUser || null, safeUsers);
      }

      setServerStatus('connected');
      setLoading(false);

      // Persist unified snapshot to IndexedDB without duplicating writes
      await offlineStorage.saveAllData({
        projects: projsList,
        activeProjectId: activeId,
        events: safeEvents,
        summary: boot.summary,
        currentUser: boot.currentUser || undefined,
        allUsers: safeUsers,
        projectMemberships: safeMemberships,
        tasks: safeTasks,
        attendees: safeAttendees,
        accommodations: safeAccommodations,
        vehicles: safeVehicles,
        venues: safeVenues,
        vendors: safeVendors,
        ...(safeDocs ? { documents: safeDocs } : {}),
        ...(safeBudget ? { budget: safeBudget } : {}),
      });
      if (safeCalendar) {
        offlineStorage.set(offlineStorage.KEYS.ALL_PROJECTS_CALENDAR, safeCalendar).catch(() => null);
      }
    } catch (err) {
      console.warn('[Offline Mode] Operating with local cached data:', err);
      setServerStatus('error');
    } finally {
      setLoading(false);
    }
  }, [isMobileScreen, onUserHydrated]);

  const offlineSync = useOfflineSync(async () => {
    await loadData(false);
  });

  // Granular On-Demand Fetcher for specific tab domain
  const fetchTabData = useCallback(async (tab: MainTabType) => {
    if (!navigator.onLine) return;
    const now = Date.now();
    const lastFetch = tabFetchTimestampRef.current[tab] || 0;
    if (now - lastFetch < 25000) return;
    tabFetchTimestampRef.current[tab] = now;

    try {
      if (tab === 'documents') {
        const docs = await api.getDocuments();
        const list = Array.isArray(docs) ? docs : [];
        setDocuments(list);
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, list);
      } else if (tab === 'budget') {
        const bgts = await api.getBudget();
        const list = Array.isArray(bgts) ? bgts : [];
        setBudget(list);
        offlineStorage.set(offlineStorage.KEYS.BUDGET, list);
      } else if (tab === 'attendees') {
        const atts = await api.getAttendees();
        const list = Array.isArray(atts) ? atts : [];
        setAttendees(list);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, list);
      } else if (tab === 'accommodations') {
        const [accs, atts] = await Promise.all([api.getAccommodations(), api.getAttendees()]);
        const safeAccs = Array.isArray(accs) ? accs : [];
        const safeAtts = Array.isArray(atts) ? atts : [];
        setAccommodations(safeAccs);
        setAttendees(safeAtts);
        offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, safeAccs);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, safeAtts);
      } else if (tab === 'vehicles') {
        const [vehs, atts] = await Promise.all([api.getVehicles(), api.getAttendees()]);
        const safeVehs = Array.isArray(vehs) ? vehs : [];
        const safeAtts = Array.isArray(atts) ? atts : [];
        setVehicles(safeVehs);
        setAttendees(safeAtts);
        offlineStorage.set(offlineStorage.KEYS.VEHICLES, safeVehs);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, safeAtts);
      } else if (tab === 'venues') {
        const vens = await api.getVenues();
        const list = Array.isArray(vens) ? vens : [];
        setVenues(list);
        offlineStorage.set(offlineStorage.KEYS.VENUES, list);
      } else if (tab === 'vendors') {
        const vnds = await api.getVendors();
        const list = Array.isArray(vnds) ? vnds : [];
        setVendors(list);
        offlineStorage.set(offlineStorage.KEYS.VENDORS, list);
      } else if (tab === 'tasks') {
        const tsks = await api.getTasks();
        const list = Array.isArray(tsks) ? tsks : [];
        setTasks(list);
        offlineStorage.set(offlineStorage.KEYS.TASKS, list);
      } else if (tab === 'schedule') {
        const evts = await api.getEvents();
        const list = Array.isArray(evts) ? evts : [];
        setEvents(list);
        offlineStorage.set(offlineStorage.KEYS.EVENTS, list);
      }
    } catch (err) {
      console.warn(`[On-Demand Fetch] Domain load deferred for tab '${tab}':`, err);
    }
  }, []);

  // Hydrate immediately from offline storage in 0ms on initial mount
  useEffect(() => {
    let mounted = true;
    async function initFromCache() {
      try {
        const cached = await offlineStorage.loadAllData();
        if (!mounted) return;
        if (Array.isArray(cached.projects) && cached.projects.length > 0) {
          setProjects(cached.projects);
          if (cached.activeProjectId) {
            setApiProjectId(cached.activeProjectId);
            setActiveProjectId(cached.activeProjectId);
          }
          if (Array.isArray(cached.events)) setEvents(cached.events);
          if (Array.isArray(cached.documents)) setDocuments(cached.documents);
          if (Array.isArray(cached.attendees)) setAttendees(cached.attendees);
          if (Array.isArray(cached.accommodations)) setAccommodations(cached.accommodations);
          if (Array.isArray(cached.vehicles)) setVehicles(cached.vehicles);
          if (Array.isArray(cached.venues)) setVenues(cached.venues);
          if (Array.isArray(cached.vendors)) setVendors(cached.vendors);
          if (Array.isArray(cached.tasks)) setTasks(cached.tasks);
          if (Array.isArray(cached.budget)) setBudget(cached.budget);
          if (Array.isArray(cached.projectMemberships) && cached.projectMemberships.length > 0) {
            setProjectMemberships(cached.projectMemberships);
          }
          if (cached.summary) setSummary(cached.summary);
          if (onUserHydrated) {
            const canHydrateCachedUser = !navigator.onLine || Boolean(getAuthToken());
            onUserHydrated(
              canHydrateCachedUser ? cached.currentUser || null : null,
              Array.isArray(cached.allUsers) && cached.allUsers.length > 0 ? cached.allUsers : fallbackUsers
            );
          }
          const cachedCal = await offlineStorage.get<MultiProjectCalendarEntry[]>(
            offlineStorage.KEYS.ALL_PROJECTS_CALENDAR
          );
          if (mounted && Array.isArray(cachedCal) && cachedCal.length > 0) {
            setAllProjectsCalendar(cachedCal);
          }
          setLoading(false);
        }
      } catch (err) {
        console.warn('Failed to load local offline cache:', err);
      }
      loadData(false);
    }

    initFromCache();
    return () => {
      mounted = false;
    };
  }, [loadData, onUserHydrated]);

  // Project Handlers
  const handleActivateProject = async (id: string) => {
    try {
      setApiProjectId(id);
      setActiveProjectId(id);
      await offlineStorage.set(offlineStorage.KEYS.ACTIVE_PROJECT_ID, id);
      setProjects((prev) =>
        prev.map((p) => ({
          ...p,
          isActive: p.id === id,
        }))
      );

      // In demo or offline mode (without server auth token), load the project's dataset locally
      if (!navigator.onLine || !getAuthToken()) {
        const seedDs = fallbackProjectDatasets[id];
        if (seedDs) {
          setEvents(seedDs.events);
          setAttendees(seedDs.attendees);
          setAccommodations(seedDs.accommodations);
          setVehicles(seedDs.vehicles);
          setVenues(seedDs.venues);
          setVendors(seedDs.vendors);
          setTasks(seedDs.tasks);
          setDocuments(seedDs.documents);
          setBudget(seedDs.budget);
        } else {
          const calEntry = allProjectsCalendar.find((c) => c.project.id === id);
          setEvents(calEntry?.events || []);
          setAttendees([]);
          setAccommodations([]);
          setVehicles([]);
          setVenues([]);
          setVendors([]);
          setTasks([]);
          setDocuments([]);
          setBudget([]);
        }
        return;
      }

      setServerStatus('connecting');
      await api.activateProject(id);
      bootstrapEtagRef.current = null;
      await loadData(false);
    } catch (err) {
      console.warn('Network unavailable, project activated locally:', err);
      await offlineSync.enqueueAction({
        description: `사역 프로젝트 전환 (${id})`,
        endpoint: `/api/projects/${id}/activate`,
        method: 'POST',
        entityType: 'project',
        entityId: id,
      });
    }
  };

  const handleJoinProjectByInviteCode = async (
    inviteCode: string,
    activeUserId?: string
  ) => {
    const res = await api.joinProjectByInviteCode(inviteCode, activeUserId);
    if (res.membership) {
      setProjectMemberships((prev) => {
        const exists = prev.some(
          (m) => m.userId === res.membership.userId && m.projectId === res.membership.projectId
        );
        const next = exists
          ? prev.map((m) =>
              m.userId === res.membership.userId && m.projectId === res.membership.projectId
                ? res.membership
                : m
            )
          : [...prev, res.membership];
        offlineStorage.set(offlineStorage.KEYS.PROJECT_MEMBERSHIPS, next);
        return next;
      });
    }
    if (res.project) {
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === res.project.id);
        if (exists) return prev;
        const next = [
          ...prev,
          {
            ...res.project,
            isActive: false,
            stats: {
              totalEvents: 0,
              totalAttendees: 0,
              confirmedAttendees: 0,
              totalTasks: 0,
              completedTasks: 0,
              totalBudgetIncome: 0,
              totalBudgetExpense: 0,
              currentBudgetBalance: 0,
            },
          },
        ];
        offlineStorage.set(offlineStorage.KEYS.PROJECTS, next);
        return next;
      });
    }
    if (getAuthToken() && navigator.onLine) {
      bootstrapEtagRef.current = null;
      await loadData(false);
    }
    await handleActivateProject(res.project.id);
    return res;
  };

  const handleUpdateProjectMembership = async (
    projectId: string,
    userId: string,
    updates: { projectRole?: ProjectRole; duty?: string }
  ) => {
    setProjectMemberships((prev) => {
      const next = prev.map((m) =>
        m.projectId === projectId && m.userId === userId
          ? {
              ...m,
              ...(updates.projectRole !== undefined ? { projectRole: updates.projectRole } : {}),
              ...(updates.duty !== undefined ? { duty: updates.duty } : {}),
            }
          : m
      );
      offlineStorage.set(offlineStorage.KEYS.PROJECT_MEMBERSHIPS, next);
      return next;
    });

    if (getAuthToken() && navigator.onLine) {
      await api.updateProjectMembership(projectId, userId, updates);
      bootstrapEtagRef.current = null;
      await loadData(false);
    }
  };

  const handleRemoveProjectMembership = async (projectId: string, userId: string) => {
    setProjectMemberships((prev) => {
      const next = prev.filter((m) => !(m.projectId === projectId && m.userId === userId));
      offlineStorage.set(offlineStorage.KEYS.PROJECT_MEMBERSHIPS, next);
      return next;
    });

    if (getAuthToken() && navigator.onLine) {
      await api.removeProjectMembership(projectId, userId);
      bootstrapEtagRef.current = null;
      await loadData(false);
    }
  };

  const handleCreateProject = async (
    projectData: Partial<VisionTripProject>,
    copyFromActive?: boolean,
    activateNow?: boolean
  ) => {
    const tempId = projectData.id || `proj-offline-${Date.now()}`;
    const generatedCode = projectData.inviteCode || generateLocalInviteCode(projects);
    const newProj: VisionTripProject = {
      id: tempId,
      name: projectData.name || '새 비전트립 프로젝트',
      destination: projectData.destination || '',
      country: projectData.country || '',
      startDate: projectData.startDate || new Date().toISOString().slice(0, 10),
      endDate: projectData.endDate || new Date().toISOString().slice(0, 10),
      theme: projectData.theme || '',
      targetGroup: projectData.targetGroup || '청년부',
      leaderName: projectData.leaderName || '',
      leaderContact: projectData.leaderContact || '',
      status: projectData.status || '준비중',
      targetAttendeesCount: projectData.targetAttendeesCount || 10,
      estimatedBudget: projectData.estimatedBudget || 10000000,
      description: projectData.description || '',
      inviteCode: generatedCode,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    setProjects((prev) => {
      const updated = [
        ...prev.map((p) => (activateNow ? { ...p, isActive: false } : p)),
        { ...newProj, isActive: !!activateNow, stats: { totalEvents: 0, totalAttendees: 0, confirmedAttendees: 0, totalTasks: 0, completedTasks: 0, totalBudgetIncome: 0, totalBudgetExpense: 0, currentBudgetBalance: 0 } },
      ];
      offlineStorage.set(offlineStorage.KEYS.PROJECTS, updated);
      return updated;
    });

    if (activateNow) {
      setApiProjectId(tempId);
      setActiveProjectId(tempId);
      await offlineStorage.set(offlineStorage.KEYS.ACTIVE_PROJECT_ID, tempId);
    }

    try {
      if (!navigator.onLine || !getAuthToken()) throw new Error('Offline');
      const res = await api.createProject({
        projectData: { ...projectData, inviteCode: generatedCode },
        copyFromActive,
        activateNow,
      });
      if (activateNow) {
        setApiProjectId(res.project.id);
        setActiveProjectId(res.project.id);
      }
      bootstrapEtagRef.current = null;
      await loadData();
    } catch (err) {
      console.warn('Network unavailable, project queued to outbox:', err);
      await offlineSync.enqueueAction({
        description: `비전트립 프로젝트 생성: ${newProj.name}`,
        endpoint: '/api/projects',
        method: 'POST',
        body: { projectData: newProj, copyFromActive, activateNow },
        entityType: 'project',
      });
    }
  };

  const handleUpdateProject = async (id: string, updates: Partial<VisionTripProject>) => {
    setProjects((prev) => {
      const updated = prev.map((p) => (p.id === id ? ({ ...p, ...updates } as any) : p));
      offlineStorage.set(offlineStorage.KEYS.PROJECTS, updated);
      return updated;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.updateProject(id, updates);
      await loadData();
    } catch (err) {
      console.warn('Network unavailable, project update queued to outbox:', err);
      await offlineSync.enqueueAction({
        description: `프로젝트 정보 수정 (${id})`,
        endpoint: `/api/projects/${id}`,
        method: 'PUT',
        body: updates,
        entityType: 'project',
        entityId: id,
      });
    }
  };

  const handleDeleteProject = async (id: string) => {
    const remaining = projects.filter((p) => p.id !== id);
    const fallbackId = remaining.length > 0 ? remaining[0].id : '';
    setProjects(remaining);
    await offlineStorage.set(offlineStorage.KEYS.PROJECTS, remaining);
    if (activeProjectId === id && fallbackId) {
      setApiProjectId(fallbackId);
      setActiveProjectId(fallbackId);
      await offlineStorage.set(offlineStorage.KEYS.ACTIVE_PROJECT_ID, fallbackId);
    }

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const res = await api.deleteProject(id);
      setApiProjectId(res.newActiveId);
      setActiveProjectId(res.newActiveId);
      await loadData();
    } catch (err) {
      console.warn('Network unavailable, project deletion queued to outbox:', err);
      await offlineSync.enqueueAction({
        description: `프로젝트 삭제 (${id})`,
        endpoint: `/api/projects/${id}`,
        method: 'DELETE',
        entityType: 'project',
        entityId: id,
      });
    }
  };

  const handleDuplicateProject = async (id: string, customName?: string) => {
    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.duplicateProject(id, customName);
      await loadData();
    } catch (err) {
      console.warn('Network unavailable, project duplication deferred:', err);
      await offlineSync.enqueueAction({
        description: `프로젝트 복제 (${id})`,
        endpoint: `/api/projects/${id}/duplicate`,
        method: 'POST',
        body: { customName },
        entityType: 'project',
      });
    }
  };

  const handleResetData = async () => {
    const ok = await confirmDialog({
      title: '샘플 데이터 복원',
      message: '초기 비전트립 사역 샘플 데이터로 복원하시겠습니까? 현재 변경 사항이 초기화됩니다.',
      confirmLabel: '복원',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      setIsResetting(true);
      await api.resetData();
      await loadData();
      notify('초기 샘플 데이터로 복원되었습니다.', 'success');
    } catch (err) {
      console.error('Reset failed:', err);
      notify('초기화 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Event Handlers
  const handleSaveEvent = async (eventData: Partial<ScheduleEvent>, isNew?: boolean) => {
    if (eventData.id && !isNew) {
      setEvents((prev) => {
        const next = prev.map((e) => (e.id === eventData.id ? ({ ...e, ...eventData } as ScheduleEvent) : e));
        offlineStorage.set(offlineStorage.KEYS.EVENTS, next);
        return next;
      });
      try {
        if (!navigator.onLine) throw new Error('Offline');
        const updated = await api.updateEvent(eventData.id, eventData);
        setEvents((prev) => {
          const next = prev.map((e) => (e.id === updated.id ? updated : e));
          offlineStorage.set(offlineStorage.KEYS.EVENTS, next);
          return next;
        });
        api.getSummary().then(setSummary).catch(console.error);
        api.getAllProjectsCalendar().then((res) => setAllProjectsCalendar(res.projects)).catch(() => null);
        return updated;
      } catch (err) {
        console.warn('Network unavailable, queued event update to outbox:', err);
        await offlineSync.enqueueAction({
          description: `사역 일정 수정: ${eventData.title || eventData.id}`,
          endpoint: `/api/events/${eventData.id}`,
          method: 'PUT',
          body: eventData,
          entityType: 'event',
          entityId: eventData.id,
        });
        return { ...eventData } as ScheduleEvent;
      }
    } else {
      const tempId = eventData.id || `evt-offline-${Date.now()}`;
      const tempEvent = { ...eventData, id: tempId } as ScheduleEvent;
      setEvents((prev) => {
        const next = [...prev, tempEvent];
        offlineStorage.set(offlineStorage.KEYS.EVENTS, next);
        return next;
      });
      try {
        if (!navigator.onLine) throw new Error('Offline');
        const created = await api.createEvent(eventData);
        setEvents((prev) => {
          const next = prev.map((e) => (e.id === tempId ? created : e));
          offlineStorage.set(offlineStorage.KEYS.EVENTS, next);
          return next;
        });
        api.getSummary().then(setSummary).catch(console.error);
        api.getAllProjectsCalendar().then((res) => setAllProjectsCalendar(res.projects)).catch(() => null);
        return created;
      } catch (err) {
        console.warn('Network unavailable, queued event creation to outbox:', err);
        await offlineSync.enqueueAction({
          description: `사역 일정 등록: ${eventData.title || '새 일정'}`,
          endpoint: '/api/events',
          method: 'POST',
          body: eventData,
          entityType: 'event',
        });
        return tempEvent;
      }
    }
  };

  const handleDeleteEvent = async (id: string) => {
    setEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      offlineStorage.set(offlineStorage.KEYS.EVENTS, next);
      return next;
    });
    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteEvent(id);
      api.getSummary().then(setSummary).catch(console.error);
      api.getAllProjectsCalendar().then((res) => setAllProjectsCalendar(res.projects)).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued event deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `사역 일정 삭제 (${id})`,
        endpoint: `/api/events/${id}`,
        method: 'DELETE',
        entityType: 'event',
        entityId: id,
      });
    }
  };

  const handleReorderEvents = async (orderedIds: string[], date: string) => {
    setEvents((prev) => {
      const updated = prev.map((item) => {
        const idx = orderedIds.indexOf(item.id);
        if (idx !== -1) {
          return { ...item, order: idx };
        }
        return item;
      });
      return updated;
    });

    try {
      await api.reorderEvents(orderedIds, date);
    } catch (err) {
      console.error('Failed to save event order:', err);
      loadData();
    }
  };

  const handleResetEventsOrder = async (date: string) => {
    try {
      await api.resetEventsOrder(date);
      await loadData();
    } catch (err) {
      console.error('Failed to reset event order:', err);
    }
  };

  const handleBatchUpdateEvents = async (updatedList: ScheduleEvent[]) => {
    try {
      await api.batchUpdateEvents(updatedList);
      setEvents((prev) => {
        const map = new Map(updatedList.map((e) => [e.id, e]));
        return prev.map((e) => map.get(e.id) || e);
      });
      api.getSummary().then(setSummary).catch(console.error);
    } catch (err) {
      console.error('Failed batch update events:', err);
      loadData();
    }
  };

  const handleToggleArchiveEvent = async (id: string, isArchived: boolean) => {
    try {
      const updated = await api.toggleArchiveEvent(id, isArchived);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      api.getSummary().then(setSummary).catch(console.error);
    } catch (err) {
      console.error('Failed to toggle archive event:', err);
    }
  };

  const handleAutoCompletePastEvents = async (targetDate?: string, targetTime?: string): Promise<number> => {
    try {
      const res = await api.autoCompletePastEvents({ targetDate, targetTime });
      if (res.updatedEvents?.length > 0) {
        setEvents((prev) => {
          const map = new Map(res.updatedEvents.map((e) => [e.id, e]));
          return prev.map((e) => map.get(e.id) || e);
        });
        api.getSummary().then(setSummary).catch(console.error);
      }
      return res.count;
    } catch (err) {
      console.error('Failed to auto-complete past events:', err);
      return 0;
    }
  };

  const handleArchivePastEvents = async (params?: { targetDate?: string; targetTime?: string; onlyCompleted?: boolean }): Promise<number> => {
    try {
      const res = await api.archivePastEvents(params);
      if (res.updatedEvents?.length > 0) {
        setEvents((prev) => {
          const map = new Map(res.updatedEvents.map((e) => [e.id, e]));
          return prev.map((e) => map.get(e.id) || e);
        });
        api.getSummary().then(setSummary).catch(console.error);
      }
      return res.count;
    } catch (err) {
      console.error('Failed to archive past events:', err);
      return 0;
    }
  };

  // Attendee Handlers
  const handleAddAttendee = async (data: Partial<Attendee>) => {
    const tempId = data.id || `att-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      name: data.name || '',
      role: data.role || '팀원/청년',
      status: data.status || '참여확정',
      phone: data.phone || '',
      email: data.email || '',
      organization: data.organization || '',
      ...data,
    } as Attendee;

    setAttendees((prev) => {
      const next = [...prev, tempItem];
      offlineStorage.set(offlineStorage.KEYS.ATTENDEES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createAttendee(data);
      setAttendees((prev) => {
        const next = prev.map((a) => (a.id === tempId ? created : a));
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued attendee creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 팀원 추가: ${data.name || '새 팀원'}`,
        endpoint: '/api/attendees',
        method: 'POST',
        body: data,
        entityType: 'attendee',
      });
    }
  };

  const handleUpdateAttendee = async (id: string, data: Partial<Attendee>) => {
    setAttendees((prev) => {
      const next = prev.map((a) => (a.id === id ? ({ ...a, ...data } as Attendee) : a));
      offlineStorage.set(offlineStorage.KEYS.ATTENDEES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateAttendee(id, data);
      setAttendees((prev) => {
        const next = prev.map((a) => (a.id === id ? updated : a));
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued attendee update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 팀원 수정: ${data.name || id}`,
        endpoint: `/api/attendees/${id}`,
        method: 'PUT',
        body: data,
        entityType: 'attendee',
        entityId: id,
      });
    }
  };

  const handleDeleteAttendee = async (id: string) => {
    setAttendees((prev) => {
      const next = prev.filter((a) => a.id !== id);
      offlineStorage.set(offlineStorage.KEYS.ATTENDEES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteAttendee(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued attendee deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 팀원 삭제 (${id})`,
        endpoint: `/api/attendees/${id}`,
        method: 'DELETE',
        entityType: 'attendee',
        entityId: id,
      });
    }
  };

  // Accommodation Handlers
  const handleAddAccommodation = async (data: Partial<Accommodation>) => {
    const tempId = data.id || `acc-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      name: data.name || '새 숙소',
      address: data.address || '',
      capacity: data.capacity || 2,
      ...data,
    } as Accommodation;

    setAccommodations((prev) => {
      const next = [...prev, tempItem];
      offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createAccommodation(data);
      setAccommodations((prev) => {
        const next = prev.map((a) => (a.id === tempId ? created : a));
        offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued accommodation creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `숙소 등록: ${data.name || '새 숙소'}`,
        endpoint: '/api/accommodations',
        method: 'POST',
        body: data,
        entityType: 'accommodation',
      });
    }
  };

  const handleUpdateAccommodation = async (id: string, data: Partial<Accommodation>) => {
    setAccommodations((prev) => {
      const next = prev.map((a) => (a.id === id ? ({ ...a, ...data } as Accommodation) : a));
      offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateAccommodation(id, data);
      setAccommodations((prev) => {
        const next = prev.map((a) => (a.id === id ? updated : a));
        offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued accommodation update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `숙소 수정: ${data.name || id}`,
        endpoint: `/api/accommodations/${id}`,
        method: 'PUT',
        body: data,
        entityType: 'accommodation',
        entityId: id,
      });
    }
  };

  const handleDeleteAccommodation = async (id: string) => {
    setAccommodations((prev) => {
      const next = prev.filter((a) => a.id !== id);
      offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteAccommodation(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued accommodation deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `숙소 삭제 (${id})`,
        endpoint: `/api/accommodations/${id}`,
        method: 'DELETE',
        entityType: 'accommodation',
        entityId: id,
      });
    }
  };

  // Vehicle Handlers
  const handleAddVehicle = async (data: Partial<Vehicle>) => {
    const tempId = data.id || `veh-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      name: data.name || '차량',
      model: data.model || '차량',
      licensePlate: data.licensePlate || '',
      capacity: data.capacity || 4,
      type: data.type || '기타',
      driverName: data.driverName || '',
      driverContact: data.driverContact || '',
      assignedAttendeeIds: data.assignedAttendeeIds || [],
      status: data.status || '대기중',
      ...data,
    } as Vehicle;

    setVehicles((prev) => {
      const next = [...prev, tempItem];
      offlineStorage.set(offlineStorage.KEYS.VEHICLES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createVehicle(data);
      setVehicles((prev) => {
        const next = prev.map((v) => (v.id === tempId ? created : v));
        offlineStorage.set(offlineStorage.KEYS.VEHICLES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
      return created;
    } catch (err) {
      console.warn('Network unavailable, queued vehicle creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `수송 차량 등록: ${data.model || '차량'}`,
        endpoint: '/api/vehicles',
        method: 'POST',
        body: data,
        entityType: 'vehicle',
      });
      return tempItem;
    }
  };

  const handleUpdateVehicle = async (id: string, data: Partial<Vehicle>) => {
    setVehicles((prev) => {
      const next = prev.map((v) => (v.id === id ? ({ ...v, ...data } as Vehicle) : v));
      offlineStorage.set(offlineStorage.KEYS.VEHICLES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateVehicle(id, data);
      setVehicles((prev) => {
        const next = prev.map((v) => (v.id === id ? updated : v));
        offlineStorage.set(offlineStorage.KEYS.VEHICLES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
      return updated;
    } catch (err) {
      console.warn('Network unavailable, queued vehicle update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `수송 차량 수정: ${data.model || id}`,
        endpoint: `/api/vehicles/${id}`,
        method: 'PUT',
        body: data,
        entityType: 'vehicle',
        entityId: id,
      });
      return { id, ...data } as Vehicle;
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    setVehicles((prev) => {
      const next = prev.filter((v) => v.id !== id);
      offlineStorage.set(offlineStorage.KEYS.VEHICLES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteVehicle(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued vehicle deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `수송 차량 삭제 (${id})`,
        endpoint: `/api/vehicles/${id}`,
        method: 'DELETE',
        entityType: 'vehicle',
        entityId: id,
      });
    }
  };

  // Venue Handlers
  const handleAddVenue = async (data: Partial<Venue>) => {
    const tempId = data.id || `ven-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      name: data.name || '새 사역지',
      facilityType: data.facilityType || '선교센터',
      capacity: data.capacity || 50,
      address: data.address || '',
      managerName: data.managerName || '',
      managerContact: data.managerContact || '',
      equipment: data.equipment || [],
      rentalFee: data.rentalFee || 0,
      status: data.status || '사역확정',
      ...data,
    } as Venue;

    setVenues((prev) => {
      const next = [...prev, tempItem];
      offlineStorage.set(offlineStorage.KEYS.VENUES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createVenue(data);
      setVenues((prev) => {
        const next = prev.map((v) => (v.id === tempId ? created : v));
        offlineStorage.set(offlineStorage.KEYS.VENUES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued venue creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `사역지 등록: ${data.name || '새 사역지'}`,
        endpoint: '/api/venues',
        method: 'POST',
        body: data,
        entityType: 'venue',
      });
    }
  };

  const handleUpdateVenue = async (id: string, data: Partial<Venue>) => {
    setVenues((prev) => {
      const next = prev.map((v) => (v.id === id ? ({ ...v, ...data } as Venue) : v));
      offlineStorage.set(offlineStorage.KEYS.VENUES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateVenue(id, data);
      setVenues((prev) => {
        const next = prev.map((v) => (v.id === id ? updated : v));
        offlineStorage.set(offlineStorage.KEYS.VENUES, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued venue update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `사역지 수정: ${data.name || id}`,
        endpoint: `/api/venues/${id}`,
        method: 'PUT',
        body: data,
        entityType: 'venue',
        entityId: id,
      });
    }
  };

  const handleDeleteVenue = async (id: string) => {
    setVenues((prev) => {
      const next = prev.filter((v) => v.id !== id);
      offlineStorage.set(offlineStorage.KEYS.VENUES, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteVenue(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued venue deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `사역지 삭제 (${id})`,
        endpoint: `/api/venues/${id}`,
        method: 'DELETE',
        entityType: 'venue',
        entityId: id,
      });
    }
  };

  // Vendor Handlers
  const handleAddVendor = async (data: Partial<Vendor>) => {
    const tempId = data.id || `vnd-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      name: data.name || '협력 선교사/동역자',
      category: data.category || '파송선교사',
      contactPerson: data.contactPerson || '',
      phone: data.phone || '',
      email: data.email || '',
      contractStatus: data.contractStatus || '사역협력확정',
      contractAmount: data.contractAmount || 0,
      deliverables: data.deliverables || '',
      ...data,
    } as Vendor;

    setVendors((prev) => {
      const next = [...prev, tempItem];
      offlineStorage.set(offlineStorage.KEYS.VENDORS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createVendor(data);
      setVendors((prev) => {
        const next = prev.map((v) => (v.id === tempId ? created : v));
        offlineStorage.set(offlineStorage.KEYS.VENDORS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued vendor creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `협력 선교사 등록: ${data.name || '새 동역자'}`,
        endpoint: '/api/vendors',
        method: 'POST',
        body: data,
        entityType: 'vendor',
      });
    }
  };

  const handleUpdateVendor = async (id: string, data: Partial<Vendor>) => {
    setVendors((prev) => {
      const next = prev.map((v) => (v.id === id ? ({ ...v, ...data } as Vendor) : v));
      offlineStorage.set(offlineStorage.KEYS.VENDORS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateVendor(id, data);
      setVendors((prev) => {
        const next = prev.map((v) => (v.id === id ? updated : v));
        offlineStorage.set(offlineStorage.KEYS.VENDORS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued vendor update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `협력 선교사 수정: ${data.name || id}`,
        endpoint: `/api/vendors/${id}`,
        method: 'PUT',
        body: data,
        entityType: 'vendor',
        entityId: id,
      });
    }
  };

  const handleDeleteVendor = async (id: string) => {
    setVendors((prev) => {
      const next = prev.filter((v) => v.id !== id);
      offlineStorage.set(offlineStorage.KEYS.VENDORS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteVendor(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued vendor deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `협력 선교사 삭제 (${id})`,
        endpoint: `/api/vendors/${id}`,
        method: 'DELETE',
        entityType: 'vendor',
        entityId: id,
      });
    }
  };

  // Task Handlers
  const handleAddTask = async (taskData: Partial<Task>) => {
    const tempId = taskData.id || `task-offline-${Date.now()}`;
    const tempTask: Task = {
      id: tempId,
      title: taskData.title || '새 준비 과제',
      category: taskData.category || '영적훈련/기도',
      priority: taskData.priority || '보통',
      status: taskData.status || '대기',
      dueDate: taskData.dueDate || '2026-09-01',
      assignee: taskData.assignee || '미정',
      description: taskData.description || '',
      createdAt: new Date().toISOString(),
      ...taskData,
    };

    setTasks((prev) => {
      const next = [tempTask, ...prev];
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createTask(taskData);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === tempId ? created : t));
        offlineStorage.set(offlineStorage.KEYS.TASKS, next);
        return next;
      });
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 등록: ${taskData.title || '새 할 일'}`,
        endpoint: '/api/tasks',
        method: 'POST',
        body: taskData,
        entityType: 'task',
      });
    }
  };

  const handleUpdateTask = async (id: string, taskData: Partial<Task>) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? ({ ...t, ...taskData } as Task) : t));
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateTask(id, taskData);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? updated : t));
        offlineStorage.set(offlineStorage.KEYS.TASKS, next);
        return next;
      });
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 수정: ${taskData.title || id}`,
        endpoint: `/api/tasks/${id}`,
        method: 'PUT',
        body: taskData,
        entityType: 'task',
        entityId: id,
      });
    }
  };

  const handleToggleTask = async (id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === '완료' ? ('진행중' as const) : ('완료' as const) }
          : t
      );
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.toggleTaskStatus(id);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? updated : t));
        offlineStorage.set(offlineStorage.KEYS.TASKS, next);
        return next;
      });
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task toggle to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 토글 (${id})`,
        endpoint: `/api/tasks/${id}/toggle`,
        method: 'PUT',
        entityType: 'task',
        entityId: id,
      });
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== id);
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteTask(id);
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 삭제 (${id})`,
        endpoint: `/api/tasks/${id}`,
        method: 'DELETE',
        entityType: 'task',
        entityId: id,
      });
    }
  };

  // Budget Handlers
  const handleAddBudget = async (itemData: Partial<BudgetItem>) => {
    const tempId = itemData.id || `bgt-offline-${Date.now()}`;
    const tempItem = {
      id: tempId,
      date: itemData.date || new Date().toISOString().slice(0, 10),
      description: itemData.description || '내역 미입력',
      income: Number(itemData.income) || 0,
      expense: Number(itemData.expense) || 0,
      category: itemData.category || '현지사역비',
      remarks: itemData.remarks || '',
      createdAt: new Date().toISOString(),
      ...itemData,
    } as BudgetItem;

    setBudget((prev) => {
      const next = [tempItem, ...prev];
      offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createBudgetItem(itemData);
      setBudget((prev) => {
        const next = prev.map((b) => (b.id === tempId ? created : b));
        offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued budget item to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 재정 기입: ${itemData.description || '재정 항목'}`,
        endpoint: '/api/budget',
        method: 'POST',
        body: itemData,
        entityType: 'budget',
      });
    }
  };

  const handleUpdateBudget = async (id: string, itemData: Partial<BudgetItem>) => {
    setBudget((prev) => {
      const next = prev.map((b) => (b.id === id ? ({ ...b, ...itemData } as BudgetItem) : b));
      offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateBudgetItem(id, itemData);
      setBudget((prev) => {
        const next = prev.map((b) => (b.id === id ? updated : b));
        offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued budget update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 재정 수정: ${itemData.description || id}`,
        endpoint: `/api/budget/${id}`,
        method: 'PUT',
        body: itemData,
        entityType: 'budget',
        entityId: id,
      });
    }
  };

  const handleDeleteBudget = async (id: string) => {
    setBudget((prev) => {
      const next = prev.filter((b) => b.id !== id);
      offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteBudgetItem(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued budget deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 재정 항목 삭제 (${id})`,
        endpoint: `/api/budget/${id}`,
        method: 'DELETE',
        entityType: 'budget',
        entityId: id,
      });
    }
  };

  const handleBatchImportBudget = async (items: Partial<BudgetItem>[], replaceAll = false) => {
    const timestamp = Date.now();
    const importedItems: BudgetItem[] = items.map((it, idx) => ({
      id: it.id || `bgt-import-${timestamp}-${idx}`,
      date: it.date || new Date().toISOString().slice(0, 10),
      description: it.description || '가져온 항목',
      income: Number(it.income) || 0,
      expense: Number(it.expense) || 0,
      category: it.category || '현지사역비',
      remarks: it.remarks || '',
      createdAt: new Date().toISOString(),
      ...it,
    }));

    setBudget((prev) => {
      const next = replaceAll ? importedItems : [...importedItems, ...prev];
      offlineStorage.set(offlineStorage.KEYS.BUDGET, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const res = await api.batchImportBudget(items, replaceAll);
      if (res.items) {
        setBudget(res.items);
        offlineStorage.set(offlineStorage.KEYS.BUDGET, res.items);
      }
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued budget batch import to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 재정 일괄 가져오기 (${items.length}건)`,
        endpoint: '/api/budget/batch',
        method: 'POST',
        body: { items, replaceAll },
        entityType: 'budget',
      });
    }
  };

  // Document Handlers
  const handleAddDocument = async (docData: Partial<OfficialDocument>) => {
    const tempId = docData.id || `doc-offline-${Date.now()}`;
    const tempDoc = {
      id: tempId,
      docNumber: docData.docNumber || `VT-${new Date().getFullYear()}-OFFLINE`,
      title: docData.title || '새 선교 공문',
      category: docData.category || '비자/입국서류',
      targetType: docData.targetType || '현지교회/사역지',
      senderName: docData.senderName || '선교위원회',
      senderContact: docData.senderContact || '',
      recipientName: docData.recipientName || '현지사역지',
      recipientEmail: docData.recipientEmail || '',
      dispatchDate: docData.dispatchDate || new Date().toISOString().slice(0, 10),
      content: docData.content || '',
      createdAt: new Date().toISOString(),
      status: '초안',
      attachments: docData.attachments || [],
      ...docData,
    } as OfficialDocument;

    setDocuments((prev) => {
      const next = [tempDoc, ...prev];
      offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createDocument(docData);
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === tempId ? created : d));
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
      return created;
    } catch (err) {
      console.warn('Network unavailable, queued document creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 공문 등록: ${docData.title || '새 공문'}`,
        endpoint: '/api/documents',
        method: 'POST',
        body: docData,
        entityType: 'document',
      });
      return tempDoc;
    }
  };

  const handleUpdateDocument = async (id: string, docData: Partial<OfficialDocument>) => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === id ? ({ ...d, ...docData } as OfficialDocument) : d));
      offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateDocument(id, docData);
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === id ? updated : d));
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
      return updated;
    } catch (err) {
      console.warn('Network unavailable, queued document update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 공문 수정: ${docData.title || id}`,
        endpoint: `/api/documents/${id}`,
        method: 'PUT',
        body: docData,
        entityType: 'document',
        entityId: id,
      });
      return { id, ...docData } as OfficialDocument;
    }
  };

  const handleDeleteDocument = async (id: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      await api.deleteDocument(id);
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued document deletion to outbox:', err);
      await offlineSync.enqueueAction({
        description: `선교 공문 삭제 (${id})`,
        endpoint: `/api/documents/${id}`,
        method: 'DELETE',
        entityType: 'document',
        entityId: id,
      });
    }
  };

  const handleSendDocumentEmail = async (
    id: string,
    payload: {
      toEmail: string;
      ccEmail?: string;
      subject?: string;
      customMessage?: string;
      attachSchedule?: boolean;
      attachAttendees?: boolean;
    }
  ) => {
    try {
      const result = await api.sendDocumentEmail(id, payload);
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === id ? result.document : d));
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
      return result;
    } catch (err) {
      console.warn('Email dispatch requires online connection:', err);
      throw err;
    }
  };

  const handleMarkDocumentChannel = async (id: string, channel: 'whatsapp' | 'kakaotalk') => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, status: '발송완료' as const } : d));
      offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const result = await api.markDocumentChannel(id, channel);
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === id ? result.document : d));
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, next);
        return next;
      });
      api.getSummary().then(setSummary).catch(() => null);
    } catch (err) {
      console.warn('Network unavailable, queued channel mark to outbox:', err);
      await offlineSync.enqueueAction({
        description: `공문 발송 채널 기록: ${channel} (${id})`,
        endpoint: `/api/documents/${id}/channel`,
        method: 'POST',
        body: { channel },
        entityType: 'document',
        entityId: id,
      });
    }
  };

  return {
    // Datasets
    projects: Array.isArray(projects) && projects.length > 0 ? projects : fallbackProjects.map((p) => ({
      ...p,
      isActive: p.id === (activeProjectId || 'project-cebu-2026'),
      stats: { totalEvents: 0, totalAttendees: 0, confirmedAttendees: 0, totalTasks: 0, completedTasks: 0, totalBudgetIncome: 0, totalBudgetExpense: 0, currentBudgetBalance: 0 },
    })),
    allProjectsCalendar: Array.isArray(allProjectsCalendar) ? allProjectsCalendar : [],
    projectMemberships: Array.isArray(projectMemberships) ? projectMemberships : [],
    activeProjectId: activeProjectId || 'project-cebu-2026',
    events: Array.isArray(events) ? events : [],
    documents: Array.isArray(documents) ? documents : [],
    attendees: Array.isArray(attendees) ? attendees : [],
    accommodations: Array.isArray(accommodations) ? accommodations : [],
    vehicles: Array.isArray(vehicles) ? vehicles : [],
    venues: Array.isArray(venues) ? venues : [],
    vendors: Array.isArray(vendors) ? vendors : [],
    tasks: Array.isArray(tasks) ? tasks : [],
    budget: Array.isArray(budget) ? budget : [],
    summary,
    // Status
    loading,
    isResetting,
    serverStatus,
    offlineSync,
    // Actions
    loadData,
    fetchTabData,
    handleResetData,
    // Project & Membership Actions
    handleActivateProject,
    handleJoinProjectByInviteCode,
    handleUpdateProjectMembership,
    handleRemoveProjectMembership,
    handleCreateProject,
    handleUpdateProject,
    handleDeleteProject,
    handleDuplicateProject,
    // Event Actions
    handleSaveEvent,
    handleDeleteEvent,
    handleReorderEvents,
    handleResetEventsOrder,
    handleBatchUpdateEvents,
    handleToggleArchiveEvent,
    handleAutoCompletePastEvents,
    handleArchivePastEvents,
    // Attendee Actions
    handleAddAttendee,
    handleUpdateAttendee,
    handleDeleteAttendee,
    // Accommodation Actions
    handleAddAccommodation,
    handleUpdateAccommodation,
    handleDeleteAccommodation,
    // Vehicle Actions
    handleAddVehicle,
    handleUpdateVehicle,
    handleDeleteVehicle,
    // Venue Actions
    handleAddVenue,
    handleUpdateVenue,
    handleDeleteVenue,
    // Vendor Actions
    handleAddVendor,
    handleUpdateVendor,
    handleDeleteVendor,
    // Task Actions
    handleAddTask,
    handleUpdateTask,
    handleToggleTask,
    handleDeleteTask,
    // Budget Actions
    handleAddBudget,
    handleUpdateBudget,
    handleDeleteBudget,
    handleBatchImportBudget,
    // Document Actions
    handleAddDocument,
    handleUpdateDocument,
    handleDeleteDocument,
    handleSendDocumentEmail,
    handleMarkDocumentChannel,
  };
}
