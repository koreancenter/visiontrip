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
} from '../types';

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

export const api = {
  // Summary
  async getSummary(): Promise<DashboardSummary> {
    const res = await fetch('/api/summary');
    if (!res.ok) throw new Error('Failed to fetch summary');
    return res.json();
  },

  async resetData(): Promise<void> {
    const res = await fetch('/api/reset-data', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset data');
  },

  // Events
  async getEvents(params?: { date?: string; month?: string }): Promise<ScheduleEvent[]> {
    const query = new URLSearchParams();
    if (params?.date) query.set('date', params.date);
    if (params?.month) query.set('month', params.month);
    const res = await fetch(`/api/events?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch events');
    return res.json();
  },

  async createEvent(event: Partial<ScheduleEvent>): Promise<ScheduleEvent> {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error('Failed to create event');
    return res.json();
  },

  async updateEvent(id: string, event: Partial<ScheduleEvent>): Promise<ScheduleEvent> {
    const res = await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error('Failed to update event');
    return res.json();
  },

  async deleteEvent(id: string): Promise<void> {
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete event');
  },

  async reorderEvents(orderedIds: string[], date?: string): Promise<void> {
    const res = await fetch('/api/events-reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds, date }),
    });
    if (!res.ok) throw new Error('Failed to reorder events');
  },

  async resetEventsOrder(date: string): Promise<void> {
    const res = await fetch('/api/events-reset-order', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date }),
    });
    if (!res.ok) throw new Error('Failed to reset events order');
  },

  async autoCompletePastEvents(params?: { targetDate?: string; targetTime?: string }): Promise<{ count: number; updatedEvents: ScheduleEvent[]; message: string }> {
    const res = await fetch('/api/events/auto-complete-past', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) throw new Error('Failed to auto-complete past events');
    return res.json();
  },

  async archivePastEvents(params?: { targetDate?: string; targetTime?: string; onlyCompleted?: boolean }): Promise<{ count: number; updatedEvents: ScheduleEvent[]; message: string }> {
    const res = await fetch('/api/events/archive-past', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) throw new Error('Failed to archive past events');
    return res.json();
  },

  async toggleArchiveEvent(id: string, isArchived: boolean): Promise<ScheduleEvent> {
    const res = await fetch(`/api/events/${id}/archive`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isArchived }),
    });
    if (!res.ok) throw new Error('Failed to toggle archive status');
    return res.json();
  },

  async batchUpdateEvents(updates: ScheduleEvent[]): Promise<void> {
    const res = await fetch('/api/events-batch-update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates }),
    });
    if (!res.ok) throw new Error('Failed to batch update events');
  },

  // Attendees
  async getAttendees(): Promise<Attendee[]> {
    const res = await fetch('/api/attendees');
    if (!res.ok) throw new Error('Failed to fetch attendees');
    return res.json();
  },

  async createAttendee(attendee: Partial<Attendee>): Promise<Attendee> {
    const res = await fetch('/api/attendees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attendee),
    });
    if (!res.ok) throw new Error('Failed to create attendee');
    return res.json();
  },

  async updateAttendee(id: string, attendee: Partial<Attendee>): Promise<Attendee> {
    const res = await fetch(`/api/attendees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attendee),
    });
    if (!res.ok) throw new Error('Failed to update attendee');
    return res.json();
  },

  async deleteAttendee(id: string): Promise<void> {
    const res = await fetch(`/api/attendees/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete attendee');
  },

  // Accommodations
  async getAccommodations(): Promise<Accommodation[]> {
    const res = await fetch('/api/accommodations');
    if (!res.ok) throw new Error('Failed to fetch accommodations');
    return res.json();
  },

  async createAccommodation(acc: Partial<Accommodation>): Promise<Accommodation> {
    const res = await fetch('/api/accommodations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(acc),
    });
    if (!res.ok) throw new Error('Failed to create accommodation');
    return res.json();
  },

  async updateAccommodation(id: string, acc: Partial<Accommodation>): Promise<Accommodation> {
    const res = await fetch(`/api/accommodations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(acc),
    });
    if (!res.ok) throw new Error('Failed to update accommodation');
    return res.json();
  },

  async deleteAccommodation(id: string): Promise<void> {
    const res = await fetch(`/api/accommodations/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete accommodation');
  },

  // Vehicles (차량 관리)
  async getVehicles(): Promise<Vehicle[]> {
    const res = await fetch('/api/vehicles');
    if (!res.ok) throw new Error('Failed to fetch vehicles');
    return res.json();
  },

  async createVehicle(vehicle: Partial<Vehicle>): Promise<Vehicle> {
    const res = await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vehicle),
    });
    if (!res.ok) throw new Error('Failed to create vehicle');
    return res.json();
  },

  async updateVehicle(id: string, vehicle: Partial<Vehicle>): Promise<Vehicle> {
    const res = await fetch(`/api/vehicles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vehicle),
    });
    if (!res.ok) throw new Error('Failed to update vehicle');
    return res.json();
  },

  async deleteVehicle(id: string): Promise<void> {
    const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete vehicle');
  },

  async assignPassenger(vehicleId: string, attendeeId: string): Promise<Vehicle> {
    const res = await fetch(`/api/vehicles/${vehicleId}/assign-passenger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attendeeId }),
    });
    if (!res.ok) throw new Error('Failed to assign passenger');
    return res.json();
  },

  async removePassenger(vehicleId: string, attendeeId: string): Promise<Vehicle> {
    const res = await fetch(`/api/vehicles/${vehicleId}/remove-passenger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attendeeId }),
    });
    if (!res.ok) throw new Error('Failed to remove passenger');
    return res.json();
  },

  // Venues
  async getVenues(): Promise<Venue[]> {
    const res = await fetch('/api/venues');
    if (!res.ok) throw new Error('Failed to fetch venues');
    return res.json();
  },

  async createVenue(venue: Partial<Venue>): Promise<Venue> {
    const res = await fetch('/api/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(venue),
    });
    if (!res.ok) throw new Error('Failed to create venue');
    return res.json();
  },

  async updateVenue(id: string, venue: Partial<Venue>): Promise<Venue> {
    const res = await fetch(`/api/venues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(venue),
    });
    if (!res.ok) throw new Error('Failed to update venue');
    return res.json();
  },

  async deleteVenue(id: string): Promise<void> {
    const res = await fetch(`/api/venues/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete venue');
  },

  // Vendors
  async getVendors(): Promise<Vendor[]> {
    const res = await fetch('/api/vendors');
    if (!res.ok) throw new Error('Failed to fetch vendors');
    return res.json();
  },

  async createVendor(vendor: Partial<Vendor>): Promise<Vendor> {
    const res = await fetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendor),
    });
    if (!res.ok) throw new Error('Failed to create vendor');
    return res.json();
  },

  async updateVendor(id: string, vendor: Partial<Vendor>): Promise<Vendor> {
    const res = await fetch(`/api/vendors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendor),
    });
    if (!res.ok) throw new Error('Failed to update vendor');
    return res.json();
  },

  async deleteVendor(id: string): Promise<void> {
    const res = await fetch(`/api/vendors/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete vendor');
  },

  // Tasks (할 일 관리)
  async getTasks(): Promise<Task[]> {
    const res = await fetch('/api/tasks');
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
  },

  async createTask(task: Partial<Task>): Promise<Task> {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },

  async updateTask(id: string, task: Partial<Task>): Promise<Task> {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error('Failed to update task');
    return res.json();
  },

  async toggleTaskStatus(id: string): Promise<Task> {
    const res = await fetch(`/api/tasks/${id}/toggle`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to toggle task status');
    return res.json();
  },

  async deleteTask(id: string): Promise<void> {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete task');
  },

  // Official Documents (공문 관리)
  async getDocuments(params?: { category?: string; status?: string; search?: string; targetType?: string }): Promise<OfficialDocument[]> {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.status) query.set('status', params.status);
    if (params?.targetType) query.set('targetType', params.targetType);
    if (params?.search) query.set('search', params.search);
    const res = await fetch(`/api/documents?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch documents');
    return res.json();
  },

  async getDocument(id: string): Promise<OfficialDocument> {
    const res = await fetch(`/api/documents/${id}`);
    if (!res.ok) throw new Error('Failed to fetch document');
    return res.json();
  },

  async createDocument(doc: Partial<OfficialDocument>): Promise<OfficialDocument> {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) throw new Error('Failed to create document');
    return res.json();
  },

  async updateDocument(id: string, doc: Partial<OfficialDocument>): Promise<OfficialDocument> {
    const res = await fetch(`/api/documents/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) throw new Error('Failed to update document');
    return res.json();
  },

  async deleteDocument(id: string): Promise<void> {
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete document');
  },

  async sendDocumentEmail(id: string, payload: {
    toEmail: string;
    ccEmail?: string;
    subject?: string;
    customMessage?: string;
    attachSchedule?: boolean;
    attachAttendees?: boolean;
  }): Promise<{ success: boolean; message: string; document: OfficialDocument }> {
    const res = await fetch(`/api/documents/${id}/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: '이메일 발송에 실패했습니다.' }));
      throw new Error(err.error || '이메일 발송에 실패했습니다.');
    }
    return res.json();
  },

  async markDocumentChannel(id: string, channel: 'whatsapp' | 'kakaotalk'): Promise<{ success: boolean; document: OfficialDocument }> {
    const res = await fetch(`/api/documents/${id}/mark-channel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel }),
    });
    if (!res.ok) throw new Error('채널 전송 상태 기록에 실패했습니다.');
    return res.json();
  },

  // --- Budget (예산 관리) ---
  async getBudget(params?: { search?: string; type?: 'all' | 'income' | 'expense'; startDate?: string; endDate?: string }): Promise<BudgetItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);

    const res = await fetch(`/api/budget?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch budget');
    return res.json();
  },

  async createBudgetItem(item: Partial<BudgetItem>): Promise<BudgetItem> {
    const res = await fetch('/api/budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to create budget item');
    return res.json();
  },

  async updateBudgetItem(id: string, item: Partial<BudgetItem>): Promise<BudgetItem> {
    const res = await fetch(`/api/budget/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to update budget item');
    return res.json();
  },

  async deleteBudgetItem(id: string): Promise<void> {
    const res = await fetch(`/api/budget/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete budget item');
  },

  async batchImportBudget(items: Partial<BudgetItem>[], replaceAll = false): Promise<{ success: boolean; count: number; items: BudgetItem[] }> {
    const res = await fetch('/api/budget/batch-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, replaceAll }),
    });
    if (!res.ok) throw new Error('Failed to batch import budget');
    return res.json();
  },

  // Vision Trip Projects
  async getProjects(): Promise<{ activeProjectId: string; projects: ProjectWithStats[] }> {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },

  async getActiveProject(): Promise<{ activeProjectId: string; project: VisionTripProject }> {
    const res = await fetch('/api/projects/active');
    if (!res.ok) throw new Error('Failed to fetch active project');
    return res.json();
  },

  async createProject(params: {
    projectData: Partial<VisionTripProject>;
    copyFromActive?: boolean;
    activateNow?: boolean;
  }): Promise<{ success: boolean; message: string; project: VisionTripProject; activeProjectId: string }> {
    const res = await fetch('/api/projects', {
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
    const res = await fetch(`/api/projects/${id}/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to activate project');
    }
    return res.json();
  },

  async updateProject(id: string, updates: Partial<VisionTripProject>): Promise<{ success: boolean; message: string; project: VisionTripProject }> {
    const res = await fetch(`/api/projects/${id}`, {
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
    const res = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete project');
    }
    return res.json();
  },

  async duplicateProject(id: string, customName?: string): Promise<{ success: boolean; message: string; project: VisionTripProject }> {
    const res = await fetch(`/api/projects/${id}/duplicate`, {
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
    const res = await fetch('/api/auth/super-admin');
    if (!res.ok) throw new Error('Failed to fetch super admin status');
    return res.json();
  },

  async registerSuperAdmin(data: Partial<UserAccount>): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const res = await fetch('/api/auth/register-super-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to register super admin');
    }
    return res.json();
  },

  async login(identifier: string, password?: string): Promise<{ success: boolean; message: string; user: UserAccount; linkedAttendee: Attendee | null }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '로그인에 실패했습니다.');
    }
    return res.json();
  },

  async getCurrentUser(userId?: string): Promise<{ user: UserAccount; linkedAttendee: Attendee | null }> {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    const res = await fetch(`/api/auth/me${query}`);
    if (!res.ok) throw new Error('Failed to fetch current user');
    return res.json();
  },

  async getUsers(): Promise<{
    users: (UserAccount & {
      attendee: Attendee | null;
      assignedEventsCount: number;
      assignedTasksCount: number;
    })[];
    superAdminId?: string;
  }> {
    const res = await fetch('/api/auth/users');
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  async updateUserPermissions(
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>
  ): Promise<{ success: boolean; message: string; user: UserAccount }> {
    const res = await fetch(`/api/auth/users/${userId}/permissions`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, permissions }),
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
    const res = await fetch(`/api/auth/users/${userId}/profile`, {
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

  async resetUserPin(userId: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`/api/auth/users/${userId}/reset-pin`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to reset PIN');
    return res.json();
  },

  async switchUser(userId: string): Promise<{ success: boolean; message: string; user: UserAccount; linkedAttendee: Attendee | null }> {
    const res = await fetch('/api/auth/switch-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '사용자 전환에 실패했습니다.');
    }
    return res.json();
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    if (!res.ok) throw new Error('로그아웃 실패');
    return res.json();
  },
};
