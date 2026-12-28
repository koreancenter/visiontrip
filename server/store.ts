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
  ProjectMembership,
  ProjectRole,
} from '../src/types';
import {
  DEFAULT_ROLE_PERMISSIONS,
  isUserSuperAdmin,
  normalizeGlobalRole,
  normalizeInviteCodeInput,
} from '../src/utils/permissions';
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
  initialCebuEvents,
  initialCebuAttendees,
  initialCebuAccommodations,
  initialCebuVehicles,
  initialCebuVenues,
  initialCebuVendors,
  initialCebuTasks,
  initialCebuDocuments,
  initialCebuBudget,
  initialProjects,
  initialSeedUsers,
  initialProjectMemberships,
  initialMultiProjectEvents,
} from './data/seed';

export const DEFAULT_PERMISSIONS = DEFAULT_ROLE_PERMISSIONS;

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
  public activeProjectId: string = 'project-cebu-2026';
  public users: UserAccount[] = [];
  public projectMemberships: ProjectMembership[] = [];
  public currentUserId: string = 'user-super-admin';
  private datasets: Record<string, ProjectDataset> = {};

  constructor() {
    this.initDatasets();
    this.initUsersAndMemberships();
  }

  private initUsersAndMemberships() {
    this.projectMemberships = initialProjectMemberships.map((m) => ({ ...m }));

    this.users = initialSeedUsers.map((seedUser) => ({
      id: seedUser.id,
      email: seedUser.email,
      name: seedUser.name,
      password: hashPassword(seedUser.password),
      role: seedUser.role,
      permissions: seedUser.isSuperAdmin
        ? { ...DEFAULT_PERMISSIONS.SUPER_ADMIN }
        : { ...DEFAULT_PERMISSIONS.MEMBER },
      attendeeId: seedUser.attendeeId,
      organization: seedUser.organization,
      phone: seedUser.phone,
      isSuperAdmin: seedUser.isSuperAdmin,
      managedProjectIds: seedUser.isSuperAdmin ? ['*'] : [],
      projectRoles: {},
      createdAt: seedUser.createdAt,
    }));

    this.users.forEach((user) => this.syncUserProjectCache(user.id));
  }

  private syncUserProjectCache(userId: string) {
    const user = this.users.find((u) => u.id === userId);
    if (!user) return;
    if (isUserSuperAdmin(user)) {
      user.role = 'SUPER_ADMIN';
      user.isSuperAdmin = true;
      user.managedProjectIds = ['*'];
      user.projectRoles = {};
      user.permissions = { ...DEFAULT_PERMISSIONS.SUPER_ADMIN };
      return;
    }

    const userMemberships = this.projectMemberships.filter((m) => m.userId === userId);
    const projectRoles: Record<string, ProjectRole> = {};
    const managedProjectIds: string[] = [];

    userMemberships.forEach((m) => {
      projectRoles[m.projectId] = m.projectRole;
      if (m.projectRole === 'PROJECT_ADMIN') {
        managedProjectIds.push(m.projectId);
      }
    });

    user.role = 'USER';
    user.isSuperAdmin = false;
    user.projectRoles = projectRoles;
    user.managedProjectIds = managedProjectIds;
    user.permissions = { ...DEFAULT_PERMISSIONS.MEMBER };
  }

  private initDatasets() {
    this.datasets = {
      'project-cebu-2026': {
        events: JSON.parse(JSON.stringify(initialCebuEvents)),
        attendees: JSON.parse(JSON.stringify(initialCebuAttendees)),
        accommodations: JSON.parse(JSON.stringify(initialCebuAccommodations)),
        vehicles: JSON.parse(JSON.stringify(initialCebuVehicles)),
        venues: JSON.parse(JSON.stringify(initialCebuVenues)),
        vendors: JSON.parse(JSON.stringify(initialCebuVendors)),
        tasks: JSON.parse(JSON.stringify(initialCebuTasks)),
        documents: JSON.parse(JSON.stringify(initialCebuDocuments)),
        budget: JSON.parse(JSON.stringify(initialCebuBudget)),
      },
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

  public generateUniqueInviteCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const existingCodes = new Set(
      this.projects.map((p) => (p.inviteCode || '').toUpperCase()).filter(Boolean)
    );
    for (let attempt = 0; attempt < 100; attempt++) {
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
      }
      if (!existingCodes.has(code)) {
        return code;
      }
    }
    return `VT${String(Date.now()).slice(-4)}`;
  }

  public hasProjectMembership(userId: string, projectId: string): boolean {
    const user = this.users.find((u) => u.id === userId);
    if (!user) return false;
    if (isUserSuperAdmin(user)) return true;
    return this.projectMemberships.some(
      (m) => m.userId === userId && m.projectId === projectId
    );
  }

  public getProjectMembership(userId: string, projectId: string): ProjectMembership | null {
    return (
      this.projectMemberships.find(
        (m) => m.userId === userId && m.projectId === projectId
      ) || null
    );
  }

  public getVisibleProjectsForUser(user?: UserAccount | null): VisionTripProject[] {
    if (!user) return [];
    if (isUserSuperAdmin(user)) return this.projects;
    const joinedIds = new Set(
      this.projectMemberships.filter((m) => m.userId === user.id).map((m) => m.projectId)
    );
    return this.projects.filter((p) => joinedIds.has(p.id));
  }

  public getMembershipsForVisibleProjects(user?: UserAccount | null): ProjectMembership[] {
    if (!user) return [];
    if (isUserSuperAdmin(user)) return this.projectMemberships;
    const visibleIds = new Set(
      this.getVisibleProjectsForUser(user).map((p) => p.id)
    );
    return this.projectMemberships.filter((m) => visibleIds.has(m.projectId));
  }

  public joinProjectByInviteCode(
    userId: string,
    rawCode: string
  ): {
    project: VisionTripProject;
    membership: ProjectMembership;
    alreadyJoined: boolean;
  } {
    const normalized = normalizeInviteCodeInput(rawCode);
    if (normalized.length !== 6) {
      throw new Error('초대 코드는 영문/숫자 6자리여야 합니다.');
    }

    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new Error('사용자 정보를 찾을 수 없습니다.');
    }

    const project = this.projects.find(
      (p) => normalizeInviteCodeInput(p.inviteCode) === normalized
    );
    if (!project) {
      throw new Error('유효하지 않은 참여 코드입니다. 코드를 다시 확인해 주세요.');
    }

    const existing = this.getProjectMembership(userId, project.id);
    if (existing) {
      return { project, membership: existing, alreadyJoined: true };
    }

    const newMembership: ProjectMembership = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      projectId: project.id,
      projectRole: isUserSuperAdmin(user) ? 'PROJECT_ADMIN' : 'MEMBER',
      duty: isUserSuperAdmin(user) ? '최고 관리자' : '팀 멤버',
      joinedAt: new Date().toISOString(),
    };
    this.projectMemberships.push(newMembership);
    this.syncUserProjectCache(userId);

    // Ensure attendee record exists for visibility in team roster
    const dataset = this.getDataset(project.id);
    const hasAttendee = dataset.attendees.some(
      (a) =>
        (user.attendeeId && a.id === user.attendeeId) ||
        (user.email && a.email.toLowerCase() === user.email.toLowerCase())
    );
    if (!hasAttendee) {
      dataset.attendees.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: user.name,
        organization: user.organization || '비전교회',
        position: newMembership.duty,
        role: '팀원/청년',
        phone: user.phone || '',
        email: user.email,
        status: '참여확정',
        trainingStatus: '훈련중',
      });
    }

    return { project, membership: newMembership, alreadyJoined: false };
  }

  public updateProjectMembership(
    projectId: string,
    targetUserId: string,
    updates: { projectRole?: ProjectRole; duty?: string }
  ): ProjectMembership {
    const targetUser = this.users.find((u) => u.id === targetUserId);
    if (!targetUser) {
      throw new Error('대상 사용자를 찾을 수 없습니다.');
    }

    const membership = this.getProjectMembership(targetUserId, projectId);
    if (!membership) {
      throw new Error('해당 프로젝트에 합류한 멤버십을 찾을 수 없습니다.');
    }

    if (updates.projectRole !== undefined) {
      if (isUserSuperAdmin(targetUser)) {
        throw new Error('최고 관리자의 권한 등급은 변경하거나 강등할 수 없습니다.');
      }
      if (updates.projectRole !== 'PROJECT_ADMIN' && updates.projectRole !== 'MEMBER') {
        throw new Error('프로젝트 권한은 PROJECT_ADMIN 또는 MEMBER여야 합니다.');
      }
      membership.projectRole = updates.projectRole;
    }

    if (updates.duty !== undefined) {
      membership.duty = String(updates.duty).trim() || '팀 멤버';
    }

    this.syncUserProjectCache(targetUserId);
    return membership;
  }

  public removeProjectMembership(projectId: string, targetUserId: string): { success: boolean } {
    const targetUser = this.users.find((u) => u.id === targetUserId);
    if (targetUser && isUserSuperAdmin(targetUser)) {
      throw new Error('최고 관리자는 프로젝트에서 제외하거나 강등할 수 없습니다.');
    }
    const before = this.projectMemberships.length;
    this.projectMemberships = this.projectMemberships.filter(
      (m) => !(m.projectId === projectId && m.userId === targetUserId)
    );
    if (this.projectMemberships.length === before) {
      throw new Error('제외할 멤버십을 찾을 수 없습니다.');
    }
    this.syncUserProjectCache(targetUserId);
    return { success: true };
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

  public getProjectStats(projectId: string) {
    const ds = this.getDataset(projectId);
    const totalEvents = ds.events.length;
    const totalAttendees = ds.attendees.length;
    const confirmedAttendees = ds.attendees.filter(
      (a) => a.status === '참여확정' || a.status === '현지합류'
    ).length;
    const totalTasks = ds.tasks.length;
    const completedTasks = ds.tasks.filter((t) => t.status === '완료').length;
    const totalBudgetIncome = ds.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalBudgetExpense = ds.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
    return {
      totalEvents,
      totalAttendees,
      confirmedAttendees,
      totalTasks,
      completedTasks,
      totalBudgetIncome,
      totalBudgetExpense,
      currentBudgetBalance: totalBudgetIncome - totalBudgetExpense,
    };
  }

  public getProjectsWithStats(projects: VisionTripProject[], currentProjectId: string) {
    return projects.map((project) => ({
      ...project,
      isActive: project.id === currentProjectId,
      stats: this.getProjectStats(project.id),
    }));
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
        destination: '필리핀 세부 막탄 은혜선교센터',
        country: '필리핀',
        startDate: '2026-08-17',
        endDate: '2026-08-21',
        theme: '땅 끝까지 이르러 내 증인이 되리라 (행 1:8)',
        targetGroup: '청년선교부',
        leaderName: '이총괄 단장',
        leaderContact: '010-3812-4921',
        status: '준비중',
        targetAttendeesCount: 15,
        estimatedBudget: 9000000,
        description: '새로운 비전트립 사역 프로젝트입니다.',
        inviteCode: this.generateUniqueInviteCode(),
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

  public addProject(
    data: Partial<VisionTripProject>,
    copyFromActive: boolean = false,
    creatorUserId?: string
  ): VisionTripProject {
    const id = data.id || `proj-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const normalizedInputCode = data.inviteCode ? normalizeInviteCodeInput(data.inviteCode) : '';
    const isCodeTaken =
      normalizedInputCode.length === 6 &&
      this.projects.some((p) => normalizeInviteCodeInput(p.inviteCode) === normalizedInputCode);
    const inviteCode =
      normalizedInputCode.length === 6 && !isCodeTaken
        ? normalizedInputCode
        : this.generateUniqueInviteCode();

    const newProject: VisionTripProject = {
      id,
      name: data.name || '신규 비전트립 프로젝트',
      destination: data.destination || '필리핀 세부',
      country: data.country || '필리핀',
      startDate: data.startDate || '2026-10-01',
      endDate: data.endDate || '2026-10-08',
      theme: data.theme || '오직 성령이 너희에게 임하시면 (행 1:8)',
      targetGroup: data.targetGroup || '청년선교부',
      leaderName: data.leaderName || '이총괄 단장',
      leaderContact: data.leaderContact || '010-0000-0000',
      status: data.status || '준비중',
      targetAttendeesCount: Number(data.targetAttendeesCount) || 12,
      estimatedBudget: Number(data.estimatedBudget) || 15000000,
      description: data.description || '',
      inviteCode,
      createdAt: new Date().toISOString(),
      isDefault: false,
    };

    this.projects.unshift(newProject);

    if (copyFromActive && this.datasets[this.activeProjectId]) {
      this.datasets[id] = JSON.parse(JSON.stringify(this.datasets[this.activeProjectId]));
    } else {
      this.datasets[id] = createEmptyDataset();
    }

    const adminId = creatorUserId || this.getSuperAdmin()?.id;
    if (adminId && !this.getProjectMembership(adminId, id)) {
      this.projectMemberships.push({
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: adminId,
        projectId: id,
        projectRole: 'PROJECT_ADMIN',
        duty: '총괄 단장',
        joinedAt: new Date().toISOString(),
      });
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
      id,
      inviteCode: updates.inviteCode
        ? normalizeInviteCodeInput(updates.inviteCode) || this.projects[idx].inviteCode
        : this.projects[idx].inviteCode,
    };
    return this.projects[idx];
  }

  public deleteProject(id: string): { success: boolean; newActiveId: string } {
    if (this.projects.length <= 1) {
      throw new Error('최소 하나 이상의 비전트립 프로젝트가 유지되어야 합니다.');
    }
    this.projects = this.projects.filter((p) => p.id !== id);
    delete this.datasets[id];

    const affectedUserIds = new Set(
      this.projectMemberships.filter((m) => m.projectId === id).map((m) => m.userId)
    );
    this.projectMemberships = this.projectMemberships.filter((m) => m.projectId !== id);
    affectedUserIds.forEach((uid) => this.syncUserProjectCache(uid));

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
      inviteCode: this.generateUniqueInviteCode(),
      createdAt: new Date().toISOString(),
      isDefault: false,
    };

    this.projects.unshift(cloned);
    const sourceData = this.getDataset(sourceId);
    this.datasets[newId] = JSON.parse(JSON.stringify(sourceData));

    const superAdmin = this.getSuperAdmin();
    if (superAdmin) {
      this.projectMemberships.push({
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: superAdmin.id,
        projectId: newId,
        projectRole: 'PROJECT_ADMIN',
        duty: '총괄 단장',
        joinedAt: new Date().toISOString(),
      });
    }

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

    if (!data.password || !data.password.trim()) {
      throw new Error('최고 관리자 비밀번호가 필요합니다.');
    }

    const newSuper: UserAccount = {
      id: `admin-${Date.now()}`,
      email: data.email || 'director@visionchurch.kr',
      name: data.name || '최고 관리자',
      password: hashPassword(data.password.trim()),
      role: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_PERMISSIONS.SUPER_ADMIN },
      organization: data.organization || '비전트립 선교본부',
      phone: data.phone || '010-0000-0000',
      isSuperAdmin: true,
      managedProjectIds: ['*'],
      projectRoles: {},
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
    role?: string;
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

    const hasSuperAdmin = Boolean(this.getSuperAdmin());
    const safeRole: UserRole =
      data.role === 'SUPER_ADMIN' && !hasSuperAdmin ? 'SUPER_ADMIN' : 'USER';

    const newUser: UserAccount = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: cleanEmail,
      name: cleanName,
      password: hashPassword(rawPassword),
      role: safeRole,
      permissions:
        safeRole === 'SUPER_ADMIN'
          ? { ...DEFAULT_PERMISSIONS.SUPER_ADMIN }
          : { ...DEFAULT_PERMISSIONS.MEMBER },
      organization: String(data.organization || '').trim() || '비전교회',
      phone: String(data.phone || '').trim() || '',
      isSuperAdmin: safeRole === 'SUPER_ADMIN',
      managedProjectIds: safeRole === 'SUPER_ADMIN' ? ['*'] : [],
      projectRoles: {},
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);
    return newUser;
  }

  public updateUserPermissions(
    userId: string,
    role: UserRole | string,
    _permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, ProjectRole | string>,
    managedProjectIds?: string[]
  ): UserAccount {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new Error(`사용자 ID ${userId}를 찾을 수 없습니다.`);
    }

    const normalizedRole = normalizeGlobalRole(role, role === 'SUPER_ADMIN');
    user.role = normalizedRole;

    if (normalizedRole === 'SUPER_ADMIN') {
      user.isSuperAdmin = true;
      user.permissions = { ...DEFAULT_PERMISSIONS.SUPER_ADMIN };
      user.managedProjectIds = ['*'];
      user.projectRoles = {};
      return user;
    }

    user.isSuperAdmin = false;

    if (projectRoles !== undefined) {
      // Remove existing memberships for projects omitted or update explicitly provided ones
      const nextEntries = Object.entries(projectRoles);
      nextEntries.forEach(([pid, assignedRole]) => {
        if (!pid) return;
        const cleanRole: ProjectRole =
          assignedRole === 'PROJECT_ADMIN' ? 'PROJECT_ADMIN' : 'MEMBER';
        const existing = this.getProjectMembership(userId, pid);
        if (existing) {
          existing.projectRole = cleanRole;
        } else {
          this.projectMemberships.push({
            id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId,
            projectId: pid,
            projectRole: cleanRole,
            duty: cleanRole === 'PROJECT_ADMIN' ? '팀 리더' : '팀 멤버',
            joinedAt: new Date().toISOString(),
          });
        }
      });
      // Remove memberships not in projectRoles keys if caller sent full projectRoles map
      const allowedSet = new Set(Object.keys(projectRoles));
      this.projectMemberships = this.projectMemberships.filter(
        (m) => m.userId !== userId || allowedSet.has(m.projectId)
      );
    } else if (managedProjectIds !== undefined) {
      const adminSet = new Set(managedProjectIds.filter((pid) => pid && pid !== '*'));
      this.projectMemberships
        .filter((m) => m.userId === userId)
        .forEach((m) => {
          m.projectRole = adminSet.has(m.projectId) ? 'PROJECT_ADMIN' : 'MEMBER';
        });
      adminSet.forEach((pid) => {
        if (!this.getProjectMembership(userId, pid)) {
          this.projectMemberships.push({
            id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId,
            projectId: pid,
            projectRole: 'PROJECT_ADMIN',
            duty: '팀 리더',
            joinedAt: new Date().toISOString(),
          });
        }
      });
    }

    this.syncUserProjectCache(userId);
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

    // Sync with Attendee if linked across joined datasets
    if (user.attendeeId) {
      Object.values(this.datasets).forEach((ds) => {
        const attendee = ds.attendees.find((a) => a.id === user.attendeeId);
        if (attendee) {
          if (updates.name) attendee.name = updates.name;
          if (updates.phone) attendee.phone = updates.phone;
          if (updates.email) attendee.email = updates.email;
          if (updates.organization) attendee.organization = updates.organization;
        }
      });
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

    if (!user || !password) return null;

    const isValid = verifyPassword(password, user.password);
    if (!isValid) return null;

    // Seamlessly upgrade older 3-part PBKDF2 hashes (10k iterations) to 4-part (100k iterations)
    if (!user.password?.startsWith('pbkdf2$100000$')) {
      user.password = hashPassword(password);
    }

    return user;
  }

  public resetAll() {
    this.projects = JSON.parse(JSON.stringify(initialProjects));
    this.activeProjectId = 'project-cebu-2026';
    this.initDatasets();
    this.initUsersAndMemberships();
  }
}

export const store = new EventOpsStore();
