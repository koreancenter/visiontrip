import { AsyncLocalStorage } from 'node:async_hooks';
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
} from '../src/types';
import { DEFAULT_ROLE_PERMISSIONS } from '../src/utils/permissions';
import { hashPassword, verifyPassword } from './security';
import {
  initialEvents,
  initialAttendees,
  initialAccommodations,
  initialVehicles,
  initialVenues,
  initialVendors,
  initialTasks,
  initialDocuments,
  initialBudget,
  initialProjects,
  initialMultiProjectEvents,
} from './data/seed';

export const DEFAULT_PERMISSIONS: Record<UserRole, UserPermissions> = DEFAULT_ROLE_PERMISSIONS;

export const projectContextStorage = new AsyncLocalStorage<{ projectId?: string }>();

export function computeRunningBalances(items: BudgetItem[]): BudgetItem[] {
  const sorted = [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
  });

  let currentBalance = 0;
  return sorted.map((item) => {
    currentBalance = currentBalance + (Number(item.income) || 0) - (Number(item.expense) || 0);
    return {
      ...item,
      balance: currentBalance,
    };
  });
}

export interface ProjectDataset {
  events: ScheduleEvent[];
  attendees: Attendee[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
  tasks: Task[];
  documents: OfficialDocument[];
  budget: BudgetItem[];
}

function createEmptyDataset(): ProjectDataset {
  return {
    events: [],
    attendees: [],
    accommodations: [],
    vehicles: [],
    venues: [],
    vendors: [],
    tasks: [],
    documents: [],
    budget: [],
  };
}

class EventOpsStore {
  public projects: VisionTripProject[] = JSON.parse(JSON.stringify(initialProjects));
  public activeProjectId: string = 'project-bali-2026';
  public users: UserAccount[] = [];
  public currentUserId: string = 'user-super-admin';
  private datasets: Record<string, ProjectDataset> = {};

  constructor() {
    this.initDatasets();
    this.initUsers();
  }

  private initUsers() {
    this.users = [
      {
        id: 'user-super-admin',
        email: 'admin@visionchurch.kr',
        name: '이진우 목사',
        password: hashPassword('admin'),
        role: 'SUPER_ADMIN',
        permissions: { ...DEFAULT_PERMISSIONS.SUPER_ADMIN },
        attendeeId: 'att-1',
        organization: '비전교회 청년선교위원회',
        phone: '010-3812-4921',
        isSuperAdmin: true,
        managedProjectIds: ['*'],
        projectRoles: {},
        createdAt: '2026-07-01T00:00:00.000Z',
      },
      {
        id: 'user-att-2',
        email: 'jwsong@visionchurch.kr',
        name: '송지원 간사',
        password: hashPassword('1234'),
        role: 'LOGISTICS_ADMIN',
        permissions: { ...DEFAULT_PERMISSIONS.LOGISTICS_ADMIN },
        attendeeId: 'att-2',
        organization: '비전교회 선교국',
        phone: '010-9012-7744',
        isSuperAdmin: false,
        managedProjectIds: ['project-bali-2026'],
        projectRoles: {
          'project-bali-2026': 'LOGISTICS_ADMIN',
        },
        createdAt: '2026-07-01T00:00:00.000Z',
      },
      {
        id: 'user-att-3',
        email: 'hekim99@gmail.com',
        name: '김하은',
        password: hashPassword('1234'),
        role: 'PROJECT_ADMIN',
        permissions: { ...DEFAULT_PERMISSIONS.PROJECT_ADMIN },
        attendeeId: 'att-3',
        organization: '비전교회 청년부',
        phone: '010-9123-8821',
        isSuperAdmin: false,
        managedProjectIds: ['project-bali-2026'],
        projectRoles: {
          'project-bali-2026': 'PROJECT_ADMIN',
        },
        createdAt: '2026-07-01T00:00:00.000Z',
      },
      {
        id: 'user-att-4',
        email: 'tskang@daum.net',
        name: '강태석',
        password: hashPassword('1234'),
        role: 'FINANCE_ADMIN',
        permissions: { ...DEFAULT_PERMISSIONS.FINANCE_ADMIN },
        attendeeId: 'att-4',
        organization: '비전교회 청년부',
        phone: '010-4490-8812',
        isSuperAdmin: false,
        managedProjectIds: ['project-bali-2026'],
        projectRoles: {
          'project-bali-2026': 'FINANCE_ADMIN',
        },
        createdAt: '2026-07-01T00:00:00.000Z',
      },
    ];

    // Seed remaining team members as TEAM_MEMBER
    initialAttendees.slice(4).forEach((att) => {
      this.users.push({
        id: `user-${att.id}`,
        email: att.email || `${att.id}@visionchurch.kr`,
        name: att.name,
        password: hashPassword('1234'),
        role: 'TEAM_MEMBER',
        permissions: { ...DEFAULT_PERMISSIONS.TEAM_MEMBER },
        attendeeId: att.id,
        organization: att.organization,
        phone: att.phone,
        isSuperAdmin: false,
        managedProjectIds: [],
        projectRoles: {},
        createdAt: '2026-07-01T00:00:00.000Z',
      });
    });
  }

  private initDatasets() {
    this.datasets = {
      'project-bali-2026': {
        events: JSON.parse(JSON.stringify(initialEvents)),
        attendees: JSON.parse(JSON.stringify(initialAttendees)),
        accommodations: JSON.parse(JSON.stringify(initialAccommodations)),
        vehicles: JSON.parse(JSON.stringify(initialVehicles)),
        venues: JSON.parse(JSON.stringify(initialVenues)),
        vendors: JSON.parse(JSON.stringify(initialVendors)),
        tasks: JSON.parse(JSON.stringify(initialTasks)),
        documents: JSON.parse(JSON.stringify(initialDocuments)),
        budget: JSON.parse(JSON.stringify(initialBudget)),
      },
      'project-chiangmai-2026': {
        ...createEmptyDataset(),
        events: JSON.parse(JSON.stringify(initialMultiProjectEvents['project-chiangmai-2026'] || [])),
      },
      'project-cambodia-2027': {
        ...createEmptyDataset(),
        events: JSON.parse(JSON.stringify(initialMultiProjectEvents['project-cambodia-2027'] || [])),
      },
    };
  }

  public getEffectiveProjectId(explicitProjectId?: string): string {
    return explicitProjectId || projectContextStorage.getStore()?.projectId || this.activeProjectId;
  }

  public getDataset(projectId?: string): ProjectDataset {
    const id = this.getEffectiveProjectId(projectId);
    if (!this.datasets[id]) {
      this.datasets[id] = createEmptyDataset();
    }
    return this.datasets[id];
  }

  // Active Project Data delegation getters and setters
  public get events(): ScheduleEvent[] {
    return this.getDataset().events;
  }
  public set events(val: ScheduleEvent[]) {
    this.getDataset().events = val;
  }

  public get attendees(): Attendee[] {
    return this.getDataset().attendees;
  }
  public set attendees(val: Attendee[]) {
    this.getDataset().attendees = val;
  }

  public get accommodations(): Accommodation[] {
    return this.getDataset().accommodations;
  }
  public set accommodations(val: Accommodation[]) {
    this.getDataset().accommodations = val;
  }

  public get vehicles(): Vehicle[] {
    return this.getDataset().vehicles;
  }
  public set vehicles(val: Vehicle[]) {
    this.getDataset().vehicles = val;
  }

  public get venues(): Venue[] {
    return this.getDataset().venues;
  }
  public set venues(val: Venue[]) {
    this.getDataset().venues = val;
  }

  public get vendors(): Vendor[] {
    return this.getDataset().vendors;
  }
  public set vendors(val: Vendor[]) {
    this.getDataset().vendors = val;
  }

  public get tasks(): Task[] {
    return this.getDataset().tasks;
  }
  public set tasks(val: Task[]) {
    this.getDataset().tasks = val;
  }

  public get documents(): OfficialDocument[] {
    return this.getDataset().documents;
  }
  public set documents(val: OfficialDocument[]) {
    this.getDataset().documents = val;
  }

  public get budget(): BudgetItem[] {
    return this.getDataset().budget;
  }
  public set budget(val: BudgetItem[]) {
    this.getDataset().budget = val;
  }

  // Project Management API methods
  public getActiveProject(explicitProjectId?: string): VisionTripProject {
    const targetId = this.getEffectiveProjectId(explicitProjectId);
    const found = this.projects.find((p) => p.id === targetId);
    if (!found) {
      if (this.projects.length > 0) {
        return this.projects[0];
      }
      const fallback: VisionTripProject = {
        id: 'project-default',
        name: '비전트립 기본 프로젝트',
        destination: '인도네시아 발리 케이웨이브 미션 선교센터',
        country: '인도네시아',
        startDate: '2026-09-04',
        endDate: '2026-09-12',
        theme: '땅 끝까지 이르러 내 증인이 되리라 (행 1:8)',
        targetGroup: '청년선교부',
        leaderName: '인솔단장 이진우 목사',
        leaderContact: '010-3812-4921',
        status: '준비중',
        targetAttendeesCount: 15,
        estimatedBudget: 18500000,
        description: '새로운 비전트립 사역 프로젝트입니다.',
        createdAt: new Date().toISOString(),
      };
      this.projects.push(fallback);
      this.activeProjectId = fallback.id;
      return fallback;
    }
    return found;
  }

  public setActiveProject(id: string): VisionTripProject {
    const target = this.projects.find((p) => p.id === id);
    if (!target) {
      throw new Error(`Project with ID ${id} not found.`);
    }
    this.activeProjectId = id;
    if (!this.datasets[id]) {
      this.datasets[id] = createEmptyDataset();
    }
    return target;
  }

  public addProject(data: Partial<VisionTripProject>, copyFromActive: boolean = false): VisionTripProject {
    const id = data.id || `proj-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newProject: VisionTripProject = {
      id,
      name: data.name || '신규 비전트립 프로젝트',
      destination: data.destination || '인도네시아 발리',
      country: data.country || '인도네시아',
      startDate: data.startDate || '2026-10-01',
      endDate: data.endDate || '2026-10-08',
      theme: data.theme || '오직 성령이 너희에게 임하시면 (행 1:8)',
      targetGroup: data.targetGroup || '청년선교부',
      leaderName: data.leaderName || '선교담당 목사',
      leaderContact: data.leaderContact || '010-0000-0000',
      status: data.status || '준비중',
      targetAttendeesCount: Number(data.targetAttendeesCount) || 12,
      estimatedBudget: Number(data.estimatedBudget) || 15000000,
      description: data.description || '',
      createdAt: new Date().toISOString(),
      isDefault: false,
    };

    this.projects.unshift(newProject);

    if (copyFromActive && this.datasets[this.activeProjectId]) {
      this.datasets[id] = JSON.parse(JSON.stringify(this.datasets[this.activeProjectId]));
    } else {
      this.datasets[id] = createEmptyDataset();
    }

    return newProject;
  }

  public updateProject(id: string, updates: Partial<VisionTripProject>): VisionTripProject {
    const idx = this.projects.findIndex((p) => p.id === id);
    if (idx === -1) {
      throw new Error(`Project with ID ${id} not found.`);
    }
    this.projects[idx] = {
      ...this.projects[idx],
      ...updates,
      id, // protect ID
    };
    return this.projects[idx];
  }

  public deleteProject(id: string): { success: boolean; newActiveId: string } {
    if (this.projects.length <= 1) {
      throw new Error('최소 하나 이상의 비전트립 프로젝트가 유지되어야 합니다.');
    }
    this.projects = this.projects.filter((p) => p.id !== id);
    delete this.datasets[id];

    // Remove deleted project from every user's per-project scope
    this.users.forEach((user) => {
      if (user.projectRoles && user.projectRoles[id]) {
        const nextRoles = { ...user.projectRoles };
        delete nextRoles[id];
        user.projectRoles = nextRoles;
      }
      if (Array.isArray(user.managedProjectIds)) {
        user.managedProjectIds = user.managedProjectIds.filter((pid) => pid !== id);
      }
    });

    if (this.activeProjectId === id) {
      this.activeProjectId = this.projects[0].id;
    }

    return { success: true, newActiveId: this.activeProjectId };
  }

  public duplicateProject(sourceId: string, customName?: string): VisionTripProject {
    const source = this.projects.find((p) => p.id === sourceId);
    if (!source) {
      throw new Error(`Project with ID ${sourceId} not found.`);
    }
    const newId = `proj-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const cloned: VisionTripProject = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      name: customName || `${source.name} (복사본)`,
      createdAt: new Date().toISOString(),
      isDefault: false,
    };

    this.projects.unshift(cloned);
    const sourceData = this.getDataset(sourceId);
    this.datasets[newId] = JSON.parse(JSON.stringify(sourceData));

    return cloned;
  }

  // User & Permission Management Methods
  public getSuperAdmin(): UserAccount | undefined {
    return this.users.find((u) => u.isSuperAdmin || u.role === 'SUPER_ADMIN');
  }

  public registerSuperAdmin(data: Partial<UserAccount>): UserAccount {
    const existing = this.getSuperAdmin();
    if (existing) {
      existing.name = data.name || existing.name;
      existing.email = data.email || existing.email;
      if (data.password) existing.password = hashPassword(data.password);
      existing.organization = data.organization || existing.organization;
      existing.phone = data.phone || existing.phone;
      existing.role = 'SUPER_ADMIN';
      existing.isSuperAdmin = true;
      existing.permissions = { ...DEFAULT_PERMISSIONS.SUPER_ADMIN };
      return existing;
    }

    const newSuper: UserAccount = {
      id: `admin-${Date.now()}`,
      email: data.email || 'admin@visionchurch.kr',
      name: data.name || '최고 관리자',
      password: hashPassword(data.password || 'admin'),
      role: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_PERMISSIONS.SUPER_ADMIN },
      organization: data.organization || '비전트립 선교본부',
      phone: data.phone || '010-0000-0000',
      isSuperAdmin: true,
      createdAt: new Date().toISOString(),
    };
    this.users.unshift(newSuper);
    return newSuper;
  }

  public registerLocalAccount(data: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    phone?: string;
    role?: UserRole;
  }): UserAccount {
    const cleanName = String(data.name || '').trim();
    const cleanEmail = String(data.email || '').trim().toLowerCase();
    const rawPassword = String(data.password || '').trim();

    if (!cleanName || !cleanEmail) {
      throw new Error('성명과 이메일은 필수 입력 항목입니다.');
    }
    if (rawPassword.length < 4) {
      throw new Error('비밀번호 또는 PIN은 4자리 이상이어야 합니다.');
    }

    const existingByEmail = this.users.find(
      (u) => u.email.trim().toLowerCase() === cleanEmail
    );
    if (existingByEmail) {
      throw new Error('이미 등록된 이메일 주소입니다. 로그인 탭을 이용해 주세요.');
    }

    // Never allow self-elevating to SUPER_ADMIN when a super admin already exists
    const requestedRole = data.role || 'TEAM_MEMBER';
    const hasSuperAdmin = Boolean(this.getSuperAdmin());
    const safeRole: UserRole =
      requestedRole === 'SUPER_ADMIN' && !hasSuperAdmin
        ? 'SUPER_ADMIN'
        : requestedRole === 'PROJECT_ADMIN'
        ? 'PROJECT_ADMIN'
        : 'TEAM_MEMBER';

    const activePid = this.activeProjectId || this.projects[0]?.id || 'project-bali-2026';
    const newUser: UserAccount = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: cleanEmail,
      name: cleanName,
      password: hashPassword(rawPassword),
      role: safeRole,
      permissions: { ...(DEFAULT_PERMISSIONS[safeRole] || DEFAULT_PERMISSIONS.TEAM_MEMBER) },
      organization: String(data.organization || '').trim() || '로컬 워크스페이스 팀',
      phone: String(data.phone || '').trim() || '',
      isSuperAdmin: safeRole === 'SUPER_ADMIN',
      managedProjectIds:
        safeRole === 'SUPER_ADMIN'
          ? ['*']
          : safeRole === 'PROJECT_ADMIN'
          ? [activePid]
          : [],
      projectRoles:
        safeRole === 'PROJECT_ADMIN' ? { [activePid]: 'PROJECT_ADMIN' } : {},
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);
    return newUser;
  }

  public updateUserPermissions(
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, UserRole>,
    managedProjectIds?: string[]
  ): UserAccount {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new Error(`사용자 ID ${userId}를 찾을 수 없습니다.`);
    }

    user.role = role;
    const base = DEFAULT_PERMISSIONS[role] || DEFAULT_PERMISSIONS.TEAM_MEMBER;

    if (role === 'SUPER_ADMIN') {
      user.isSuperAdmin = true;
      user.permissions = { ...DEFAULT_PERMISSIONS.SUPER_ADMIN };
      user.managedProjectIds = ['*'];
      user.projectRoles = projectRoles !== undefined ? { ...projectRoles } : user.projectRoles || {};
      return user;
    }

    user.isSuperAdmin = false;
    user.permissions = {
      ...base,
      ...(permissions || {}),
      canManageProjects: false,
    };

    if (projectRoles !== undefined) {
      const cleanedRoles: Record<string, UserRole> = {};
      Object.entries(projectRoles).forEach(([pid, assignedRole]) => {
        if (!pid || !assignedRole || assignedRole === 'TEAM_MEMBER') return;
        cleanedRoles[pid] = assignedRole === 'SUPER_ADMIN' ? 'PROJECT_ADMIN' : assignedRole;
      });
      user.projectRoles = cleanedRoles;
      user.managedProjectIds = Array.from(
        new Set([...Object.keys(cleanedRoles), ...(managedProjectIds || [])])
      );
    } else if (managedProjectIds !== undefined) {
      const validIds = Array.from(new Set(managedProjectIds.filter((pid) => pid && pid !== '*')));
      user.managedProjectIds = validIds;
      const syncedRoles: Record<string, UserRole> = {};
      validIds.forEach((pid) => {
        syncedRoles[pid] = (user.projectRoles && user.projectRoles[pid]) || role;
      });
      user.projectRoles = syncedRoles;
    }

    return user;
  }

  public updateUserProfile(userId: string, updates: Partial<UserAccount>): UserAccount {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new Error(`사용자 ID ${userId}를 찾을 수 없습니다.`);
    }

    if (updates.name) user.name = updates.name;
    if (updates.phone) user.phone = updates.phone;
    if (updates.email) user.email = updates.email;
    if (updates.organization) user.organization = updates.organization;
    if (updates.password) user.password = hashPassword(updates.password);

    // Sync with Attendee if linked
    if (user.attendeeId) {
      const attendee = this.attendees.find((a) => a.id === user.attendeeId);
      if (attendee) {
        if (updates.name) attendee.name = updates.name;
        if (updates.phone) attendee.phone = updates.phone;
        if (updates.email) attendee.email = updates.email;
        if (updates.organization) attendee.organization = updates.organization;
      }
    }

    return user;
  }

  public authenticate(identifier: string, password?: string): UserAccount | null {
    const normalized = identifier.trim().toLowerCase();
    const user = this.users.find(
      (u) =>
        u.email.toLowerCase() === normalized ||
        u.name.toLowerCase() === normalized ||
        u.id === normalized ||
        (u.phone && u.phone.replace(/[^0-9]/g, '') === normalized.replace(/[^0-9]/g, ''))
    );

    if (!user) return null;

    // Require password and verify strictly with timing-safe hash comparison
    if (!password) {
      return null;
    }

    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      return null;
    }

    // Upgrade plain text to hashed if needed
    if (!user.password.startsWith('pbkdf2$')) {
      user.password = hashPassword(password);
    }

    return user;
  }

  public resetAll() {
    this.projects = JSON.parse(JSON.stringify(initialProjects));
    this.activeProjectId = 'project-bali-2026';
    this.initDatasets();
    this.initUsers();
  }
}

export const store = new EventOpsStore();
