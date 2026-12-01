import { prisma } from '../lib/prisma';
import { ConflictError, NotFoundError } from '../utils/errors';
import { CreateMemberInput } from '../validators/member.validator';

const AVATAR_PALETTE = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#EF4444',
  '#14B8A6',
];

export async function listMembers() {
  const now = new Date();
  const members = await prisma.teamMember.findMany({
    orderBy: { name: 'asc' },
    include: {
      tasks: {
        select: {
          id: true,
          status: true,
          dueDate: true,
        },
      },
    },
  });

  return members.map(({ tasks, ...member }) => {
    let todoCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    let overdueCount = 0;

    for (const task of tasks) {
      if (task.status === 'TODO') todoCount += 1;
      else if (task.status === 'IN_PROGRESS') inProgressCount += 1;
      else if (task.status === 'COMPLETED') completedCount += 1;

      if (task.status !== 'COMPLETED' && task.dueDate && task.dueDate < now) {
        overdueCount += 1;
      }
    }

    return {
      ...member,
      stats: {
        totalTasks: tasks.length,
        todoCount,
        inProgressCount,
        completedCount,
        overdueCount,
      },
    };
  });
}

export async function getMemberById(id: string) {
  const member = await prisma.teamMember.findUnique({
    where: { id },
    include: {
      tasks: {
        orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
      },
    },
  });

  if (!member) {
    throw new NotFoundError(`Team member with id "${id}" not found`);
  }

  return member;
}

export async function createMember(input: CreateMemberInput) {
  const existing = await prisma.teamMember.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new ConflictError(`A team member with email "${input.email}" already exists`);
  }

  const fallbackColor = AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)] ?? '#4F46E5';

  return prisma.teamMember.create({
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      avatarColor: input.avatarColor ?? fallbackColor,
    },
  });
}

export async function deleteMember(id: string) {
  const existing = await prisma.teamMember.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError(`Team member with id "${id}" not found`);
  }

  await prisma.teamMember.delete({ where: { id } });
}
