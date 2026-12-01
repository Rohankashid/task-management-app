import { Plus, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ApiError } from '../api/client';
import { TeamMemberWithStats } from '../types';
import { Avatar } from './Badges';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/fields';

interface TeamMembersViewProps {
  members: TeamMemberWithStats[];
  onFilterByMember: (memberId: string) => void;
  onAssignNewTask: (memberId: string) => void;
  onCreateMember: (payload: { name: string; email: string; role: string }) => Promise<void>;
}

type MemberErrors = Partial<Record<'name' | 'email' | 'role' | 'form', string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateMember(values: {
  name: string;
  email: string;
  role: string;
}): MemberErrors {
  const errors: MemberErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }
  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.role.trim().length < 2) {
    errors.role = 'Role must be at least 2 characters.';
  }
  return errors;
}

export function TeamMembersView({
  members,
  onFilterByMember,
  onAssignNewTask,
  onCreateMember,
}: TeamMembersViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [errors, setErrors] = useState<MemberErrors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors = validateMember({ name, email, role });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onCreateMember({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: role.trim(),
      });
      setName('');
      setEmail('');
      setRole('');
      setShowAddForm(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setErrors({ email: err.message });
      } else {
        setErrors({
          form: err instanceof Error ? err.message : 'Failed to add team member',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Team Members</h2>
          <p className="text-sm text-slate-500">
            View workload distribution across the team and assign tasks directly.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setErrors({});
          }}
        >
          <UserPlus className="h-4 w-4 text-indigo-600" />
          {showAddForm ? 'Close Form' : 'Add Team Member'}
        </Button>
      </div>

      {showAddForm && (
        <Card className="p-5">
          <form onSubmit={handleSubmit} noValidate>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">New Team Member</h3>
            {errors.form && (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {errors.form}
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <Input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                )}
              </div>

              <div>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                )}
              </div>

              <div>
                <Input
                  type="text"
                  placeholder="Role (e.g., Backend Engineer)"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (errors.role) setErrors((p) => ({ ...p, role: undefined }));
                  }}
                  aria-invalid={Boolean(errors.role)}
                />
                {errors.role && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.role}</p>
                )}
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Member'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <Card
            key={member.id}
            className="flex flex-col justify-between p-5 transition-shadow hover:shadow-sm"
          >
            <div>
              <div className="flex items-center gap-3">
                <Avatar name={member.name} color={member.avatarColor} size="md" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-slate-900">{member.name}</h3>
                  <p className="truncate text-xs text-slate-500">{member.role}</p>
                  <p className="truncate text-xs text-slate-400">{member.email}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-3 text-center tabular-nums">
                <div>
                  <div className="text-base font-bold text-slate-900">
                    {member.stats.todoCount}
                  </div>
                  <div className="text-[11px] text-slate-500">To Do</div>
                </div>
                <div>
                  <div className="text-base font-bold text-blue-600">
                    {member.stats.inProgressCount}
                  </div>
                  <div className="text-[11px] text-slate-500">Active</div>
                </div>
                <div>
                  <div className="text-base font-bold text-emerald-600">
                    {member.stats.completedCount}
                  </div>
                  <div className="text-[11px] text-slate-500">Done</div>
                </div>
                <div>
                  <div
                    className={`text-base font-bold ${
                      member.stats.overdueCount > 0 ? 'text-rose-600' : 'text-slate-400'
                    }`}
                  >
                    {member.stats.overdueCount}
                  </div>
                  <div className="text-[11px] text-slate-500">Overdue</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onFilterByMember(member.id)}
                className="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View {member.stats.totalTasks} tasks →
              </button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onAssignNewTask(member.id)}
              >
                <Plus className="h-3.5 w-3.5" />
                Assign Task
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
