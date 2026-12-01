import { ArrowUpDown, FilterX, Search } from 'lucide-react';
import {
  SortOrder,
  TaskFilters,
  TaskPriority,
  TaskSortField,
  TaskStatus,
  TeamMemberWithStats,
} from '../types';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  members: TeamMemberWithStats[];
  onChange: (patch: Partial<TaskFilters>) => void;
  onReset: () => void;
}

export function TaskFiltersBar({
  filters,
  members,
  onChange,
  onReset,
}: TaskFiltersBarProps) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.status) ||
    Boolean(filters.priority) ||
    Boolean(filters.assigneeId) ||
    filters.overdue;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Search tasks by title or description..."
            aria-label="Search tasks"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filters.status}
            onChange={(e) =>
              onChange({ status: e.target.value as TaskStatus | '', page: 1 })
            }
            aria-label="Filter by status"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) =>
              onChange({ priority: e.target.value as TaskPriority | '', page: 1 })
            }
            aria-label="Filter by priority"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={filters.assigneeId}
            onChange={(e) => onChange({ assigneeId: e.target.value, page: 1 })}
            aria-label="Filter by assignee"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={filters.overdue}
              onChange={(e) => onChange({ overdue: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Overdue only</span>
          </label>
        </div>
      </div>

      {/* Sort + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <ArrowUpDown className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Sort by
          </span>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ sortBy: e.target.value as TaskSortField, page: 1 })
            }
            aria-label="Sort field"
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt">Created Date</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="status">Status</option>
            <option value="title">Title</option>
          </select>

          <select
            value={filters.sortOrder}
            onChange={(e) =>
              onChange({ sortOrder: e.target.value as SortOrder, page: 1 })
            }
            aria-label="Sort order"
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <FilterX className="h-3.5 w-3.5" />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
