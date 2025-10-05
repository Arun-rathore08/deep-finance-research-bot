import { ThreadsService } from '../src/modules/threads/threads.service';
import { PrismaClient } from '@prisma/client';

describe('ThreadsService', () => {
  const prisma = new PrismaClient();
  const svc = new ThreadsService(prisma);
  it('creates and lists', async () => {
    const user = await prisma.user.create({ data: { email: `u${Date.now()}@x.com`, password: 'h' }});
    const t = await svc.create(user.id, 'Test');
    const list = await svc.list(user.id);
    expect(list.find(x=>x.id===t.id)).toBeTruthy();
  });
});
