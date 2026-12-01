import { FormEvent, useState } from 'react';
import { Plus, UserPlus } from 'lucide-react';
import { TeamMemberWithStats } from '../types';
import { Avatar } from './Badges';

interface TeamMembersViewProps {
  members: TeamMemberWithStats[];
  onFilterByMember: (memberId: string) => void;
  onAssignNewTask: (memberId: string) => void;
  onCreateMember: (payload: { name: string; email: string; role: string }) => Promise<void>;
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
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role.trim()) {
      setError('Name, email, and role are required.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onCreateMember({
        name: name.trim(),
        email: email.trim(),
        role: role.trim(),
      });
      setName('');
      setEmail('');
      setRole('');
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add team member');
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

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <UserPlus className="h-4 w-4 text-indigo-600" />
          {showAddForm ? 'Close Form' : 'Add Team Member'}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h3 className="mb-3 text-sm font-semibold text-slate-900">New Team Member</h3>
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Role (e.g., Backend Engineer)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={member.name} color={member.avatarColor} size="md" />
                  <div>
                    <h3 className="font-semibold text-slate-900">{member.name}</h3>
                    <p className="text-xs text-slate-500">{member.role}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-3 text-center">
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
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View {member.stats.totalTasks} tasks →
              </button>
              <button
                type="button"
                onClick={() => onAssignNewTask(member.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Assign Task
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
