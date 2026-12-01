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
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-lg border border-zinc-200 bg-white" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="h-36 animate-pulse rounded-lg border border-zinc-200 bg-white" />
          <div className="h-36 animate-pulse rounded-lg border border-zinc-200 bg-white" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const completionPct =
    stats.total > 0
      ? Math.round((stats.countsByStatus.COMPLETED / stats.total) * 100)
      : 0;

  const maxMemberTasks = Math.max(
    1,
    ...stats.teamWorkload.map((m) => m.totalCount),
  );

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      sub: `${completionPct}% done`,
      icon: Layers,
      iconColor: 'text-zinc-500',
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
      iconColor: 'text-zinc-500',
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
      iconColor: 'text-sky-600',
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
      iconColor: 'text-emerald-600',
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
      iconColor: stats.overdueCount > 0 ? 'text-rose-600' : 'text-zinc-400',
      active: activeOverdue,
      highlightDanger: stats.overdueCount > 0,
      onClick: () => {
        onFilterStatus('');
        onFilterOverdue(!activeOverdue);
      },
    },
  ];

  return (
    <section aria-label="Dashboard summary" className="space-y-3">
      {/* Unified Metric Strip */}
      <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-zinc-200 bg-white sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-zinc-200">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isLastOnMobile = index === 4;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className={cn(
                'relative flex cursor-pointer flex-col justify-between border-b border-zinc-100 px-4 py-3 text-left transition-colors hover:bg-zinc-50/90 lg:border-b-0',
                isLastOnMobile && 'col-span-2 sm:col-span-1',
                card.active && 'bg-zinc-50/90',
              )}
            >
              {card.active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-zinc-900"
                />
              )}
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-500">{card.label}</span>
                <Icon className={cn('h-3.5 w-3.5', card.iconColor)} />
              </div>
              <div className="mt-1.5 flex w-full items-baseline justify-between gap-2">
                <span
                  className={cn(
                    'text-xl font-semibold tracking-tight tabular-nums',
                    card.highlightDanger ? 'text-rose-600' : 'text-zinc-900',
                  )}
                >
                  {card.value}
                </span>
                <span className="truncate text-[11px] text-zinc-400">
                  {card.sub}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Insights Row */}
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              <CardTitle>Overdue Tasks</CardTitle>
            </div>
            {stats.overdueCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onFilterStatus('');
                  onFilterOverdue(true);
                }}
                className="cursor-pointer text-xs font-medium text-zinc-600 hover:text-zinc-900"
              >
                Filter all ({stats.overdueCount})
              </button>
            )}
          </CardHeader>
          <CardContent className="pt-2">
            {stats.recentOverdueTasks.length === 0 ? (
              <p className="py-4 text-center text-xs text-zinc-500">
                No overdue tasks right now.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {stats.recentOverdueTasks.slice(0, 4).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => onViewTask(task)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-1.5 py-2 text-left transition-colors hover:bg-zinc-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-zinc-900">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-rose-600">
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
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-300" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-zinc-100">
            <CardTitle>Team Workload</CardTitle>
            <span className="text-[11px] text-zinc-400">
              {activeAssigneeId ? 'Click again to clear' : 'Click to filter'}
            </span>
          </CardHeader>
          <CardContent className="pt-2.5">
            {stats.teamWorkload.length === 0 ? (
              <p className="py-4 text-center text-xs text-zinc-500">
                No team members yet.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {stats.teamWorkload.slice(0, 5).map((member) => {
                  const isSelected = activeAssigneeId === member.id;
                  const activeWidth = Math.round(
                    (member.activeCount / maxMemberTasks) * 100,
                  );
                  const doneWidth = Math.round(
                    (member.completedCount / maxMemberTasks) * 100,
                  );

                  return (
                    <li key={member.id}>
                      <button
                        type="button"
                        onClick={() =>
                          onFilterAssignee(isSelected ? '' : member.id)
                        }
                        className={cn(
                          'w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition-colors',
                          isSelected
                            ? 'bg-zinc-100 ring-1 ring-zinc-300'
                            : 'hover:bg-zinc-50',
                        )}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <Avatar name={member.name} color={member.avatarColor} />
                            <span className="truncate font-medium text-zinc-900">
                              {member.name}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-[11px] tabular-nums text-zinc-500">
                            <span>{member.activeCount} active</span>
                            <span>• {member.completedCount} done</span>
                            {member.overdueCount > 0 && (
                              <span className="font-semibold text-rose-600">
                                • {member.overdueCount} overdue
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                          <div
                            className="bg-zinc-700 transition-all"
                            style={{ width: `${activeWidth}%` }}
                          />
                          <div
                            className="bg-emerald-500 transition-all"
                            style={{ width: `${doneWidth}%` }}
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
