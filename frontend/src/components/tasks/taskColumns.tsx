import { AlertCircle, Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Task, TaskStatus, TeamMemberWithStats } from '../../types';
import { formatDate, isTaskOverdue } from '../../utils/taskHelpers';
import { Avatar, PriorityBadge } from '../Badges';
import { Button } from '../ui/button';
import { DataTableColumn } from '../ui/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface TaskColumnHandlers {
  members: TeamMemberWithStats[];
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickStatusChange: (task: Task, status: TaskStatus) => void;
  onQuickAssigneeChange: (task: Task, assigneeId: string | null) => void;
}

export function createTaskColumns({
  members,
  onView,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onQuickAssigneeChange,
}: TaskColumnHandlers): DataTableColumn<Task>[] {
  return [
    {
      id: 'task',
      header: 'Task',
      headerClassName: 'w-[34%]',
      cell: (task) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onView(task)}
            className="block w-full cursor-pointer truncate text-left font-medium text-slate-900 hover:text-indigo-600"
          >
            {task.title}
          </button>
          {task.description && (
            <p className="mt-0.5 truncate text-xs text-slate-500">{task.description}</p>
          )}
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      headerClassName: 'w-[15%]',
      cell: (task) => (
        <Select
          value={task.status}
          onValueChange={(value) => onQuickStatusChange(task, value as TaskStatus)}
        >
          <SelectTrigger
            aria-label={`Change status for ${task.title}`}
            className="h-8 bg-slate-50/70 text-xs font-medium"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODO">To Do</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      id: 'priority',
      header: 'Priority',
      headerClassName: 'w-[11%]',
      cell: (task) => <PriorityBadge priority={task.priority} />,
    },
    {
      id: 'assignee',
      header: 'Assignee',
      headerClassName: 'w-[17%]',
      cell: (task) => (
        <div className="flex items-center gap-2">
          {task.assignee && (
            <Avatar name={task.assignee.name} color={task.assignee.avatarColor} />
          )}
          <Select
            value={task.assigneeId ?? 'UNASSIGNED'}
            onValueChange={(value) =>
              onQuickAssigneeChange(task, value === 'UNASSIGNED' ? null : value)
            }
          >
            <SelectTrigger
              aria-label={`Assign ${task.title}`}
              className="h-8 border-transparent bg-transparent px-1.5 text-xs font-medium shadow-none hover:border-slate-200 hover:bg-white"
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
      ),
    },
    {
      id: 'dueDate',
      header: 'Due Date',
      headerClassName: 'w-[13%]',
      cell: (task) => {
        const overdue = isTaskOverdue(task);
        return (
          <div>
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
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      headerClassName: 'w-[10%] text-right',
      cellClassName: 'text-right',
      cell: (task) => (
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
      ),
    },
  ];
}
