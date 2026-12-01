import { FormEvent, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import {
  Task,
  TaskFormPayload,
  TaskPriority,
  TaskStatus,
  TeamMemberWithStats,
} from '../types';
import { toDateInputValue } from '../utils/taskHelpers';
import { Button } from './ui/button';
import { DatePicker } from './ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input, Textarea } from './ui/fields';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface TaskModalProps {
  isOpen: boolean;
  initialTask: Task | null;
  defaultAssigneeId?: string;
  members: TeamMemberWithStats[];
  onClose: () => void;
  onSubmit: (payload: TaskFormPayload) => Promise<void>;
}

type FieldErrors = Partial<Record<'title' | 'description' | 'dueDate' | 'form', string>>;

function validateFields(values: {
  title: string;
  description: string;
  dueDate: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length > 200) {
    errors.title = 'Title must be at most 200 characters.';
  }

  if (values.description.trim().length > 5000) {
    errors.description = 'Description must be at most 5000 characters.';
  }

  if (values.dueDate) {
    const parsed = new Date(`${values.dueDate}T17:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Please enter a valid due date.';
    }
  }

  return errors;
}

export function TaskModal({
  isOpen,
  initialTask,
  defaultAssigneeId,
  members,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('UNASSIGNED');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
      setDueDate(toDateInputValue(initialTask.dueDate));
      setAssigneeId(initialTask.assigneeId ?? 'UNASSIGNED');
    } else {
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setDueDate('');
      setAssigneeId(defaultAssigneeId || 'UNASSIGNED');
    }
    setErrors({});
    setTouched({});
  }, [isOpen, initialTask, defaultAssigneeId]);

  function handleBlur(field: 'title' | 'description' | 'dueDate') {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateFields({ title, description, dueDate });
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ title: true, description: true, dueDate: true });

    const validationErrors = validateFields({ title, description, dueDate });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T17:00:00`).toISOString() : null,
        assigneeId: assigneeId === 'UNASSIGNED' ? null : assigneeId,
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.details)) {
        const mapped: FieldErrors = {};
        for (const item of err.details as Array<{ path?: string; message?: string }>) {
          if (item.path === 'title' || item.path === 'description' || item.path === 'dueDate') {
            mapped[item.path] = item.message || err.message;
          } else if (item.message) {
            mapped.form = item.message;
          }
        }
        setErrors(Object.keys(mapped).length > 0 ? mapped : { form: err.message });
      } else {
        setErrors({
          form: err instanceof Error ? err.message : 'Failed to save task',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
          <DialogDescription>
            {initialTask
              ? 'Update task details, status, priority, or assignee.'
              : 'Add a new task and assign it to a team member.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4 px-6 py-5">
            {errors.form && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {errors.form}
              </div>
            )}

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="task-title"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Title *
                </label>
                <span className="text-[11px] tabular-nums text-slate-400">
                  {title.trim().length}/200
                </span>
              </div>
              <Input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (touched.title) {
                    const next = validateFields({ title: val, description, dueDate });
                    setErrors((prev) => ({ ...prev, title: next.title }));
                  }
                }}
                onBlur={() => handleBlur('title')}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'task-title-error' : undefined}
                placeholder="e.g., Implement server-side pagination"
                maxLength={200}
              />
              {errors.title && (
                <p id="task-title-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="task-description"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Description
                </label>
                <span className="text-[11px] tabular-nums text-slate-400">
                  {description.trim().length}/5000
                </span>
              </div>
              <Textarea
                id="task-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  const val = e.target.value;
                  setDescription(val);
                  if (touched.description) {
                    const next = validateFields({ title, description: val, dueDate });
                    setErrors((prev) => ({ ...prev, description: next.description }));
                  }
                }}
                onBlur={() => handleBlur('description')}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'task-desc-error' : undefined}
                placeholder="Add acceptance criteria, context, or links..."
              />
              {errors.description && (
                <p id="task-desc-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-status"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Status
                </label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as TaskStatus)}
                >
                  <SelectTrigger id="task-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TODO">To Do</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Priority
                </label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as TaskPriority)}
                >
                  <SelectTrigger id="task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-due-date"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Due Date
                </label>
                <DatePicker
                  id="task-due-date"
                  value={dueDate}
                  onChange={(val) => {
                    setDueDate(val);
                    if (errors.dueDate) {
                      setErrors((prev) => ({ ...prev, dueDate: undefined }));
                    }
                  }}
                  invalid={Boolean(errors.dueDate)}
                />
                {errors.dueDate && (
                  <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {errors.dueDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-assignee"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Assignee
                </label>
                <Select value={assigneeId} onValueChange={setAssigneeId}>
                  <SelectTrigger id="task-assignee">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UNASSIGNED">Unassigned</SelectItem>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name} ({member.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
