import { ArrowUpDown, FilterX, Search } from 'lucide-react';
import {
  SortOrder,
  TaskFilters,
  TaskPriority,
  TaskSortField,
  TaskStatus,
  TeamMemberWithStats,
} from '../types';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input, Select } from './ui/fields';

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
    <Card className="p-4">
      <div className="space-y-3">
        {/* Search + Filter Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value, page: 1 })}
              placeholder="Search tasks by title or description..."
              aria-label="Search tasks"
              className="bg-slate-50/70 pl-9 focus-visible:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              value={filters.status}
              onChange={(e) =>
                onChange({ status: e.target.value as TaskStatus | '', page: 1 })
              }
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={filters.priority}
              onChange={(e) =>
                onChange({ priority: e.target.value as TaskPriority | '', page: 1 })
              }
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={filters.assigneeId}
              onChange={(e) => onChange({ assigneeId: e.target.value, page: 1 })}
              aria-label="Filter by assignee"
            >
              <option value="">All Assignees</option>
              <option value="unassigned">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </Select>
          </div>

          <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 lg:col-span-2">
            <input
              type="checkbox"
              checked={filters.overdue}
              onChange={(e) => onChange({ overdue: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="truncate font-medium">Overdue only</span>
          </label>
        </div>

        {/* Sort + Reset Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
              <ArrowUpDown className="h-3.5 w-3.5" />
              Sort
            </span>
            <Select
              value={filters.sortBy}
              onChange={(e) =>
                onChange({ sortBy: e.target.value as TaskSortField, page: 1 })
              }
              aria-label="Sort field"
              className="h-8 w-auto text-xs"
            >
              <option value="createdAt">Created Date</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
              <option value="title">Title</option>
            </Select>

            <Select
              value={filters.sortOrder}
              onChange={(e) =>
                onChange({ sortOrder: e.target.value as SortOrder, page: 1 })
              }
              aria-label="Sort order"
              className="h-8 w-auto text-xs"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="text-slate-600"
            >
              <FilterX className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
