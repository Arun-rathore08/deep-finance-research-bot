import { Module } from '@nestjs/common';
import { StreamController } from './stream.controller';
import { RedisModule } from '../../core/redis.module';

@Module({
  imports: [RedisModule],
  controllers: [StreamController]
})
export class StreamModule {}
