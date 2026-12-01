import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

const app = createApp();

async function seedTestData() {
  const alice = await prisma.teamMember.create({
    data: { name: 'Alice', email: 'alice@test.dev', role: 'Backend' },
  });
  const bob = await prisma.teamMember.create({
    data: { name: 'Bob', email: 'bob@test.dev', role: 'Frontend' },
  });

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.task.createMany({
    data: [
      {
        title: 'Auth middleware refactor',
        description: 'Add JWT validation',
        status: 'TODO',
        priority: 'URGENT',
        dueDate: yesterday,
        assigneeId: alice.id,
      },
      {
        title: 'Build pagination bar',
        description: 'Server-side pagination UI',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: tomorrow,
        assigneeId: bob.id,
      },
      {
        title: 'Database indexing',
        description: 'Index dueDate and status',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        dueDate: yesterday,
        assigneeId: alice.id,
      },
      {
        title: 'Write README',
        description: 'Setup guide',
        status: 'TODO',
        priority: 'LOW',
        dueDate: null,
        assigneeId: null,
      },
    ],
  });

  return { alice, bob };
}

describe('Tasks API (/api/tasks)', () => {
  it('supports full CRUD lifecycle with validation', async () => {
    const memberRes = await request(app).post('/api/members').send({
      name: 'Grace Hopper',
      email: 'grace@taskflow.dev',
      role: 'Systems Lead',
    });
    const memberId = memberRes.body.data.id;

    // Create
    const createRes = await request(app).post('/api/tasks').send({
      title: 'Implement compiler pass',
      description: 'Optimize AST traversal',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2026-12-15T17:00:00.000Z',
      assigneeId: memberId,
    });
    expect(createRes.status).toBe(201);
    const taskId = createRes.body.data.id;
    expect(createRes.body.data.assignee.name).toBe('Grace Hopper');

    // Read
    const getRes = await request(app).get(`/api/tasks/${taskId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.title).toBe('Implement compiler pass');

    // Update
    const patchRes = await request(app).patch(`/api/tasks/${taskId}`).send({
      status: 'IN_PROGRESS',
      assigneeId: null,
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('IN_PROGRESS');
    expect(patchRes.body.data.assignee).toBeNull();

    // Delete
    const delRes = await request(app).delete(`/api/tasks/${taskId}`);
    expect(delRes.status).toBe(204);

    const afterDelete = await request(app).get(`/api/tasks/${taskId}`);
    expect(afterDelete.status).toBe(404);
  });

  it('rejects invalid task creation and non-existent assignee', async () => {
    const invalidRes = await request(app).post('/api/tasks').send({
      title: '',
      status: 'INVALID_STATUS',
    });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');

    const badAssigneeRes = await request(app).post('/api/tasks').send({
      title: 'Valid title',
      assigneeId: 'nonexistent-member-id',
    });
    expect(badAssigneeRes.status).toBe(400);
    expect(badAssigneeRes.body.error.code).toBe('BAD_REQUEST');
  });

  it('supports search, filtering, sorting, and server-side pagination', async () => {
    const { alice } = await seedTestData();

    // Pagination page 1, limit 2
    const page1 = await request(app).get('/api/tasks?page=1&limit=2&sortBy=title&sortOrder=asc');
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 4,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });
    expect(page1.body.data[0].title).toBe('Auth middleware refactor');

    // Page 2
    const page2 = await request(app).get('/api/tasks?page=2&limit=2&sortBy=title&sortOrder=asc');
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(2);
    expect(page2.body.pagination.hasNextPage).toBe(false);
    expect(page2.body.pagination.hasPreviousPage).toBe(true);

    // Search
    const searchRes = await request(app).get('/api/tasks?search=pagination');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].title).toBe('Build pagination bar');

    // Filter by assignee
    const assigneeRes = await request(app).get(`/api/tasks?assigneeId=${alice.id}`);
    expect(assigneeRes.status).toBe(200);
    expect(assigneeRes.body.data).toHaveLength(2);

    // Filter unassigned
    const unassignedRes = await request(app).get('/api/tasks?assigneeId=unassigned');
    expect(unassignedRes.status).toBe(200);
    expect(unassignedRes.body.data).toHaveLength(1);
    expect(unassignedRes.body.data[0].title).toBe('Write README');

    // Filter overdue (excludes COMPLETED)
    const overdueRes = await request(app).get('/api/tasks?overdue=true');
    expect(overdueRes.status).toBe(200);
    expect(overdueRes.body.data).toHaveLength(1);
    expect(overdueRes.body.data[0].title).toBe('Auth middleware refactor');

    // Filter non-overdue (includes future, null dueDate, and completed)
    const nonOverdueRes = await request(app).get('/api/tasks?overdue=false');
    expect(nonOverdueRes.status).toBe(200);
    expect(nonOverdueRes.body.data).toHaveLength(3);

    // Semantic priority sort (URGENT -> HIGH -> MEDIUM -> LOW)
    const priorityDesc = await request(app).get('/api/tasks?sortBy=priority&sortOrder=desc');
    expect(priorityDesc.status).toBe(200);
    expect(priorityDesc.body.data.map((t: { priority: string }) => t.priority)).toEqual([
      'URGENT',
      'HIGH',
      'MEDIUM',
      'LOW',
    ]);
  });

  it('returns 400 INVALID_JSON on malformed JSON payload', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title": "broken"');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('returns accurate dashboard counts by status and overdue tasks', async () => {
    await seedTestData();

    const res = await request(app).get('/api/tasks/dashboard');
    expect(res.status).toBe(200);

    const stats = res.body.data;
    expect(stats.total).toBe(4);
    expect(stats.countsByStatus).toEqual({
      TODO: 2,
      IN_PROGRESS: 1,
      COMPLETED: 1,
    });
    expect(stats.overdueCount).toBe(1);
    expect(stats.unassignedCount).toBe(1);
    expect(stats.recentOverdueTasks).toHaveLength(1);
    expect(stats.teamWorkload).toHaveLength(2);
  });
});
