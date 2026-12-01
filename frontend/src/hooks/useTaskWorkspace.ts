import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { createMember, fetchMembers } from '../api/members';
import {
  createTask,
  deleteTask,
  fetchDashboardStats,
  fetchTasks,
  updateTask,
} from '../api/tasks';
import {
  DashboardStats,
  PaginationMeta,
  Task,
  TaskFilters,
  TaskFormPayload,
  TaskStatus,
  TeamMemberWithStats,
} from '../types';
import { useDebounce } from './useDebounce';

export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: '',
  priority: '',
  assigneeId: '',
  overdue: false,
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
};

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

export function useTaskWorkspace() {
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [members, setMembers] = useState<TeamMemberWithStats[]>([]);

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  const loadMetadata = useCallback(async (signal?: AbortSignal) => {
    setLoadingDashboard(true);
    try {
      const [statsRes, membersRes] = await Promise.all([
        fetchDashboardStats(signal),
        fetchMembers(signal),
      ]);
      setDashboard(statsRes);
      setMembers(membersRes);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        toast.error('Failed to load workspace summary', {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const loadTasks = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingTasks(true);
      try {
        const res = await fetchTasks(
          { ...filters, search: debouncedSearch },
          signal,
        );
        setTasks(res.data);
        setPagination(res.pagination);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast.error('Failed to load tasks', {
            description: err instanceof Error ? err.message : undefined,
          });
        }
      } finally {
        setLoadingTasks(false);
      }
    },
    [
      debouncedSearch,
      filters.status,
      filters.priority,
      filters.assigneeId,
      filters.overdue,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadMetadata(controller.signal);
    return () => controller.abort();
  }, [loadMetadata]);

  useEffect(() => {
    const controller = new AbortController();
    void loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadTasks(), loadMetadata()]);
  }, [loadTasks, loadMetadata]);

  const updateFilters = useCallback((patch: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const saveTask = useCallback(
    async (editingId: string | null, payload: TaskFormPayload) => {
      if (editingId) {
        await updateTask(editingId, payload);
        toast.success('Task updated', {
          description: `"${payload.title}" has been saved.`,
        });
      } else {
        await createTask(payload);
        toast.success('Task created', {
          description: `"${payload.title}" added to the board.`,
        });
      }
      await refreshAll();
    },
    [refreshAll],
  );

  const quickUpdateStatus = useCallback(
    async (task: Task, status: TaskStatus) => {
      try {
        await updateTask(task.id, { status });
        toast.success('Status updated', {
          description: `"${task.title}" → ${status.replace('_', ' ')}`,
        });
        await refreshAll();
      } catch (err) {
        toast.error('Could not update status', {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    },
    [refreshAll],
  );

  const quickUpdateAssignee = useCallback(
    async (task: Task, assigneeId: string | null) => {
      try {
        await updateTask(task.id, { assigneeId });
        const memberName =
          members.find((m) => m.id === assigneeId)?.name ?? 'Unassigned';
        toast.success('Assignee updated', {
          description: `"${task.title}" → ${memberName}`,
        });
        await refreshAll();
      } catch (err) {
        toast.error('Could not update assignee', {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    },
    [members, refreshAll],
  );

  const removeTask = useCallback(
    async (task: Task) => {
      try {
        await deleteTask(task.id);
        toast.success('Task deleted', {
          description: `"${task.title}" was removed.`,
        });
        await refreshAll();
      } catch (err) {
        toast.error('Could not delete task', {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    },
    [refreshAll],
  );

  const addMember = useCallback(
    async (payload: { name: string; email: string; role: string }) => {
      await createMember(payload);
      toast.success('Team member added', {
        description: `${payload.name} joined the workspace.`,
      });
      await loadMetadata();
    },
    [loadMetadata],
  );

  return {
    filters,
    tasks,
    pagination,
    dashboard,
    members,
    loadingTasks,
    loadingDashboard,
    updateFilters,
    resetFilters,
    saveTask,
    quickUpdateStatus,
    quickUpdateAssignee,
    removeTask,
    addMember,
  };
}
