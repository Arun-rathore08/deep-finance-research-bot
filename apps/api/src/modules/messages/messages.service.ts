import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import cuid2 from '@paralleldrive/cuid2';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaClient, private http: HttpService) {}

  async addUserMessage(threadId: string, content: string) {
    return this.prisma.message.create({ data: { threadId, role: 'user', content } });
  }

  async startAgentRun(threadId: string, messageId: string, userId: string) {
    const runId = cuid2.createId();
    await firstValueFrom(
      this.http.post(process.env.AGENT_URL + '/run', { threadId, runId, userId, messageId })
    );
    return { runId };
  }
}
