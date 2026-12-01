import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Plus, Users, X } from 'lucide-react';
import { createMember, fetchMembers } from './api/members';
import {
  createTask,
  deleteTask,
  fetchDashboardStats,
  fetchTasks,
  updateTask,
} from './api/tasks';
import { DashboardSummary } from './components/DashboardSummary';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Pagination } from './components/Pagination';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TaskFiltersBar } from './components/TaskFiltersBar';
import { TaskModal } from './components/TaskModal';
import { TaskTable } from './components/TaskTable';
import { TeamMembersView } from './components/TeamMembersView';
import { useDebounce } from './hooks/useDebounce';
import {
  DashboardStats,
  PaginationMeta,
  Task,
  TaskFilters,
  TaskFormPayload,
  TaskStatus,
  TeamMemberWithStats,
} from './types';

const DEFAULT_FILTERS: TaskFilters = {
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

type ActiveTab = 'tasks' | 'team';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tasks');
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [members, setMembers] = useState<TeamMemberWithStats[]>([]);

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultAssigneeId, setDefaultAssigneeId] = useState<string | undefined>(undefined);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3500);
  }, []);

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
        setErrorBanner(
          err instanceof Error ? err.message : 'Failed to load dashboard data',
        );
      }
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const loadTasks = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingTasks(true);
      setErrorBanner(null);
      try {
        const res = await fetchTasks(
          { ...filters, search: debouncedSearch },
          signal,
        );
        setTasks(res.data);
        setPagination(res.pagination);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setErrorBanner(
            err instanceof Error ? err.message : 'Failed to load tasks',
          );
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

  const handleFilterChange = (patch: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleOpenCreateModal = (assigneeId?: string) => {
    setEditingTask(null);
    setDefaultAssigneeId(assigneeId);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (payload: TaskFormPayload) => {
    if (editingTask) {
      await updateTask(editingTask.id, payload);
      showToast('Task updated successfully');
    } else {
      await createTask(payload);
      showToast('Task created successfully');
    }
    await refreshAll();
  };

  const handleQuickStatusChange = async (task: Task, status: TaskStatus) => {
    try {
      await updateTask(task.id, { status });
      showToast(`Moved "${task.title}" to ${status.replace('_', ' ')}`);
      await refreshAll();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleQuickAssigneeChange = async (
    task: Task,
    assigneeId: string | null,
  ) => {
    try {
      await updateTask(task.id, { assigneeId });
      showToast('Assignee updated');
      await refreshAll();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update assignee');
    }
  };

  const handleDeleteTask = async (task: Task) => {
    try {
      await deleteTask(task.id);
      showToast(`Deleted "${task.title}"`);
      await refreshAll();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const handleCreateMember = async (payload: {
    name: string;
    email: string;
    role: string;
  }) => {
    await createMember(payload);
    showToast(`Added ${payload.name} to the team`);
    await loadMetadata();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <CheckSquare className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  TaskFlow
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Team Task Management
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-1" aria-label="Primary navigation">
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === 'tasks'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Dashboard & Tasks
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('team')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === 'team'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="h-4 w-4" />
                Team ({members.length})
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => handleOpenCreateModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {errorBanner && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'tasks' ? (
          <>
            <DashboardSummary
              stats={dashboard}
              loading={loadingDashboard}
              activeStatus={filters.status}
              activeOverdue={filters.overdue}
              onFilterStatus={(status) => handleFilterChange({ status, page: 1 })}
              onFilterOverdue={(overdue) => handleFilterChange({ overdue, page: 1 })}
            />

            <TaskFiltersBar
              filters={filters}
              members={members}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
            />

            <TaskTable
              tasks={tasks}
              members={members}
              loading={loadingTasks}
              onView={(task) => setViewingTask(task)}
              onEdit={(task) => {
                setEditingTask(task);
                setDefaultAssigneeId(undefined);
                setIsTaskModalOpen(true);
              }}
              onDelete={(task) => setDeletingTask(task)}
              onQuickStatusChange={handleQuickStatusChange}
              onQuickAssigneeChange={handleQuickAssigneeChange}
            />

            <Pagination
              pagination={pagination}
              onPageChange={(page) => handleFilterChange({ page })}
              onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
            />
          </>
        ) : (
          <TeamMembersView
            members={members}
            onFilterByMember={(memberId) => {
              handleFilterChange({ assigneeId: memberId, page: 1 });
              setActiveTab('tasks');
            }}
            onAssignNewTask={(memberId) => handleOpenCreateModal(memberId)}
            onCreateMember={handleCreateMember}
          />
        )}
      </main>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        initialTask={editingTask}
        defaultAssigneeId={defaultAssigneeId}
        members={members}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleSaveTask}
      />

      <TaskDetailModal
        task={viewingTask}
        onClose={() => setViewingTask(null)}
        onEdit={(task) => {
          setEditingTask(task);
          setIsTaskModalOpen(true);
        }}
        onDelete={(task) => setDeletingTask(task)}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleDeleteTask}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
