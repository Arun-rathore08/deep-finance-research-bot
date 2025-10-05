import { Controller, Get, Param, Req, Sse, UseGuards, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtGuard } from '../auth/jwt.guard';
import Redis from 'ioredis';

@Controller('threads/:id/stream/:runId')
@UseGuards(JwtGuard)
export class StreamController {
  constructor(@Inject('REDIS_SUB') private readonly sub: Redis) {}

  @Sse()
  stream(@Req() req, @Param('id') threadId: string, @Param('runId') runId: string): Observable<MessageEvent> {
    const channel = `${threadId}:${runId}`;
    return new Observable((subscriber) => {
      const onMessage = (_: string, message: string) => {
        try {
          const payload = JSON.parse(message);
          const type = payload.type || 'trace';
          if (type === 'report_chunk') {
            subscriber.next({ type: 'answer', data: payload.chunk } as any);
          } else if (type === 'sources') {
            subscriber.next({ type: 'sources', data: JSON.stringify(payload.sources) } as any);
          } else if (type === 'done' || type === 'final') {
            subscriber.next({ type: 'final', data: payload.report || '' } as any);
          } else if (type === 'trace' || type === 'token') {
            subscriber.next({ type: 'trace', data: payload.note || payload.token || JSON.stringify(payload) } as any);
          } else {
            subscriber.next({ data: message } as any);
          }
        } catch {
          subscriber.next({ data: message } as any);
        }
      };
      this.sub.subscribe(channel, () => {});
      this.sub.on('message', onMessage);
      return () => {
        this.sub.off('message', onMessage);
        this.sub.unsubscribe(channel);
      };
    });
  }
}