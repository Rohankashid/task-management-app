import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

const mockMembers = [
  {
    id: 'm1',
    name: 'Aarav Sharma',
    email: 'aarav@taskflow.dev',
    role: 'Backend Engineer',
    avatarColor: '#4F46E5',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    stats: {
      totalTasks: 2,
      todoCount: 1,
      inProgressCount: 0,
      completedCount: 1,
      overdueCount: 1,
    },
  },
];

const mockDashboard = {
  total: 2,
  countsByStatus: { TODO: 1, IN_PROGRESS: 0, COMPLETED: 1 },
  countsByPriority: { LOW: 0, MEDIUM: 1, HIGH: 1, URGENT: 0 },
  overdueCount: 1,
  dueSoonCount: 0,
  unassignedCount: 0,
  recentOverdueTasks: [],
  teamWorkload: [],
};

const mockTasksResponse = {
  data: [
    {
      id: 't1',
      title: 'Implement REST API pagination',
      description: 'Server-side skip/take with total count',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2025-01-01T17:00:00.000Z',
      assigneeId: 'm1',
      assignee: mockMembers[0],
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ],
  pagination: {
    page: 1,
    limit: 10,
    total: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

describe('TaskFlow App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/tasks/dashboard')) {
          return Promise.resolve(
            new Response(JSON.stringify({ data: mockDashboard }), { status: 200 }),
          );
        }
        if (url.includes('/members')) {
          return Promise.resolve(
            new Response(JSON.stringify({ data: mockMembers }), { status: 200 }),
          );
        }
        if (url.includes('/tasks') && init?.method === 'POST') {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                data: {
                  ...mockTasksResponse.data[0],
                  id: 't2',
                  title: 'New integration test task',
                },
              }),
              { status: 201 },
            ),
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify(mockTasksResponse), { status: 200 }),
        );
      }),
    );
  });

  it('renders dashboard metrics and task list', async () => {
    render(<App />);

    const matches = await screen.findAllByText('Implement REST API pagination');
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getAllByText('Overdue').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Showing/i)).toBeInTheDocument();
  });

  it('validates required title in New Task modal and submits valid task', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findAllByText('Implement REST API pagination');
    await user.click(screen.getByRole('button', { name: /New Task/i }));

    // Submit empty title -> shows field-level validation error
    await user.click(screen.getByRole('button', { name: /Create Task/i }));
    expect(screen.getByText('Task title is required.')).toBeInTheDocument();

    // Fill title and submit
    await user.type(screen.getByLabelText(/Title \*/i), 'New integration test task');
    await user.click(screen.getByRole('button', { name: /Create Task/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('switches to Team Members tab and displays member stats', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findAllByText('Implement REST API pagination');
    await user.click(screen.getByRole('button', { name: /Team \(1\)/i }));

    expect(screen.getByText('Team Members')).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
  });
});
