import {
  initialProjects,
  initialEvents,
  initialAttendees,
  initialAccommodations,
  initialVehicles,
  initialVenues,
  initialVendors,
  initialTasks,
  initialDocuments,
  initialBudget,
  initialMultiProjectEvents,
} from '../../server/data/seed';
import { MultiProjectCalendarEntry, UserAccount, UserRole } from '../types';

/**
 * Canonical Single-Source-of-Truth Re-Exports
 * Eliminates duplicate data definitions between server and client offline storage
 */
export const fallbackProjects = initialProjects;
export const fallbackEvents = initialEvents;
export const fallbackAttendees = initialAttendees;
export const fallbackAccommodations = initialAccommodations;
export const fallbackVehicles = initialVehicles;
export const fallbackVenues = initialVenues;
export const fallbackVendors = initialVendors;
export const fallbackTasks = initialTasks;
export const fallbackDocuments = initialDocuments;
export const fallbackBudget = initialBudget;

export const fallbackCurrentUser: UserAccount = {
  id: 'user-super-admin',
  name: '이진우 목사',
  email: 'admin@visionchurch.kr',
  role: 'SUPER_ADMIN',
  organization: '비전교회 청년선교위원회',
  phone: '010-3812-4921',
  isSuperAdmin: true,
  managedProjectIds: ['*'],
  projectRoles: {},
  attendeeId: 'att-1',
  permissions: {
    canManageProjects: true,
    canManageSchedules: true,
    canManageMembers: true,
    canManageFinances: true,
    canManageAccommodations: true,
    canManageVehicles: true,
    canManageVenues: true,
    canManageVendors: true,
    canManageTasks: true,
    canManageDocuments: true,
  },
  createdAt: '2026-07-01T00:00:00.000Z',
};

export const fallbackUsers: UserAccount[] = [
  fallbackCurrentUser,
  {
    id: 'user-att-2',
    name: '송지원 간사',
    email: 'jwsong@visionchurch.kr',
    role: 'LOGISTICS_ADMIN',
    organization: '비전교회 선교국',
    phone: '010-9012-7744',
    isSuperAdmin: false,
    managedProjectIds: ['project-bali-2026'],
    projectRoles: {
      'project-bali-2026': 'LOGISTICS_ADMIN',
    },
    attendeeId: 'att-2',
    permissions: {
      canManageProjects: false,
      canManageSchedules: true,
      canManageMembers: false,
      canManageFinances: false,
      canManageAccommodations: true,
      canManageVehicles: true,
      canManageVenues: true,
      canManageVendors: true,
      canManageTasks: true,
      canManageDocuments: true,
    },
    createdAt: '2026-07-01T00:00:00.000Z',
  },
  {
    id: 'user-att-3',
    name: '김하은',
    email: 'hekim99@gmail.com',
    role: 'PROJECT_ADMIN',
    organization: '비전교회 청년부',
    phone: '010-9123-8821',
    isSuperAdmin: false,
    managedProjectIds: ['project-bali-2026'],
    projectRoles: {
      'project-bali-2026': 'PROJECT_ADMIN',
    },
    attendeeId: 'att-3',
    permissions: {
      canManageProjects: false,
      canManageSchedules: true,
      canManageMembers: true,
      canManageFinances: false,
      canManageAccommodations: true,
      canManageVehicles: true,
      canManageVenues: true,
      canManageVendors: true,
      canManageTasks: true,
      canManageDocuments: true,
    },
    createdAt: '2026-07-01T00:00:00.000Z',
  },
  {
    id: 'user-att-4',
    name: '강태석',
    email: 'tskang@daum.net',
    role: 'FINANCE_ADMIN',
    organization: '비전교회 청년부',
    phone: '010-4490-8812',
    isSuperAdmin: false,
    managedProjectIds: ['project-bali-2026'],
    projectRoles: {
      'project-bali-2026': 'FINANCE_ADMIN',
    },
    attendeeId: 'att-4',
    permissions: {
      canManageProjects: false,
      canManageSchedules: false,
      canManageMembers: false,
      canManageFinances: true,
      canManageAccommodations: false,
      canManageVehicles: false,
      canManageVenues: false,
      canManageVendors: false,
      canManageTasks: true,
      canManageDocuments: false,
    },
    createdAt: '2026-07-01T00:00:00.000Z',
  },
  ...initialAttendees.slice(4).map((att) => ({
    id: `user-${att.id}`,
    name: att.name,
    email: att.email || `${att.id}@visionchurch.kr`,
    role: 'TEAM_MEMBER' as const,
    organization: att.organization,
    phone: att.phone,
    isSuperAdmin: false,
    managedProjectIds: [] as string[],
    projectRoles: {} as Record<string, UserRole>,
    attendeeId: att.id,
    permissions: {
      canManageProjects: false,
      canManageSchedules: false,
      canManageMembers: false,
      canManageFinances: false,
      canManageAccommodations: false,
      canManageVehicles: false,
      canManageVenues: false,
      canManageVendors: false,
      canManageTasks: false,
      canManageDocuments: false,
    },
    createdAt: '2026-07-01T00:00:00.000Z',
  })),
];

export const fallbackSummary = {
  totalEvents: initialEvents.length,
  totalAttendees: initialAttendees.length,
  confirmedAttendees: initialAttendees.filter((a) => a.status === '참여확정').length,
  totalBudget: 18500000,
  totalLodgingCapacity: initialAccommodations.reduce((sum, a) => sum + a.capacity, 0),
  assignedGuestsCount: initialAccommodations.reduce((sum, a) => sum + a.assignedAttendeeIds.length, 0),
  vehiclesCount: initialVehicles.length,
  totalVehicleCapacity: initialVehicles.reduce((sum, v) => sum + v.capacity, 0),
  assignedPassengersCount: initialVehicles.reduce((sum, v) => sum + (v.assignedAttendeeIds?.length || 0), 0),
  vehiclesCost: initialVehicles.reduce((sum, v) => sum + (v.cost || 0), 0),
  venuesCount: initialVenues.length,
  vendorsCount: initialVendors.length,
  totalTasks: initialTasks.length,
  pendingTasks: initialTasks.filter((t) => t.status !== '완료').length,
  completedTasks: initialTasks.filter((t) => t.status === '완료').length,
  totalDocuments: initialDocuments.length,
  sentDocuments: initialDocuments.filter((d) => d.status === '발송완료').length,
  pendingDocuments: initialDocuments.filter((d) => d.status !== '발송완료').length,
  totalBudgetIncome: initialBudget.reduce((sum, b) => sum + (b.income || 0), 0),
  totalBudgetExpense: initialBudget.reduce((sum, b) => sum + (b.expense || 0), 0),
  currentBudgetBalance:
    initialBudget.reduce((sum, b) => sum + (b.income || 0), 0) -
    initialBudget.reduce((sum, b) => sum + (b.expense || 0), 0),
  totalBudgetEntries: initialBudget.length,
};

export const fallbackMultiProjectCalendar: MultiProjectCalendarEntry[] = initialProjects.map((project) => {
  const projectEvents = initialMultiProjectEvents[project.id] || [];
  return {
    project: {
      ...project,
      isActive: project.id === 'project-bali-2026',
      stats: {
        totalEvents: projectEvents.length,
        totalAttendees: project.id === 'project-bali-2026' ? initialAttendees.length : 0,
        confirmedAttendees:
          project.id === 'project-bali-2026'
            ? initialAttendees.filter((a) => a.status === '참여확정' || a.status === '현지합류').length
            : 0,
        totalTasks: project.id === 'project-bali-2026' ? initialTasks.length : 0,
        completedTasks:
          project.id === 'project-bali-2026' ? initialTasks.filter((t) => t.status === '완료').length : 0,
        totalBudgetIncome:
          project.id === 'project-bali-2026'
            ? initialBudget.reduce((sum, b) => sum + (b.income || 0), 0)
            : 0,
        totalBudgetExpense:
          project.id === 'project-bali-2026'
            ? initialBudget.reduce((sum, b) => sum + (b.expense || 0), 0)
            : 0,
        currentBudgetBalance:
          project.id === 'project-bali-2026'
            ? initialBudget.reduce((sum, b) => sum + (b.income || 0), 0) -
              initialBudget.reduce((sum, b) => sum + (b.expense || 0), 0)
            : 0,
      },
    },
    events: projectEvents,
  };
});

