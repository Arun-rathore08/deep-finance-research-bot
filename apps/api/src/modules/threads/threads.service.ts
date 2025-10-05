import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class ThreadsService {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string) {
    return this.prisma.thread.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 100
    });
  }

  async create(userId: string, title?: string) {
    return this.prisma.thread.create({ data: { userId, title } });
  }

  async get(userId: string, id: string) {
    const t = await this.prisma.thread.findFirst({ where: { id, userId } });
    if (!t) throw new Error('Not found');
    return t;
  }
}
