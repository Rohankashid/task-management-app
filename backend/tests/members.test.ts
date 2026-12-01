import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

describe('Team Members API (/api/members)', () => {
  it('creates a team member and lists members with task stats', async () => {
    const createRes = await request(app).post('/api/members').send({
      name: 'Ada Lovelace',
      email: 'ada@taskflow.dev',
      role: 'Principal Architect',
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@taskflow.dev',
      role: 'Principal Architect',
    });

    const listRes = await request(app).get('/api/members');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].stats).toEqual({
      totalTasks: 0,
      todoCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      overdueCount: 0,
    });
  });

  it('rejects duplicate email with 409 Conflict', async () => {
    await request(app).post('/api/members').send({
      name: 'Ada Lovelace',
      email: 'ada@taskflow.dev',
      role: 'Engineer',
    });

    const dupRes = await request(app).post('/api/members').send({
      name: 'Ada Two',
      email: 'ada@taskflow.dev',
      role: 'Designer',
    });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('CONFLICT');
  });

  it('validates invalid payload with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/members').send({
      name: 'A',
      email: 'not-an-email',
      role: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it('returns 404 when fetching non-existent member', async () => {
    const res = await request(app).get('/api/members/nonexistent-id');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
