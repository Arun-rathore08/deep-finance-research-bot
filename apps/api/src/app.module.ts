import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { ThreadsModule } from './modules/threads/threads.module';
import { MessagesModule } from './modules/messages/messages.module';
import { StreamModule } from './modules/stream/stream.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SourcesModule } from './modules/sources/sources.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ThreadsModule,
    MessagesModule,
    StreamModule,
    ReportsModule,
    SourcesModule
  ]
})
export class AppModule {}
