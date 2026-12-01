import { AlertTriangle, CheckCircle2, Clock, ListTodo, Layers } from 'lucide-react';
import { DashboardStats, TaskStatus } from '../types';

interface DashboardSummaryProps {
  stats: DashboardStats | null;
  loading: boolean;
  activeStatus: TaskStatus | '';
  activeOverdue: boolean;
  onFilterStatus: (status: TaskStatus | '') => void;
  onFilterOverdue: (overdue: boolean) => void;
}

export function DashboardSummary({
  stats,
  loading,
  activeStatus,
  activeOverdue,
  onFilterStatus,
  onFilterOverdue,
}: DashboardSummaryProps) {
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
          />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: Layers,
      accent: 'text-indigo-600 bg-indigo-50',
      active: !activeStatus && !activeOverdue,
      onClick: () => {
        onFilterStatus('');
        onFilterOverdue(false);
      },
    },
    {
      label: 'To Do',
      value: stats.countsByStatus.TODO,
      icon: ListTodo,
      accent: 'text-slate-600 bg-slate-100',
      active: activeStatus === 'TODO' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'TODO' ? '' : 'TODO');
      },
    },
    {
      label: 'In Progress',
      value: stats.countsByStatus.IN_PROGRESS,
      icon: Clock,
      accent: 'text-blue-600 bg-blue-50',
      active: activeStatus === 'IN_PROGRESS' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'IN_PROGRESS' ? '' : 'IN_PROGRESS');
      },
    },
    {
      label: 'Completed',
      value: stats.countsByStatus.COMPLETED,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
      active: activeStatus === 'COMPLETED' && !activeOverdue,
      onClick: () => {
        onFilterOverdue(false);
        onFilterStatus(activeStatus === 'COMPLETED' ? '' : 'COMPLETED');
      },
    },
    {
      label: 'Overdue',
      value: stats.overdueCount,
      icon: AlertTriangle,
      accent: 'text-rose-600 bg-rose-50',
      active: activeOverdue,
      highlightDanger: stats.overdueCount > 0,
      onClick: () => {
        onFilterStatus('');
        onFilterOverdue(!activeOverdue);
      },
    },
  ];

  return (
    <section aria-label="Dashboard summary" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all hover:shadow-sm ${
                card.active
                  ? 'border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <span className={`rounded-lg p-1.5 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span
                  className={`text-2xl font-bold tracking-tight ${
                    card.highlightDanger ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {card.value}
                </span>
                <span className="text-[11px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
                  {card.active ? 'Clear' : 'Filter'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
