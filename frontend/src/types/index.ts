export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskSortField = 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'title' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface TeamMemberSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string;
}

export interface TeamMemberWithStats extends TeamMemberSummary {
  createdAt: string;
  updatedAt: string;
  stats: {
    totalTasks: number;
    todoCount: number;
    inProgressCount: number;
    completedCount: number;
    overdueCount: number;
  };
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeId: string | null;
  assignee: TeamMemberSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TaskListResponse {
  data: Task[];
  pagination: PaginationMeta;
}

export interface TaskFilters {
  search: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
  assigneeId: string;
  overdue: boolean;
  sortBy: TaskSortField;
  sortOrder: SortOrder;
  page: number;
  limit: number;
}

export interface TaskFormPayload {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeId: string | null;
}

export interface DashboardStats {
  total: number;
  countsByStatus: {
    TODO: number;
    IN_PROGRESS: number;
    COMPLETED: number;
  };
  countsByPriority: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
    URGENT: number;
  };
  overdueCount: number;
  dueSoonCount: number;
  unassignedCount: number;
  recentOverdueTasks: Task[];
  teamWorkload: Array<{
    id: string;
    name: string;
    role: string;
    avatarColor: string;
    activeCount: number;
    completedCount: number;
    overdueCount: number;
    totalCount: number;
  }>;
}
