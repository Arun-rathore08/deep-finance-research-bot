import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { ThreadsService } from '../threads/threads.service';

@Module({
  imports: [HttpModule.register({ timeout: 10000 })],
  controllers: [MessagesController],
  providers: [MessagesService, ThreadsService],
  exports: [MessagesService]
})
export class MessagesModule {}