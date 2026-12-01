import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setHours(17, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

async function main(): Promise<void> {
  console.log('Seeding database...');

  const membersData = [
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@taskflow.dev',
      role: 'Staff Backend Engineer',
      avatarColor: '#4F46E5',
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@taskflow.dev',
      role: 'Senior Frontend Engineer',
      avatarColor: '#0EA5E9',
    },
    {
      name: 'Marcus Chen',
      email: 'marcus.chen@taskflow.dev',
      role: 'Product Designer',
      avatarColor: '#10B981',
    },
    {
      name: 'Elena Rostova',
      email: 'elena.rostova@taskflow.dev',
      role: 'DevOps & SRE Lead',
      avatarColor: '#F59E0B',
    },
    {
      name: 'Liam OConnor',
      email: 'liam.oconnor@taskflow.dev',
      role: 'QA Automation Engineer',
      avatarColor: '#EC4899',
    },
  ];

  const members = [];
  for (const member of membersData) {
    const upserted = await prisma.teamMember.upsert({
      where: { email: member.email },
      update: { name: member.name, role: member.role, avatarColor: member.avatarColor },
      create: member,
    });
    members.push(upserted);
  }

  const existingTaskCount = await prisma.task.count();
  if (existingTaskCount > 0) {
    console.log(`Database already has ${existingTaskCount} tasks. Skipping task seed.`);
    return;
  }

  const [aarav, priya, marcus, elena, liam] = members;

  const tasksData: Array<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: Date | null;
    assigneeId: string | null;
  }> = [
    {
      title: 'Design REST API contract & OpenAPI spec',
      description:
        'Finalize pagination envelope, error response schema, and filtering query parameters for /api/tasks and /api/members.',
      status: 'COMPLETED',
      priority: 'HIGH',
      dueDate: daysFromNow(-5),
      assigneeId: aarav?.id ?? null,
    },
    {
      title: 'Implement server-side pagination & sorting',
      description:
        'Support page, limit, sortBy, and sortOrder parameters with database-level skip/take and indexed ordering.',
      status: 'COMPLETED',
      priority: 'HIGH',
      dueDate: daysFromNow(-2),
      assigneeId: aarav?.id ?? null,
    },
    {
      title: 'Build responsive dashboard summary cards',
      description:
        'Create status breakdown cards (To Do, In Progress, Completed, Overdue) with interactive click-to-filter behavior.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: daysFromNow(2),
      assigneeId: priya?.id ?? null,
    },
    {
      title: 'Fix mobile table overflow on task list',
      description:
        'Ensure task rows gracefully adapt on narrow viewports with horizontal scroll or card layout fallback.',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: daysFromNow(-3), // Overdue
      assigneeId: priya?.id ?? null,
    },
    {
      title: 'Audit WCAG AA contrast on status badges',
      description:
        'Verify all priority and status pill combinations meet 4.5:1 contrast ratio in light mode.',
      status: 'IN_PROGRESS',
      priority: 'LOW',
      dueDate: daysFromNow(5),
      assigneeId: marcus?.id ?? null,
    },
    {
      title: 'Configure GitHub Actions CI pipeline',
      description:
        'Run TypeScript typecheck, Vitest unit/integration tests, and production builds on every pull request.',
      status: 'TODO',
      priority: 'URGENT',
      dueDate: daysFromNow(-1), // Overdue
      assigneeId: elena?.id ?? null,
    },
    {
      title: 'Set up database backup & migration runbook',
      description:
        'Document zero-downtime Prisma migration steps and automated SQLite/PostgreSQL snapshot strategy.',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: daysFromNow(7),
      assigneeId: elena?.id ?? null,
    },
    {
      title: 'Write Supertest integration suite for tasks API',
      description:
        'Cover CRUD, Zod validation errors, 404 handling, search, multi-filter combinations, and pagination edge cases.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: daysFromNow(1),
      assigneeId: liam?.id ?? null,
    },
    {
      title: 'Add React Testing Library coverage for TaskModal',
      description:
        'Test form validation, submission payload, edit pre-fill, and error banner rendering.',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: daysFromNow(4),
      assigneeId: liam?.id ?? null,
    },
    {
      title: 'Optimize task search query debouncing',
      description:
        'Debounce search input by 300ms and cancel stale in-flight requests using AbortController.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      dueDate: daysFromNow(-1),
      assigneeId: priya?.id ?? null,
    },
    {
      title: 'Draft onboarding guide for new team members',
      description:
        'Include local setup instructions, environment variables, and architecture overview.',
      status: 'TODO',
      priority: 'LOW',
      dueDate: daysFromNow(10),
      assigneeId: marcus?.id ?? null,
    },
    {
      title: 'Investigate slow dashboard aggregation query',
      description:
        'Profile groupBy and overdue count queries under 10k seeded tasks and verify index usage.',
      status: 'TODO',
      priority: 'URGENT',
      dueDate: daysFromNow(-4), // Overdue
      assigneeId: aarav?.id ?? null,
    },
    {
      title: 'Add keyboard shortcuts for quick task creation',
      description:
        'Allow pressing "n" when outside text inputs to open the New Task modal and "Escape" to close.',
      status: 'TODO',
      priority: 'LOW',
      dueDate: daysFromNow(14),
      assigneeId: null,
    },
    {
      title: 'Review rate-limiting & Helmet security headers',
      description:
        'Verify CORS origin restrictions and Helmet defaults before production release.',
      status: 'COMPLETED',
      priority: 'HIGH',
      dueDate: daysFromNow(-6),
      assigneeId: elena?.id ?? null,
    },
  ];

  await prisma.task.createMany({ data: tasksData });
  console.log(`Seeded ${members.length} team members and ${tasksData.length} tasks.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
