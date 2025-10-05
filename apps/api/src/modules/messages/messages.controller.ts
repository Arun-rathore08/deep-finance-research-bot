import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtGuard } from '../auth/jwt.guard';
import { PrismaClient } from '@prisma/client';
import { ThreadsService } from '../threads/threads.service';

@Controller('threads/:id/messages')
@UseGuards(JwtGuard)
export class MessagesController {
  constructor(
    private messages: MessagesService,
    private prisma: PrismaClient,
    private threads: ThreadsService
  ) {}

  @Get()
  async list(
    @Req() req,
    @Param('id') threadId: string,
    @Query('limit') limit = '100',
    @Query('order') order: 'asc' | 'desc' = 'desc',
  ) {
    await this.threads.get(req.user.id, threadId);
    const take = Math.min(Math.max(parseInt(String(limit), 10) || 100, 1), 100);
    const rows = await this.prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: order === 'asc' ? 'asc' : 'desc' },
      take,
    });
    return order === 'asc' ? rows : rows.reverse();
  }

  @Post()
  async create(@Req() req, @Param('id') threadId: string, @Body() dto: { content: string }) {
    await this.threads.get(req.user.id, threadId);
    const msg = await this.messages.addUserMessage(threadId, dto.content);
    const { runId } = await this.messages.startAgentRun(threadId, msg.id, req.user.id);
    return { ok: true, runId, messageId: msg.id };
  }
}