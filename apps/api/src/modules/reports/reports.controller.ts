import { Body, Controller, Get, Param, Post, Query, Res, UseGuards } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Response } from 'express';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('threads/:id/report')
@UseGuards(JwtGuard)
export class ReportsController {
  constructor(private prisma: PrismaClient) {}

  @Get('latest')
  async latest(@Param('id') threadId: string, @Query('format') format: 'md' | 'html' = 'md', @Res() res: Response) {
    const report = await this.prisma.report.findFirst({
      where: { threadId, format },
      orderBy: { createdAt: 'desc' }
    });
    const filename = `report.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', format === 'md' ? 'text/markdown' : 'text/html');
    res.send(report?.content ?? '');
  }

  @Post()
  async save(@Param('id') threadId: string, @Body() dto: { format: 'md'|'html'; content: string }) {
    const rec = await this.prisma.report.create({
      data: { threadId, format: dto.format, content: dto.content }
    });
    return { id: rec.id };
  }
}