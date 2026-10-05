import { useState, useEffect, useCallback, useRef } from 'react';
import { api, DashboardSummary, ProjectWithStats } from './services/api';
import { offlineStorage } from './services/offlineStorage';
import { useOfflineSync } from './hooks/useOfflineSync';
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
  UserRole,
  UserPermissions,
} from './types';
import { Header } from './components/Header';
import { SummaryBar } from './components/SummaryBar';
import { ProjectsView } from './components/ProjectsView';
import { MyPageView } from './components/MyPageView';
import { ScheduleView } from './components/ScheduleView';
import { DocumentsView } from './components/DocumentsView';
import { AttendeesView } from './components/AttendeesView';
import { AccommodationsView } from './components/AccommodationsView';
import { VehiclesView } from './components/VehiclesView';
import { VenuesView } from './components/VenuesView';
import { VendorsView } from './components/VendorsView';
import { TasksView } from './components/TasksView';
import { BudgetView } from './components/BudgetView';
import { MobileConciergeView } from './components/mobile/MobileConciergeView';
import { LoginView } from './components/auth/LoginView';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';
import { ProjectSelectorModal } from './components/ProjectSelectorModal';
import { LoginModal } from './components/LoginModal';
import { SuperAdminRegisterModal } from './components/SuperAdminRegisterModal';
import { PermissionsManageModal } from './components/PermissionsManageModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<MainTabType>('schedule');
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('project-bali-2026');
  const [isProjectSelectorOpen, setIsProjectSelectorOpen] = useState(false);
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

  // Mobile / Desktop adaptive view mode
  const [isMobileScreen, setIsMobileScreen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth <= 768;
    }
    return false;
  });
  const [viewModeOverride, setViewModeOverride] = useState<'mobile' | 'desktop' | null>(null);
  const [isGuestMode, setIsGuestMode] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileMode =
    viewModeOverride === 'mobile' ||
    (viewModeOverride !== 'desktop' && isMobileScreen);

  // Global unsaved changes state across tab switching
  const [isDirty, setIsDirty] = useState(false);
  const saveFnRef = useRef<(() => Promise<void> | void) | null>(null);
  const [pendingTab, setPendingTab] = useState<MainTabType | null>(null);
  const tabFetchTimestampRef = useRef<Record<string, number>>({});

  const handleDirtyChange = useCallback((dirty: boolean, saveFn?: () => Promise<void> | void) => {
    saveFnRef.current = dirty && saveFn ? saveFn : null;
    setIsDirty((prev) => (prev !== dirty ? dirty : prev));
  }, []);

  // Granular On-Demand Fetcher for specific tab domain
  const fetchTabData = useCallback(async (tab: MainTabType) => {
    if (!navigator.onLine) return;
    const now = Date.now();
    const lastFetch = tabFetchTimestampRef.current[tab] || 0;
    // Debounce/TTL 25 seconds per tab domain
    if (now - lastFetch < 25000) return;
    tabFetchTimestampRef.current[tab] = now;

    try {
      if (tab === 'documents') {
        const docs = await api.getDocuments();
        setDocuments(docs);
        offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, docs);
      } else if (tab === 'budget') {
        const bgts = await api.getBudget();
        setBudget(bgts);
        offlineStorage.set(offlineStorage.KEYS.BUDGET, bgts);
      } else if (tab === 'attendees') {
        const atts = await api.getAttendees();
        setAttendees(atts);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, atts);
      } else if (tab === 'accommodations') {
        const [accs, atts] = await Promise.all([api.getAccommodations(), api.getAttendees()]);
        setAccommodations(accs);
        setAttendees(atts);
        offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, accs);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, atts);
      } else if (tab === 'vehicles') {
        const [vehs, atts] = await Promise.all([api.getVehicles(), api.getAttendees()]);
        setVehicles(vehs);
        setAttendees(atts);
        offlineStorage.set(offlineStorage.KEYS.VEHICLES, vehs);
        offlineStorage.set(offlineStorage.KEYS.ATTENDEES, atts);
      } else if (tab === 'venues') {
        const vens = await api.getVenues();
        setVenues(vens);
        offlineStorage.set(offlineStorage.KEYS.VENUES, vens);
      } else if (tab === 'vendors') {
        const vnds = await api.getVendors();
        setVendors(vnds);
        offlineStorage.set(offlineStorage.KEYS.VENDORS, vnds);
      } else if (tab === 'tasks') {
        const tsks = await api.getTasks();
        setTasks(tsks);
        offlineStorage.set(offlineStorage.KEYS.TASKS, tsks);
      } else if (tab === 'schedule') {
        const evts = await api.getEvents();
        setEvents(evts);
        offlineStorage.set(offlineStorage.KEYS.EVENTS, evts);
      }
    } catch (err) {
      console.warn(`[On-Demand Fetch] Domain load deferred for tab '${tab}':`, err);
    }
  }, []);

  const handleTabChange = (targetTab: MainTabType) => {
    if (targetTab === currentTab) return;
    if (isDirty) {
      setPendingTab(targetTab);
    } else {
      setCurrentTab(targetTab);
      fetchTabData(targetTab);
    }
  };

  // 2-Tier Decoupled Resilient Data Loader
  const loadData = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setServerStatus('connecting');

      // TIER 1: Core Essential Datasets (Projects, UserMe, Events, Summary)
      const [projData, evts, sum, userMe, usersData] = await Promise.all([
        api.getProjects(),
        api.getEvents(),
        api.getSummary(),
        api.getCurrentUser().catch(() => null),
        api.getUsers().catch(() => ({ users: [] })),
      ]);

      setProjects(projData.projects);
      setActiveProjectId(projData.activeProjectId);
      setEvents(evts);
      setSummary(sum);
      if (userMe?.user) setCurrentUser(userMe.user);
      if (usersData?.users) setAllUsers(usersData.users);

      setServerStatus('connected');
      // Unblock UI immediately after Tier 1 completes (high speed TTI)
      setLoading(false);

      // Save Tier 1 to offline storage
      await offlineStorage.saveAllData({
        projects: projData.projects,
        activeProjectId: projData.activeProjectId,
        events: evts,
        summary: sum,
        currentUser: userMe?.user,
        allUsers: usersData?.users,
      });

      // TIER 2: Secondary Domains (Non-blocking background fetch)
      // On mobile devices, prioritize tasks & logistics, defer documents & budget
      const secondaryFetches = [
        api.getTasks().then((tsks) => {
          setTasks(tsks);
          offlineStorage.set(offlineStorage.KEYS.TASKS, tsks);
        }),
        api.getAttendees().then((atts) => {
          setAttendees(atts);
          offlineStorage.set(offlineStorage.KEYS.ATTENDEES, atts);
        }),
        api.getAccommodations().then((accs) => {
          setAccommodations(accs);
          offlineStorage.set(offlineStorage.KEYS.ACCOMMODATIONS, accs);
        }),
        api.getVehicles().then((vehs) => {
          setVehicles(vehs);
          offlineStorage.set(offlineStorage.KEYS.VEHICLES, vehs);
        }),
        api.getVenues().then((vens) => {
          setVenues(vens);
          offlineStorage.set(offlineStorage.KEYS.VENUES, vens);
        }),
        api.getVendors().then((vnds) => {
          setVendors(vnds);
          offlineStorage.set(offlineStorage.KEYS.VENDORS, vnds);
        }),
      ];

      // Only fetch heavy administrative datasets (Documents & Budget) if on desktop or explicitly needed
      if (!isMobileScreen) {
        secondaryFetches.push(
          api.getDocuments().then((docs) => {
            setDocuments(docs);
            offlineStorage.set(offlineStorage.KEYS.DOCUMENTS, docs);
          }),
          api.getBudget().then((bgts) => {
            setBudget(bgts);
            offlineStorage.set(offlineStorage.KEYS.BUDGET, bgts);
          })
        );
      }

      await Promise.allSettled(secondaryFetches);
    } catch (err) {
      console.warn('[Offline Mode] Operating with local cached data:', err);
      setServerStatus('error');
    } finally {
      setLoading(false);
    }
  }, [isMobileScreen]);

  const offlineSync = useOfflineSync(async () => {
    await loadData(false);
  });

  // Hydrate immediately from offline storage in 0ms on initial mount
  useEffect(() => {
    let mounted = true;
    async function initFromCache() {
      try {
        const cached = await offlineStorage.loadAllData();
        if (!mounted) return;
        if (cached.projects && cached.projects.length > 0) {
          setProjects(cached.projects);
          if (cached.activeProjectId) setActiveProjectId(cached.activeProjectId);
          if (cached.events) setEvents(cached.events);
          if (cached.documents) setDocuments(cached.documents);
          if (cached.attendees) setAttendees(cached.attendees);
          if (cached.accommodations) setAccommodations(cached.accommodations);
          if (cached.vehicles) setVehicles(cached.vehicles);
          if (cached.venues) setVenues(cached.venues);
          if (cached.vendors) setVendors(cached.vendors);
          if (cached.tasks) setTasks(cached.tasks);
          if (cached.budget) setBudget(cached.budget);
          if (cached.summary) setSummary(cached.summary);
          if (cached.currentUser) setCurrentUser(cached.currentUser);
          if (cached.allUsers) setAllUsers(cached.allUsers);
          setLoading(false);
        }
      } catch (err) {
        console.warn('Failed to load local offline cache:', err);
      }
      // Revalidate from backend in background without full blocking spinner
      loadData(false);
    }

    initFromCache();
    return () => {
      mounted = false;
    };
  }, [loadData]);

  // Auth & Permissions Handlers
  const handleLogin = async (identifier: string, password?: string) => {
    const res = await api.login(identifier, password);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    if (res.user.role === 'TEAM_MEMBER') {
      setViewModeOverride('mobile');
    } else if (!isMobileScreen) {
      setViewModeOverride('desktop');
    }
    await loadData();
  };

  const handleFastSwitch = async (userId: string) => {
    const res = await api.switchUser(userId);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    if (res.user.role === 'TEAM_MEMBER') {
      setViewModeOverride('mobile');
    } else if (!isMobileScreen) {
      setViewModeOverride('desktop');
    }
    await loadData();
  };

  const handleRegisterSuperAdmin = async (data: Partial<UserAccount>) => {
    const res = await api.registerSuperAdmin(data);
    setCurrentUser(res.user);
    setIsGuestMode(false);
    await loadData();
  };

  const handleUpdatePermissions = async (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>
  ) => {
    await api.updateUserPermissions(userId, role, permissions);
    await loadData();
  };

  const handleUpdateProfile = async (updates: Partial<UserAccount>) => {
    if (!currentUser) return;
    const res = await api.updateUserProfile(currentUser.id, updates);
    setCurrentUser(res.user);
    await loadData();
  };

  const handleResetPin = async (userId: string) => {
    await api.resetUserPin(userId);
    await loadData();
  };

  const handleLogout = async () => {
    try {
      await api.logout().catch(() => null);
    } finally {
      setCurrentUser(null);
      setIsGuestMode(false);
      setViewModeOverride(null);
      await offlineStorage.delete(offlineStorage.KEYS.CURRENT_USER);
    }
  };

  // Project Management Handlers
  const handleActivateProject = async (id: string) => {
    try {
      setServerStatus('connecting');
      const res = await api.activateProject(id);
      setActiveProjectId(res.activeProjectId);
      await loadData();
    } catch (err) {
      console.error('Failed to activate project:', err);
      alert('프로젝트 전환 중 오류가 발생했습니다.');
    }
  };

  const handleCreateProject = async (
    projectData: Partial<VisionTripProject>,
    copyFromActive?: boolean,
    activateNow?: boolean
  ) => {
    try {
      const res = await api.createProject({ projectData, copyFromActive, activateNow });
      if (activateNow) {
        setActiveProjectId(res.project.id);
      }
      await loadData();
    } catch (err) {
      console.error('Failed to create project:', err);
      throw err;
    }
  };

  const handleUpdateProject = async (id: string, updates: Partial<VisionTripProject>) => {
    try {
      await api.updateProject(id, updates);
      await loadData();
    } catch (err) {
      console.error('Failed to update project:', err);
      throw err;
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await api.deleteProject(id);
      setActiveProjectId(res.newActiveId);
      await loadData();
    } catch (err) {
      console.error('Failed to delete project:', err);
      alert('프로젝트 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleDuplicateProject = async (id: string, customName?: string) => {
    try {
      await api.duplicateProject(id, customName);
      await loadData();
    } catch (err) {
      console.error('Failed to duplicate project:', err);
      alert('프로젝트 복제 중 오류가 발생했습니다.');
    }
  };

  // Reset data to seed
  const handleResetData = async () => {
    if (!confirm('초기 비전트립 사역 샘플 데이터로 복원하시겠습니까?')) return;
    try {
      setIsResetting(true);
      await api.resetData();
      await loadData();
    } catch (err) {
      console.error('Reset failed:', err);
      alert('초기화 중 오류가 발생했습니다.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleSaveEvent = async (eventData: Partial<ScheduleEvent>, isNew?: boolean) => {
    if (eventData.id && !isNew) {
      // Optimistic update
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
    // Optimistic local state update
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

  // Attendee handlers
  const handleAddAttendee = async (data: Partial<Attendee>) => {
    const created = await api.createAttendee(data);
    setAttendees((prev) => [...prev, created]);
    loadData();
  };

  const handleUpdateAttendee = async (id: string, data: Partial<Attendee>) => {
    const updated = await api.updateAttendee(id, data);
    setAttendees((prev) => prev.map((a) => (a.id === id ? updated : a)));
    loadData();
  };

  const handleDeleteAttendee = async (id: string) => {
    if (!confirm('이 참석자를 삭제하시겠습니까?')) return;
    await api.deleteAttendee(id);
    setAttendees((prev) => prev.filter((a) => a.id !== id));
    loadData();
  };

  // Accommodation handlers
  const handleAddAccommodation = async (data: Partial<Accommodation>) => {
    const created = await api.createAccommodation(data);
    setAccommodations((prev) => [...prev, created]);
    loadData();
  };

  const handleUpdateAccommodation = async (id: string, data: Partial<Accommodation>) => {
    const updated = await api.updateAccommodation(id, data);
    setAccommodations((prev) => prev.map((a) => (a.id === id ? updated : a)));
    loadData();
  };

  const handleDeleteAccommodation = async (id: string) => {
    if (!confirm('이 숙소/객실을 삭제하시겠습니까?')) return;
    await api.deleteAccommodation(id);
    setAccommodations((prev) => prev.filter((a) => a.id !== id));
    loadData();
  };

  // Vehicle handlers
  const handleAddVehicle = async (data: Partial<Vehicle>) => {
    const created = await api.createVehicle(data);
    setVehicles((prev) => [...prev, created]);
    loadData();
    return created;
  };

  const handleUpdateVehicle = async (id: string, data: Partial<Vehicle>) => {
    const updated = await api.updateVehicle(id, data);
    setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
    loadData();
    return updated;
  };

  const handleDeleteVehicle = async (id: string) => {
    await api.deleteVehicle(id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    loadData();
  };

  // Venue handlers
  const handleAddVenue = async (data: Partial<Venue>) => {
    const created = await api.createVenue(data);
    setVenues((prev) => [...prev, created]);
    loadData();
  };

  const handleUpdateVenue = async (id: string, data: Partial<Venue>) => {
    const updated = await api.updateVenue(id, data);
    setVenues((prev) => prev.map((v) => (v.id === id ? updated : v)));
    loadData();
  };

  const handleDeleteVenue = async (id: string) => {
    if (!confirm('이 장소를 삭제하시겠습니까?')) return;
    await api.deleteVenue(id);
    setVenues((prev) => prev.filter((v) => v.id !== id));
    loadData();
  };

  // Vendor handlers
  const handleAddVendor = async (data: Partial<Vendor>) => {
    const created = await api.createVendor(data);
    setVendors((prev) => [...prev, created]);
    loadData();
  };

  const handleUpdateVendor = async (id: string, data: Partial<Vendor>) => {
    const updated = await api.updateVendor(id, data);
    setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
    loadData();
  };

  const handleDeleteVendor = async (id: string) => {
    if (!confirm('이 거래처를 삭제하시겠습니까?')) return;
    await api.deleteVendor(id);
    setVendors((prev) => prev.filter((v) => v.id !== id));
    loadData();
  };

  // Task handlers
  const handleAddTask = async (data: Partial<Task>) => {
    const tempId = data.id || `task-offline-${Date.now()}`;
    const tempTask = {
      id: tempId,
      title: data.title || '',
      category: data.category || '사전준비',
      status: data.status || '대기',
      dueDate: data.dueDate || '',
      priority: data.priority || '보통',
      ...data,
    } as Task;

    setTasks((prev) => {
      const next = [tempTask, ...prev];
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const created = await api.createTask(data);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === tempId ? created : t));
        offlineStorage.set(offlineStorage.KEYS.TASKS, next);
        return next;
      });
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task creation to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 등록: ${data.title || '새 과제'}`,
        endpoint: '/api/tasks',
        method: 'POST',
        body: data,
        entityType: 'task',
      });
    }
  };

  const handleUpdateTask = async (id: string, data: Partial<Task>) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...data } : t));
      offlineStorage.set(offlineStorage.KEYS.TASKS, next);
      return next;
    });

    try {
      if (!navigator.onLine) throw new Error('Offline');
      const updated = await api.updateTask(id, data);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? updated : t));
        offlineStorage.set(offlineStorage.KEYS.TASKS, next);
        return next;
      });
      loadData(false);
    } catch (err) {
      console.warn('Network unavailable, queued task update to outbox:', err);
      await offlineSync.enqueueAction({
        description: `준비 과제 수정: ${data.title || id}`,
        endpoint: `/api/tasks/${id}`,
        method: 'PUT',
        body: data,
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
    if (!confirm('이 할 일을 삭제하시겠습니까?')) return;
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

  // Budget Handlers (예산 관리 - 엑셀 화면)
  const handleAddBudget = async (itemData: Partial<BudgetItem>) => {
    const created = await api.createBudgetItem(itemData);
    setBudget((prev) => [...prev, created]);
    api.getSummary().then(setSummary).catch(console.error);
  };

  const handleUpdateBudget = async (id: string, itemData: Partial<BudgetItem>) => {
    const updated = await api.updateBudgetItem(id, itemData);
    setBudget((prev) => prev.map((b) => (b.id === id ? updated : b)));
    api.getSummary().then(setSummary).catch(console.error);
  };

  const handleDeleteBudget = async (id: string) => {
    await api.deleteBudgetItem(id);
    setBudget((prev) => prev.filter((b) => b.id !== id));
    api.getSummary().then(setSummary).catch(console.error);
  };

  const handleBatchImportBudget = async (items: Partial<BudgetItem>[], replaceAll = false) => {
    const res = await api.batchImportBudget(items, replaceAll);
    if (res.items) {
      setBudget(res.items);
    } else {
      const refreshed = await api.getBudget();
      setBudget(refreshed);
    }
    api.getSummary().then(setSummary).catch(console.error);
  };

  // Documents Handlers (공문 관리 및 다이렉트 발송)
  const handleAddDocument = async (docData: Partial<OfficialDocument>) => {
    const created = await api.createDocument(docData);
    setDocuments((prev) => [created, ...prev]);
    api.getSummary().then(setSummary).catch(console.error);
    return created;
  };

  const handleUpdateDocument = async (id: string, docData: Partial<OfficialDocument>) => {
    const updated = await api.updateDocument(id, docData);
    setDocuments((prev) => prev.map((d) => (d.id === id ? updated : d)));
    api.getSummary().then(setSummary).catch(console.error);
    return updated;
  };

  const handleDeleteDocument = async (id: string) => {
    await api.deleteDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    api.getSummary().then(setSummary).catch(console.error);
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
    const result = await api.sendDocumentEmail(id, payload);
    setDocuments((prev) => prev.map((d) => (d.id === id ? result.document : d)));
    api.getSummary().then(setSummary).catch(console.error);
    return result;
  };

  const handleMarkDocumentChannel = async (id: string, channel: 'whatsapp' | 'kakaotalk') => {
    const result = await api.markDocumentChannel(id, channel);
    setDocuments((prev) => prev.map((d) => (d.id === id ? result.document : d)));
    api.getSummary().then(setSummary).catch(console.error);
  };

  // Dedicated Full-Screen Login Gate (when not logged in and not in guest preview mode)
  if (!currentUser && !isGuestMode) {
    return (
      <>
        <LoginView
          onLogin={handleLogin}
          onFastSwitch={handleFastSwitch}
          onOpenSuperAdminRegister={() => setIsSuperAdminModalOpen(true)}
          onContinueAsGuest={() => setIsGuestMode(true)}
          users={allUsers}
          isOnline={offlineSync.isOnline}
        />

        {/* Super Admin Registration Modal */}
        <SuperAdminRegisterModal
          isOpen={isSuperAdminModalOpen}
          onClose={() => setIsSuperAdminModalOpen(false)}
          onRegister={handleRegisterSuperAdmin}
          currentSuperAdmin={allUsers.find((u) => u.isSuperAdmin || u.role === 'SUPER_ADMIN')}
        />
      </>
    );
  }

  if (isMobileMode) {
    return (
      <>
        <MobileConciergeView
          currentUser={currentUser}
          activeProject={projects.find((p) => p.id === activeProjectId) || null}
          events={events}
          tasks={tasks}
          accommodations={accommodations}
          vehicles={vehicles}
          attendees={attendees}
          venues={venues}
          vendors={vendors}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onSwitchToDesktopMode={() => setViewModeOverride('desktop')}
          onOpenLogin={() => setIsLoginModalOpen(true)}
          onLogout={handleLogout}
          serverStatus={serverStatus}
          isOnline={offlineSync.isOnline}
          isSyncing={offlineSync.isSyncing}
          pendingSyncCount={offlineSync.pendingCount}
          onManualSync={offlineSync.syncNow}
        />

        {/* Team Member & Admin Login Modal */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLogin={handleLogin}
          onFastSwitch={handleFastSwitch}
          onOpenSuperAdminRegister={() => {
            setIsLoginModalOpen(false);
            setIsSuperAdminModalOpen(true);
          }}
          users={allUsers}
          currentUserId={currentUser?.id}
        />

        {/* Super Admin Registration Modal */}
        <SuperAdminRegisterModal
          isOpen={isSuperAdminModalOpen}
          onClose={() => setIsSuperAdminModalOpen(false)}
          onRegister={handleRegisterSuperAdmin}
          currentSuperAdmin={allUsers.find((u) => u.isSuperAdmin || u.role === 'SUPER_ADMIN')}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased">
      {/* Top Application Header */}
      <Header
        currentTab={currentTab}
        onTabChange={handleTabChange}
        serverStatus={serverStatus}
        onResetData={handleResetData}
        isResetting={isResetting}
        activeProject={projects.find((p) => p.id === activeProjectId)}
        onOpenProjectSelector={() => setIsProjectSelectorOpen(true)}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onOpenSuperAdminRegister={() => setIsSuperAdminModalOpen(true)}
        onOpenPermissionsManage={() => setIsPermissionsModalOpen(true)}
        isOnline={offlineSync.isOnline}
        isSyncing={offlineSync.isSyncing}
        pendingSyncCount={offlineSync.pendingCount}
        onManualSync={offlineSync.syncNow}
        onSwitchToMobileMode={() => setViewModeOverride('mobile')}
      />

      {/* Metrics Summary Strip */}
      <SummaryBar summary={summary} loading={loading} />

      {/* Main Content View by Tab */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 space-y-3">
            <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-medium">비전트립 사역 데이터를 백엔드에서 불러오는 중입니다...</p>
          </div>
        ) : (
          <>
            {currentTab === 'projects' && (
              <ProjectsView
                projects={projects}
                activeProjectId={activeProjectId}
                onActivateProject={handleActivateProject}
                onCreateProject={handleCreateProject}
                onUpdateProject={handleUpdateProject}
                onDeleteProject={handleDeleteProject}
                onDuplicateProject={handleDuplicateProject}
                onRefresh={loadData}
                onNavigateToSchedule={() => setCurrentTab('schedule')}
                onOpenPermissionsManage={() => setIsPermissionsModalOpen(true)}
                onOpenSuperAdminRegister={() => setIsSuperAdminModalOpen(true)}
              />
            )}

            {currentTab === 'mypage' && currentUser && (
              <MyPageView
                currentUser={currentUser}
                linkedAttendee={attendees.find((a) => a.id === currentUser.attendeeId) || null}
                events={events}
                tasks={tasks}
                accommodations={accommodations}
                vehicles={vehicles}
                attendees={attendees}
                onToggleTask={handleToggleTask}
                onUpdateProfile={handleUpdateProfile}
                onLogout={handleLogout}
                onRefresh={loadData}
                onOpenPermissionsManage={() => setIsPermissionsModalOpen(true)}
              />
            )}

            {currentTab === 'schedule' && (
              <ScheduleView
                events={events}
                venues={venues}
                vendors={vendors}
                attendees={attendees}
                accommodations={accommodations}
                tasks={tasks}
                onSaveEvent={handleSaveEvent}
                onEditEvent={(evt) => handleSaveEvent(evt, false)}
                onDeleteEvent={handleDeleteEvent}
                onReorderEvents={handleReorderEvents}
                onResetEventsOrder={handleResetEventsOrder}
                onBatchUpdateEvents={handleBatchUpdateEvents}
                onToggleArchiveEvent={handleToggleArchiveEvent}
                onAutoCompletePastEvents={handleAutoCompletePastEvents}
                onArchivePastEvents={handleArchivePastEvents}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'documents' && (
              <DocumentsView
                documents={documents}
                events={events}
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                vendors={vendors}
                tasks={tasks}
                onAddDocument={handleAddDocument}
                onUpdateDocument={handleUpdateDocument}
                onDeleteDocument={handleDeleteDocument}
                onSendEmail={handleSendDocumentEmail}
                onMarkChannel={handleMarkDocumentChannel}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'attendees' && (
              <AttendeesView
                attendees={attendees}
                accommodations={accommodations}
                onAddAttendee={handleAddAttendee}
                onUpdateAttendee={handleUpdateAttendee}
                onDeleteAttendee={handleDeleteAttendee}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'accommodations' && (
              <AccommodationsView
                accommodations={accommodations}
                attendees={attendees}
                onAddAccommodation={handleAddAccommodation}
                onUpdateAccommodation={handleUpdateAccommodation}
                onDeleteAccommodation={handleDeleteAccommodation}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'vehicles' && (
              <VehiclesView
                vehicles={vehicles}
                attendees={attendees}
                onAddVehicle={handleAddVehicle}
                onUpdateVehicle={handleUpdateVehicle}
                onDeleteVehicle={handleDeleteVehicle}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'venues' && (
              <VenuesView
                venues={venues}
                events={events}
                attendees={attendees}
                accommodations={accommodations}
                onAddVenue={handleAddVenue}
                onUpdateVenue={handleUpdateVenue}
                onDeleteVenue={handleDeleteVenue}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'vendors' && (
              <VendorsView
                vendors={vendors}
                events={events}
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                onAddVendor={handleAddVendor}
                onUpdateVendor={handleUpdateVendor}
                onDeleteVendor={handleDeleteVendor}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'tasks' && (
              <TasksView
                tasks={tasks}
                events={events}
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                vendors={vendors}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onDirtyChange={handleDirtyChange}
              />
            )}

            {currentTab === 'budget' && (
              <BudgetView
                budget={budget}
                overallEventBudget={summary?.totalBudget}
                onAddBudgetItem={handleAddBudget}
                onUpdateBudgetItem={handleUpdateBudget}
                onDeleteBudgetItem={handleDeleteBudget}
                onBatchImport={handleBatchImportBudget}
              />
            )}
          </>
        )}
      </main>

      {/* Global Tab Switching Unsaved Changes Modal */}
      <UnsavedChangesModal
        isOpen={Boolean(pendingTab)}
        targetName={
          pendingTab === 'projects'
            ? '비전트립 프로젝트 관리'
            : pendingTab === 'mypage'
            ? '마이페이지'
            : pendingTab === 'schedule'
            ? '사역 일정'
            : pendingTab === 'documents'
            ? '선교 문서·안전'
            : pendingTab === 'attendees'
            ? '선교 팀원'
            : pendingTab === 'accommodations'
            ? '숙소·선교관'
            : pendingTab === 'vehicles'
            ? '이동·수송 차량'
            : pendingTab === 'venues'
            ? '선교지·사역지'
            : pendingTab === 'vendors'
            ? '동역자·협력선교사'
            : pendingTab === 'tasks'
            ? '준비 과제·물품'
            : pendingTab === 'budget'
            ? '선교 재정'
            : '선택한 메뉴'
        }
        onStay={() => setPendingTab(null)}
        onDiscard={() => {
          setIsDirty(false);
          saveFnRef.current = null;
          if (pendingTab) setCurrentTab(pendingTab);
          setPendingTab(null);
        }}
        onSaveAndProceed={async () => {
          if (saveFnRef.current) {
            await saveFnRef.current();
          }
          setIsDirty(false);
          saveFnRef.current = null;
          if (pendingTab) setCurrentTab(pendingTab);
          setPendingTab(null);
        }}
      />

      {/* Global Project Switcher Modal */}
      <ProjectSelectorModal
        isOpen={isProjectSelectorOpen}
        onClose={() => setIsProjectSelectorOpen(false)}
        projects={projects}
        activeProjectId={activeProjectId}
        onActivateProject={handleActivateProject}
        onOpenCreateProject={() => {
          setIsProjectSelectorOpen(false);
          setCurrentTab('projects');
        }}
        onNavigateToProjectsTab={() => {
          setIsProjectSelectorOpen(false);
          setCurrentTab('projects');
        }}
      />

      {/* Super Admin Registration Modal */}
      <SuperAdminRegisterModal
        isOpen={isSuperAdminModalOpen}
        onClose={() => setIsSuperAdminModalOpen(false)}
        onRegister={handleRegisterSuperAdmin}
        currentSuperAdmin={allUsers.find((u) => u.isSuperAdmin || u.role === 'SUPER_ADMIN')}
      />

      {/* Team Member & Admin Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={handleLogin}
        onFastSwitch={handleFastSwitch}
        onOpenSuperAdminRegister={() => {
          setIsLoginModalOpen(false);
          setIsSuperAdminModalOpen(true);
        }}
        users={allUsers}
        currentUserId={currentUser?.id}
      />

      {/* Super Admin Permissions Manage Modal */}
      <PermissionsManageModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        users={allUsers}
        onUpdatePermissions={handleUpdatePermissions}
        onResetPin={handleResetPin}
      />
    </div>
  );
}
