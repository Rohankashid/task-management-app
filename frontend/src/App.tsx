import { CheckSquare, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { DashboardSummary } from './components/DashboardSummary';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Pagination } from './components/Pagination';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TaskFiltersBar } from './components/TaskFiltersBar';
import { TaskModal } from './components/TaskModal';
import { TaskTable } from './components/TaskTable';
import { TeamMembersView } from './components/TeamMembersView';
import { Button } from './components/ui/button';
import { useTaskWorkspace } from './hooks/useTaskWorkspace';
import { cn } from './lib/utils';
import { Task } from './types';

type ActiveTab = 'tasks' | 'team';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tasks');
  const {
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
  } = useTaskWorkspace();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultAssigneeId, setDefaultAssigneeId] = useState<string | undefined>(undefined);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const handleOpenCreateModal = (assigneeId?: string) => {
    setEditingTask(null);
    setDefaultAssigneeId(assigneeId);
    setIsTaskModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50/70">
      <Toaster position="bottom-right" richColors closeButton />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white">
                <CheckSquare className="h-4 w-4" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-zinc-900">
                TaskFlow
              </span>
            </div>

            <nav className="flex items-center gap-1" aria-label="Primary navigation">
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={cn(
                  'cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                  activeTab === 'tasks'
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900',
                )}
              >
                Dashboard & Tasks
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('team')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                  activeTab === 'team'
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900',
                )}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Team ({members.length})</span>
              </button>
            </nav>
          </div>

          <Button type="button" onClick={() => handleOpenCreateModal()}>
            <Plus className="h-3.5 w-3.5" />
            <span>New Task</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl space-y-4 px-4 py-5 sm:px-6 lg:px-8">
        {activeTab === 'tasks' ? (
          <>
            <DashboardSummary
              stats={dashboard}
              loading={loadingDashboard}
              activeStatus={filters.status}
              activeOverdue={filters.overdue}
              activeAssigneeId={filters.assigneeId}
              onFilterStatus={(status) => updateFilters({ status, page: 1 })}
              onFilterOverdue={(overdue) => updateFilters({ overdue, page: 1 })}
              onFilterAssignee={(assigneeId) => updateFilters({ assigneeId, page: 1 })}
              onViewTask={(task) => setViewingTask(task)}
            />

            <TaskFiltersBar
              filters={filters}
              members={members}
              onChange={updateFilters}
              onReset={resetFilters}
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
              onQuickStatusChange={quickUpdateStatus}
              onQuickAssigneeChange={quickUpdateAssignee}
            />

            <Pagination
              pagination={pagination}
              onPageChange={(page) => updateFilters({ page })}
              onLimitChange={(limit) => updateFilters({ limit, page: 1 })}
            />
          </>
        ) : (
          <TeamMembersView
            members={members}
            onFilterByMember={(memberId) => {
              updateFilters({ assigneeId: memberId, page: 1 });
              setActiveTab('tasks');
            }}
            onAssignNewTask={(memberId) => handleOpenCreateModal(memberId)}
            onCreateMember={addMember}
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
        onSubmit={(payload) => saveTask(editingTask?.id ?? null, payload)}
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
        onConfirm={removeTask}
      />
    </div>
  );
}

export default App;
