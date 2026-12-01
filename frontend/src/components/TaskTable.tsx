import { AlertCircle, Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Task, TaskStatus, TeamMemberWithStats } from '../types';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { Avatar, PriorityBadge } from './Badges';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Select } from './ui/fields';

interface TaskTableProps {
  tasks: Task[];
  members: TeamMemberWithStats[];
  loading: boolean;
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickStatusChange: (task: Task, status: TaskStatus) => void;
  onQuickAssigneeChange: (task: Task, assigneeId: string | null) => void;
}

export function TaskTable({
  tasks,
  members,
  loading,
  onView,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onQuickAssigneeChange,
}: TaskTableProps) {
  if (loading && tasks.length === 0) {
    return (
      <Card className="divide-y divide-slate-100 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 p-4">
            <div className="space-y-2">
              <div className="h-4 w-52 animate-pulse rounded bg-slate-200 sm:w-72" />
              <div className="h-3 w-36 animate-pulse rounded bg-slate-100 sm:w-48" />
            </div>
            <div className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </Card>
    );
  }

  if (tasks.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
        <p className="text-base font-semibold text-slate-900">No tasks match your filters</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Try adjusting your search or filter criteria, or create a new task to get started.
        </p>
      </Card>
    );
  }

  return (
    <>
      {/* Mobile Card List (< md) */}
      <div className="space-y-3 md:hidden">
        {tasks.map((task) => {
          const overdue = isTaskOverdue(task);
          return (
            <Card key={task.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onView(task)}
                  className="min-w-0 flex-1 text-left"
                >
                  <h3 className="text-sm font-semibold text-slate-900 hover:text-indigo-600">
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}
                </button>
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Select
                  value={task.status}
                  onChange={(e) =>
                    onQuickStatusChange(task, e.target.value as TaskStatus)
                  }
                  aria-label={`Change status for ${task.title}`}
                  className="h-8 text-xs"
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </Select>

                <Select
                  value={task.assigneeId ?? ''}
                  onChange={(e) =>
                    onQuickAssigneeChange(
                      task,
                      e.target.value ? e.target.value : null,
                    )
                  }
                  aria-label={`Assign ${task.title}`}
                  className="h-8 text-xs"
                >
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                <div
                  className={cn(
                    'inline-flex items-center gap-1.5 text-xs',
                    overdue ? 'font-semibold text-rose-600' : 'text-slate-500',
                  )}
                >
                  {overdue ? (
                    <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                  ) : (
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>{formatDate(task.dueDate)}</span>
                  {overdue && (
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                      Overdue
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onView(task)}
                    aria-label={`View ${task.title}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit ${task.title}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(task)}
                    aria-label={`Delete ${task.title}`}
                    className="hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Desktop Aligned Table (>= md) */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="w-[34%] px-4 py-3">Task</th>
                <th scope="col" className="w-[15%] px-4 py-3">Status</th>
                <th scope="col" className="w-[11%] px-4 py-3">Priority</th>
                <th scope="col" className="w-[17%] px-4 py-3">Assignee</th>
                <th scope="col" className="w-[13%] px-4 py-3">Due Date</th>
                <th scope="col" className="w-[10%] px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {tasks.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <tr
                    key={task.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <button
                        type="button"
                        onClick={() => onView(task)}
                        className="block w-full cursor-pointer truncate text-left font-medium text-slate-900 hover:text-indigo-600"
                      >
                        {task.title}
                      </button>
                      {task.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <Select
                        value={task.status}
                        onChange={(e) =>
                          onQuickStatusChange(task, e.target.value as TaskStatus)
                        }
                        aria-label={`Change status for ${task.title}`}
                        className="h-8 bg-slate-50/70 text-xs font-medium"
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </Select>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <PriorityBadge priority={task.priority} />
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-center gap-2">
                        {task.assignee && (
                          <Avatar
                            name={task.assignee.name}
                            color={task.assignee.avatarColor}
                          />
                        )}
                        <Select
                          value={task.assigneeId ?? ''}
                          onChange={(e) =>
                            onQuickAssigneeChange(
                              task,
                              e.target.value ? e.target.value : null,
                            )
                          }
                          aria-label={`Assign ${task.title}`}
                          className="h-8 border-transparent bg-transparent px-1.5 text-xs font-medium shadow-none hover:border-slate-200 hover:bg-white"
                        >
                          <option value="">Unassigned</option>
                          {members.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.name}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs',
                          overdue ? 'font-semibold text-rose-600' : 'text-slate-600',
                        )}
                      >
                        {overdue ? (
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                        ) : (
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate">{formatDate(task.dueDate)}</span>
                      </div>
                      {overdue && (
                        <span className="mt-0.5 inline-block rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                          Overdue
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onView(task)}
                          title="View details"
                          aria-label={`View ${task.title}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(task)}
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                          className="hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(task)}
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                          className="hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
