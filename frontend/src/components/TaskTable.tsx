import { AlertCircle, Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskStatus, TeamMemberWithStats } from '../types';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { Avatar, PriorityBadge } from './Badges';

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
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4">
              <div className="space-y-2">
                <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-6 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p className="text-base font-semibold text-slate-900">No tasks match your filters</p>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search or filter criteria, or create a new task.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Task</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Priority</th>
              <th scope="col" className="px-4 py-3">Assignee</th>
              <th scope="col" className="px-4 py-3">Due Date</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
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
                  <td className="max-w-md px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onView(task)}
                      className="text-left font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </button>
                    {task.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {task.description}
                      </p>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onQuickStatusChange(task, e.target.value as TaskStatus)
                      }
                      aria-label={`Change status for ${task.title}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      {task.assignee && (
                        <Avatar
                          name={task.assignee.name}
                          color={task.assignee.avatarColor}
                        />
                      )}
                      <select
                        value={task.assigneeId ?? ''}
                        onChange={(e) =>
                          onQuickAssigneeChange(
                            task,
                            e.target.value ? e.target.value : null,
                          )
                        }
                        aria-label={`Assign ${task.title}`}
                        className="max-w-[150px] truncate rounded-md border border-transparent bg-transparent py-1 text-xs font-medium text-slate-700 hover:border-slate-200 hover:bg-white focus:border-indigo-500 focus:bg-white focus:outline-none"
                      >
                        <option value="">Unassigned</option>
                        {members.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs ${
                        overdue
                          ? 'font-semibold text-rose-600'
                          : 'text-slate-600'
                      }`}
                    >
                      {overdue ? (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                      ) : (
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                      <span>{formatDate(task.dueDate)}</span>
                      {overdue && (
                        <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView(task)}
                        title="View details"
                        aria-label={`View ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        title="Edit task"
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
