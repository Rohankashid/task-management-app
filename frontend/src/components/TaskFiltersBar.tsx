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
import { Input } from './ui/fields';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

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
              value={filters.status || 'ALL'}
              onValueChange={(value) =>
                onChange({
                  status: value === 'ALL' ? '' : (value as TaskStatus),
                  page: 1,
                })
              }
            >
              <SelectTrigger aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="TODO">To Do</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={filters.priority || 'ALL'}
              onValueChange={(value) =>
                onChange({
                  priority: value === 'ALL' ? '' : (value as TaskPriority),
                  page: 1,
                })
              }
            >
              <SelectTrigger aria-label="Filter by priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Priorities</SelectItem>
                <SelectItem value="URGENT">Urgent</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={filters.assigneeId || 'ALL'}
              onValueChange={(value) =>
                onChange({
                  assigneeId: value === 'ALL' ? '' : value,
                  page: 1,
                })
              }
            >
              <SelectTrigger aria-label="Filter by assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Assignees</SelectItem>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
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
              onValueChange={(value) =>
                onChange({ sortBy: value as TaskSortField, page: 1 })
              }
            >
              <SelectTrigger aria-label="Sort field" className="h-8 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Created Date</SelectItem>
                <SelectItem value="dueDate">Due Date</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.sortOrder}
              onValueChange={(value) =>
                onChange({ sortOrder: value as SortOrder, page: 1 })
              }
            >
              <SelectTrigger aria-label="Sort order" className="h-8 w-32 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Descending</SelectItem>
                <SelectItem value="asc">Ascending</SelectItem>
              </SelectContent>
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
