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
    <div className="flex flex-col gap-2 rounded-lg border border-zinc-200/90 bg-white p-2.5 lg:flex-row lg:items-center lg:justify-between">
      {/* Left: Search + Filters */}
      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
        <div className="relative sm:col-span-2 lg:w-64 lg:flex-1 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <Input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="bg-zinc-50/60 pl-8 focus-visible:bg-white"
          />
        </div>

        <div className="lg:w-36">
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

        <div className="lg:w-36">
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

        <div className="lg:w-40">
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

        <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md border border-zinc-200 bg-white px-2.5 text-[13px] text-zinc-700 transition-colors hover:bg-zinc-50">
          <input
            type="checkbox"
            checked={filters.overdue}
            onChange={(e) => onChange({ overdue: e.target.checked, page: 1 })}
            className="h-3.5 w-3.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
          />
          <span className="whitespace-nowrap font-medium">Overdue</span>
        </label>
      </div>

      {/* Right: Sort + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2 lg:border-t-0 lg:pt-0">
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
          <Select
            value={filters.sortBy}
            onValueChange={(value) =>
              onChange({ sortBy: value as TaskSortField, page: 1 })
            }
          >
            <SelectTrigger aria-label="Sort field" className="h-8 w-32 text-xs">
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
            <SelectTrigger aria-label="Sort order" className="h-8 w-24 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Desc</SelectItem>
              <SelectItem value="asc">Asc</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-zinc-600"
          >
            <FilterX className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
