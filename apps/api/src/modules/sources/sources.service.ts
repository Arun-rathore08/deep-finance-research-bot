import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class SourcesService {
  constructor(private prisma: PrismaClient) {}
  list(threadId: string) { return this.prisma.source.findMany({ where: { threadId } }); }
}
