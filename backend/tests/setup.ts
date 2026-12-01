import { execSync } from 'node:child_process';
import { beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma';

beforeAll(() => {
  execSync('npx prisma db push --force-reset --skip-generate', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'pipe',
  });
});

beforeEach(async () => {
  await prisma.task.deleteMany();
  await prisma.teamMember.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
