import { Calendar, Clock, Pencil, Trash2, User } from 'lucide-react';
import { Task } from '../types';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { Avatar, PriorityBadge, StatusBadge } from './Badges';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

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
  const overdue = task ? isTaskOverdue(task) : false;

  return (
    <Dialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {task && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {overdue && (
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                    Overdue
                  </span>
                )}
              </div>
              <DialogTitle className="pt-1 text-lg">{task.title}</DialogTitle>
              <DialogDescription>Task details and assignment metadata</DialogDescription>
            </DialogHeader>

            <div className="space-y-5 px-6 py-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </h4>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {task.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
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

                <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 text-xs text-slate-400 sm:col-span-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Created {formatDate(task.createdAt)}</span>
                  <span>•</span>
                  <span>Updated {formatDate(task.updatedAt)}</span>
                </div>
              </div>
            </div>

            <DialogFooter className="sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  onClose();
                  onDelete(task);
                }}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button type="button" variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(task);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  Edit Task
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
