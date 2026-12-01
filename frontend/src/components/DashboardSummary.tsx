import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Layers,
  ListTodo,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { DashboardStats, Task, TaskStatus } from '../types';
import { formatDate } from '../utils/taskHelpers';
import { Avatar, PriorityBadge } from './Badges';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface DashboardSummaryProps {
  stats: DashboardStats | null;
  loading: boolean;
  activeStatus: TaskStatus | '';
  activeOverdue: boolean;
  activeAssigneeId: string;
  onFilterStatus: (status: TaskStatus | '') => void;
  onFilterOverdue: (overdue: boolean) => void;
  onFilterAssignee: (assigneeId: string) => void;
  onViewTask: (task: Task) => void;
}

export function DashboardSummary({
  stats,
  loading,
  activeStatus,
  activeOverdue,
  activeAssigneeId,
  onFilterStatus,
  onFilterOverdue,
  onFilterAssignee,
  onViewTask,
}: DashboardSummaryProps) {
  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const completionPct =
    stats.total > 0
      ? Math.round((stats.countsByStatus.COMPLETED / stats.total) * 100)
      : 0;

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      sub: `${completionPct}% done`,
      icon: Layers,
      accent: 'text-indigo-600 bg-indigo-50',
      active: !activeStatus && !activeOverdue && !activeAssigneeId,
      onClick: () => {
        onFilterStatus('');
        onFilterOverdue(false);
        onFilterAssignee('');
      },
    },
    {
      label: 'To Do',
      value: stats.countsByStatus.TODO,
      sub: `${stats.unassignedCount} unassigned`,
      icon: ListTodo,
      accent: 'text-slate-600 bg-slate-100',
      active: activeStatus === 'TODO' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'TODO' ? '' : 'TODO');
      },
    },
    {
      label: 'In Progress',
      value: stats.countsByStatus.IN_PROGRESS,
      sub: `${stats.dueSoonCount} due soon`,
      icon: Clock,
      accent: 'text-blue-600 bg-blue-50',
      active: activeStatus === 'IN_PROGRESS' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'IN_PROGRESS' ? '' : 'IN_PROGRESS');
      },
    },
    {
      label: 'Completed',
      value: stats.countsByStatus.COMPLETED,
      sub: `${completionPct}% rate`,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
      active: activeStatus === 'COMPLETED' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'COMPLETED' ? '' : 'COMPLETED');
      },
    },
    {
      label: 'Overdue',
      value: stats.overdueCount,
      sub: stats.overdueCount > 0 ? 'Needs attention' : 'On track',
      icon: AlertTriangle,
      accent: 'text-rose-600 bg-rose-50',
      active: activeOverdue,
      highlightDanger: stats.overdueCount > 0,
      onClick: () => {
        onFilterStatus('');
        onFilterOverdue(!activeOverdue);
      },
    },
  ];

  return (
    <section aria-label="Dashboard summary" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isLastOnMobile = index === 4;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className={cn(
                'group flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all hover:shadow-sm',
                isLastOnMobile && 'col-span-2 sm:col-span-1',
                card.active
                  ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300',
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <span className={cn('rounded-lg p-1.5', card.accent)}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex w-full items-baseline justify-between gap-2">
                <span
                  className={cn(
                    'text-2xl font-bold tracking-tight tabular-nums',
                    card.highlightDanger ? 'text-rose-600' : 'text-slate-900',
                  )}
                >
                  {card.value}
                </span>
                <span className="truncate text-[11px] font-medium text-slate-400">
                  {card.sub}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Insights Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              <CardTitle>Overdue Tasks</CardTitle>
            </div>
            {stats.overdueCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onFilterStatus('');
                  onFilterOverdue(true);
                }}
                className="cursor-pointer text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all ({stats.overdueCount})
              </button>
            )}
          </CardHeader>
          <CardContent>
            {stats.recentOverdueTasks.length === 0 ? (
              <div className="flex h-28 items-center justify-center rounded-lg bg-slate-50 text-xs font-medium text-slate-500">
                No overdue tasks right now. Great job!
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {stats.recentOverdueTasks.slice(0, 4).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => onViewTask(task)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-rose-600">
                          Due {formatDate(task.dueDate)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        {task.assignee && (
                          <Avatar
                            name={task.assignee.name}
                            color={task.assignee.avatarColor}
                          />
                        )}
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Team Workload</CardTitle>
            <span className="text-xs text-slate-400">Click member to filter</span>
          </CardHeader>
          <CardContent>
            {stats.teamWorkload.length === 0 ? (
              <div className="flex h-28 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-500">
                No team members yet.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {stats.teamWorkload.slice(0, 5).map((member) => {
                  const isSelected = activeAssigneeId === member.id;
                  const total = Math.max(member.totalCount, 1);
                  const activePct = Math.round((member.activeCount / total) * 100);
                  const donePct = Math.round((member.completedCount / total) * 100);

                  return (
                    <li key={member.id}>
                      <button
                        type="button"
                        onClick={() =>
                          onFilterAssignee(isSelected ? '' : member.id)
                        }
                        className={cn(
                          'w-full cursor-pointer rounded-lg px-2 py-1.5 text-left transition-colors',
                          isSelected
                            ? 'bg-indigo-50 ring-1 ring-indigo-300'
                            : 'hover:bg-slate-50',
                        )}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <Avatar name={member.name} color={member.avatarColor} />
                            <span className="truncate font-medium text-slate-900">
                              {member.name}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 tabular-nums text-slate-500">
                            <span>{member.activeCount} active</span>
                            {member.overdueCount > 0 && (
                              <span className="font-semibold text-rose-600">
                                • {member.overdueCount} overdue
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="bg-indigo-500 transition-all"
                            style={{ width: `${activePct}%` }}
                          />
                          <div
                            className="bg-emerald-500 transition-all"
                            style={{ width: `${donePct}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
