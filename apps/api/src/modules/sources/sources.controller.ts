import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { SourcesService } from './sources.service';

@Controller('threads/:id/sources')
@UseGuards(JwtGuard)
export class SourcesController {
  constructor(private sources: SourcesService) {}

  @Get()
  list(@Param('id') threadId: string) {
    return this.sources.list(threadId);
  }
}
