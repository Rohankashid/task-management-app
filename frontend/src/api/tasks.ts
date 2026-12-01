import {
  DashboardStats,
  Task,
  TaskFilters,
  TaskFormPayload,
  TaskListResponse,
} from '../types';
import { apiRequest } from './client';

export async function fetchTasks(
  filters: TaskFilters,
  signal?: AbortSignal,
): Promise<TaskListResponse> {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId);
  if (filters.overdue) params.set('overdue', 'true');
  params.set('sortBy', filters.sortBy);
  params.set('sortOrder', filters.sortOrder);
  params.set('page', String(filters.page));
  params.set('limit', String(filters.limit));

  return apiRequest<TaskListResponse>(`/tasks?${params.toString()}`, { signal });
}

export async function fetchDashboardStats(signal?: AbortSignal): Promise<DashboardStats> {
  const res = await apiRequest<{ data: DashboardStats }>('/tasks/dashboard', { signal });
  return res.data;
}

export async function createTask(payload: TaskFormPayload): Promise<Task> {
  const res = await apiRequest<{ data: Task }>('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateTask(
  id: string,
  payload: Partial<TaskFormPayload>,
): Promise<Task> {
  const res = await apiRequest<{ data: Task }>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteTask(id: string): Promise<void> {
  return apiRequest<void>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
