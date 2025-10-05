import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ThreadsService } from './threads.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('threads')
@UseGuards(JwtGuard)
export class ThreadsController {
  constructor(private threads: ThreadsService) {}

  @Get() list(@Req() req) { return this.threads.list(req.user.id); }

  @Post() create(@Req() req, @Body() dto: { title?: string }) {
    return this.threads.create(req.user.id, dto.title);
  }

  @Get(':id') get(@Req() req, @Param('id') id: string) {
    return this.threads.get(req.user.id, id);
  }
}
