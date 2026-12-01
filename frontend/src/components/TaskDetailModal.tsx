import { Calendar, Clock, Pencil, Trash2, User, X } from 'lucide-react';
import { Task } from '../types';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { Avatar, PriorityBadge, StatusBadge } from './Badges';

interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
}: TaskDetailModalProps) {
  if (!task) return null;

  const overdue = isTaskOverdue(task);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              {overdue && (
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                  Overdue
                </span>
              )}
            </div>
            <h2 id="detail-modal-title" className="text-lg font-semibold text-slate-900">
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </h3>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <User className="h-3.5 w-3.5" />
                Assignee
              </div>
              {task.assignee ? (
                <div className="flex items-center gap-2 font-medium text-slate-900">
                  <Avatar name={task.assignee.name} color={task.assignee.avatarColor} />
                  <span>{task.assignee.name}</span>
                </div>
              ) : (
                <span className="text-slate-500">Unassigned</span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Due Date
              </div>
              <p className={`font-medium ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>
                {formatDate(task.dueDate)}
              </p>
            </div>

            <div className="col-span-2 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Created {formatDate(task.createdAt)}</span>
              <span>•</span>
              <span>Updated {formatDate(task.updatedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(task);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Pencil className="h-4 w-4" />
              Edit Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
