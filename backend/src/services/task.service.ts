import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { BadRequestError, NotFoundError } from '../utils/errors';
import {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from '../validators/task.validator';

const assigneeSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarColor: true,
} satisfies Prisma.TeamMemberSelect;

async function assertAssigneeExists(assigneeId: string): Promise<void> {
  const member = await prisma.teamMember.findUnique({
    where: { id: assigneeId },
    select: { id: true },
  });

  if (!member) {
    throw new BadRequestError(`Assignee with id "${assigneeId}" does not exist`);
  }
}

const PRIORITY_RANK: Record<string, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  URGENT: 4,
};

export async function listTasks(query: ListTasksQuery) {
  const { search, status, priority, assigneeId, overdue, sortBy, sortOrder, page, limit } = query;
  const now = new Date();

  if (overdue === true && status === 'COMPLETED') {
    // Completed tasks cannot be overdue
    return {
      data: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  const where: Prisma.TaskWhereInput = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (priority) {
    where.priority = priority;
  }

  if (assigneeId) {
    where.assigneeId = assigneeId === 'unassigned' ? null : assigneeId;
  }

  if (overdue === true) {
    where.dueDate = { lt: now };
    where.status = status ? status : { not: 'COMPLETED' };
  } else if (overdue === false) {
    where.AND = [
      {
        OR: [
          { dueDate: null },
          { dueDate: { gte: now } },
          { status: 'COMPLETED' },
        ],
      },
    ];
  }

  const skip = (page - 1) * limit;

  let items: Array<Prisma.TaskGetPayload<{ include: { assignee: { select: typeof assigneeSelect } } }>>;
  let total: number;

  if (sortBy === 'priority') {
    const matching = await prisma.task.findMany({
      where,
      select: { id: true, priority: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    total = matching.length;
    matching.sort((a, b) => {
      const diff = (PRIORITY_RANK[a.priority] ?? 0) - (PRIORITY_RANK[b.priority] ?? 0);
      if (diff !== 0) return sortOrder === 'asc' ? diff : -diff;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    const pageIds = matching.slice(skip, skip + limit).map((item) => item.id);
    if (pageIds.length === 0) {
      items = [];
    } else {
      const fetched = await prisma.task.findMany({
        where: { id: { in: pageIds } },
        include: { assignee: { select: assigneeSelect } },
      });
      const byId = new Map(fetched.map((t) => [t.id, t]));
      items = pageIds.map((id) => byId.get(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
    }
  } else {
    [items, total] = await prisma.$transaction([
      prisma.task.findMany({
        where,
        include: { assignee: { select: assigneeSelect } },
        orderBy: [{ [sortBy]: sortOrder }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getTaskById(id: string) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: { assignee: { select: assigneeSelect } },
  });

  if (!task) {
    throw new NotFoundError(`Task with id "${id}" not found`);
  }

  return task;
}

export async function createTask(input: CreateTaskInput) {
  if (input.assigneeId) {
    await assertAssigneeExists(input.assigneeId);
  }

  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description ?? '',
      status: input.status ?? 'TODO',
      priority: input.priority ?? 'MEDIUM',
      dueDate: input.dueDate ?? null,
      assigneeId: input.assigneeId ?? null,
    },
    include: { assignee: { select: assigneeSelect } },
  });
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const existing = await prisma.task.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError(`Task with id "${id}" not found`);
  }

  if (input.assigneeId) {
    await assertAssigneeExists(input.assigneeId);
  }

  const data: Prisma.TaskUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.status !== undefined) data.status = input.status;
  if (input.priority !== undefined) data.priority = input.priority;
  if (input.dueDate !== undefined) data.dueDate = input.dueDate;
  if (input.assigneeId !== undefined) {
    data.assignee = input.assigneeId ? { connect: { id: input.assigneeId } } : { disconnect: true };
  }

  return prisma.task.update({
    where: { id },
    data,
    include: { assignee: { select: assigneeSelect } },
  });
}

export async function deleteTask(id: string) {
  const existing = await prisma.task.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError(`Task with id "${id}" not found`);
  }

  await prisma.task.delete({ where: { id } });
}

export async function getDashboardStats() {
  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const [
    total,
    statusGroups,
    priorityGroups,
    overdueCount,
    dueSoonCount,
    unassignedCount,
    recentOverdueTasks,
    members,
  ] = await Promise.all([
    prisma.task.count(),
    prisma.task.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.task.groupBy({
      by: ['priority'],
      _count: { _all: true },
    }),
    prisma.task.count({
      where: {
        dueDate: { lt: now },
        status: { not: 'COMPLETED' },
      },
    }),
    prisma.task.count({
      where: {
        dueDate: { gte: now, lte: in48Hours },
        status: { not: 'COMPLETED' },
      },
    }),
    prisma.task.count({
      where: {
        assigneeId: null,
        status: { not: 'COMPLETED' },
      },
    }),
    prisma.task.findMany({
      where: {
        dueDate: { lt: now },
        status: { not: 'COMPLETED' },
      },
      include: { assignee: { select: assigneeSelect } },
      orderBy: { dueDate: 'asc' },
      take: 5,
    }),
    prisma.teamMember.findMany({
      orderBy: { name: 'asc' },
      include: {
        tasks: {
          select: {
            status: true,
            dueDate: true,
          },
        },
      },
    }),
  ]);

  const countsByStatus = {
    TODO: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
  };

  for (const group of statusGroups) {
    if (group.status in countsByStatus) {
      countsByStatus[group.status as keyof typeof countsByStatus] = group._count._all;
    }
  }

  const countsByPriority = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    URGENT: 0,
  };

  for (const group of priorityGroups) {
    if (group.priority in countsByPriority) {
      countsByPriority[group.priority as keyof typeof countsByPriority] = group._count._all;
    }
  }

  const teamWorkload = members.map((member) => {
    let activeCount = 0;
    let completedCount = 0;
    let memberOverdueCount = 0;

    for (const task of member.tasks) {
      if (task.status === 'COMPLETED') {
        completedCount += 1;
      } else {
        activeCount += 1;
        if (task.dueDate && task.dueDate < now) {
          memberOverdueCount += 1;
        }
      }
    }

    return {
      id: member.id,
      name: member.name,
      role: member.role,
      avatarColor: member.avatarColor,
      activeCount,
      completedCount,
      overdueCount: memberOverdueCount,
      totalCount: member.tasks.length,
    };
  });

  return {
    total,
    countsByStatus,
    countsByPriority,
    overdueCount,
    dueSoonCount,
    unassignedCount,
    recentOverdueTasks,
    teamWorkload,
  };
}
