import { Global, Module } from '@nestjs/common';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_PUB',
      useFactory: () => new Redis(process.env.REDIS_URL!)
    },
    {
      provide: 'REDIS_SUB',
      useFactory: () => new Redis(process.env.REDIS_URL!)
    }
  ],
  exports: ['REDIS_PUB', 'REDIS_SUB']
})
export class RedisModule {}
