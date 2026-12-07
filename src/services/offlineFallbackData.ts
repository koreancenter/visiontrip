import {
  initialProjects,
  initialCebuEvents,
  initialCebuAttendees,
  initialCebuAccommodations,
  initialCebuVehicles,
  initialCebuVenues,
  initialCebuVendors,
  initialCebuTasks,
  initialCebuDocuments,
  initialCebuBudget,
  initialProjectDatasets,
  initialSeedUsers,
  initialProjectMemberships,
  initialMultiProjectEvents,
} from '../../server/data/seed';
import { MultiProjectCalendarEntry, ProjectMembership, UserAccount } from '../types';
import { DEFAULT_ROLE_PERMISSIONS } from '../utils/permissions';

/**
 * Canonical Single-Source-of-Truth Re-Exports
 * Eliminates duplicate data definitions between server and client offline storage
 */
export const fallbackProjects = initialProjects;
export const fallbackEvents = initialCebuEvents;
export const fallbackAttendees = initialCebuAttendees;
export const fallbackAccommodations = initialCebuAccommodations;
export const fallbackVehicles = initialCebuVehicles;
export const fallbackVenues = initialCebuVenues;
export const fallbackVendors = initialCebuVendors;
export const fallbackTasks = initialCebuTasks;
export const fallbackDocuments = initialCebuDocuments;
export const fallbackBudget = initialCebuBudget;
export const fallbackProjectDatasets = initialProjectDatasets;
export const fallbackProjectMemberships: ProjectMembership[] = initialProjectMemberships.map((m) => ({
  ...m,
}));

export const fallbackUsers: UserAccount[] = initialSeedUsers.map((seedUser) => {
  const userMemberships = fallbackProjectMemberships.filter((m) => m.userId === seedUser.id);
  const projectRoles: Record<string, 'PROJECT_ADMIN' | 'MEMBER'> = {};
  const managedProjectIds: string[] = [];
  userMemberships.forEach((m) => {
    projectRoles[m.projectId] = m.projectRole;
    if (m.projectRole === 'PROJECT_ADMIN') {
      managedProjectIds.push(m.projectId);
    }
  });

  return {
    id: seedUser.id,
    name: seedUser.name,
    email: seedUser.email,
    role: seedUser.role,
    organization: seedUser.organization,
    phone: seedUser.phone,
    isSuperAdmin: seedUser.isSuperAdmin,
    managedProjectIds: seedUser.isSuperAdmin ? ['*'] : managedProjectIds,
    projectRoles,
    attendeeId: seedUser.attendeeId,
    permissions: seedUser.isSuperAdmin
      ? { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN }
      : { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
    createdAt: seedUser.createdAt,
  };
});

export const fallbackCurrentUser: UserAccount = fallbackUsers[0];

export const fallbackSummary = {
  totalEvents: fallbackEvents.length,
  totalAttendees: fallbackAttendees.length,
  confirmedAttendees: fallbackAttendees.filter(
    (a) => a.status === '참여확정' || a.status === '현지합류'
  ).length,
  totalBudget: fallbackProjects[0]?.estimatedBudget || 9000000,
  totalLodgingCapacity: fallbackAccommodations.reduce((sum, a) => sum + a.capacity, 0),
  assignedGuestsCount: fallbackAccommodations.reduce((sum, a) => sum + a.assignedAttendeeIds.length, 0),
  vehiclesCount: fallbackVehicles.length,
  totalVehicleCapacity: fallbackVehicles.reduce((sum, v) => sum + v.capacity, 0),
  assignedPassengersCount: fallbackVehicles.reduce(
    (sum, v) => sum + (v.assignedAttendeeIds?.length || 0),
    0
  ),
  vehiclesCost: fallbackVehicles.reduce((sum, v) => sum + (v.cost || 0), 0),
  venuesCount: fallbackVenues.length,
  vendorsCount: fallbackVendors.length,
  totalTasks: fallbackTasks.length,
  pendingTasks: fallbackTasks.filter((t) => t.status !== '완료').length,
  completedTasks: fallbackTasks.filter((t) => t.status === '완료').length,
  totalDocuments: fallbackDocuments.length,
  sentDocuments: fallbackDocuments.filter((d) => d.status === '발송완료').length,
  pendingDocuments: fallbackDocuments.filter((d) => d.status !== '발송완료').length,
  totalBudgetIncome: fallbackBudget.reduce((sum, b) => sum + (b.income || 0), 0),
  totalBudgetExpense: fallbackBudget.reduce((sum, b) => sum + (b.expense || 0), 0),
  currentBudgetBalance:
    fallbackBudget.reduce((sum, b) => sum + (b.income || 0), 0) -
    fallbackBudget.reduce((sum, b) => sum + (b.expense || 0), 0),
  totalBudgetEntries: fallbackBudget.length,
};

export const fallbackMultiProjectCalendar: MultiProjectCalendarEntry[] = initialProjects.map((project) => {
  const projectEvents = initialMultiProjectEvents[project.id] || [];
  const dataset = initialProjectDatasets[project.id];
  const attList = dataset?.attendees || [];
  const taskList = dataset?.tasks || [];
  const budgetList = dataset?.budget || [];
  const totalBudgetIncome = budgetList.reduce((sum, b) => sum + (b.income || 0), 0);
  const totalBudgetExpense = budgetList.reduce((sum, b) => sum + (b.expense || 0), 0);

  return {
    project: {
      ...project,
      isActive: project.id === 'project-cebu-2026',
      stats: {
        totalEvents: projectEvents.length,
        totalAttendees: attList.length,
        confirmedAttendees: attList.filter(
          (a) => a.status === '참여확정' || a.status === '현지합류'
        ).length,
        totalTasks: taskList.length,
        completedTasks: taskList.filter((t) => t.status === '완료').length,
        totalBudgetIncome,
        totalBudgetExpense,
        currentBudgetBalance: totalBudgetIncome - totalBudgetExpense,
      },
    },
    events: projectEvents,
  };
});

