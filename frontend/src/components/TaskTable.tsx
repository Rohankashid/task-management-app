import { AlertCircle, Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { cn } from '../lib/utils';
import { Task, TaskStatus, TeamMemberWithStats } from '../types';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { PriorityBadge } from './Badges';
import { createTaskColumns } from './tasks/taskColumns';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { DataTable } from './ui/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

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
  const columns = useMemo(
    () =>
      createTaskColumns({
        members,
        onView,
        onEdit,
        onDelete,
        onQuickStatusChange,
        onQuickAssigneeChange,
      }),
    [members, onView, onEdit, onDelete, onQuickStatusChange, onQuickAssigneeChange],
  );

  return (
    <DataTable
      columns={columns}
      data={tasks}
      getRowKey={(task) => task.id}
      loading={loading}
      emptyState={
        <Card className="flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900">
            No tasks match your filters
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try adjusting your search or filter criteria, or create a new task to get started.
          </p>
        </Card>
      }
      mobileRender={(task) => {
        const overdue = isTaskOverdue(task);
        return (
          <Card className="p-4">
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
                onValueChange={(value) => onQuickStatusChange(task, value as TaskStatus)}
              >
                <SelectTrigger
                  aria-label={`Change status for ${task.title}`}
                  className="h-8 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">To Do</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={task.assigneeId ?? 'UNASSIGNED'}
                onValueChange={(value) =>
                  onQuickAssigneeChange(task, value === 'UNASSIGNED' ? null : value)
                }
              >
                <SelectTrigger
                  aria-label={`Assign ${task.title}`}
                  className="h-8 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNASSIGNED">Unassigned</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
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
      }}
    />
  );
}
