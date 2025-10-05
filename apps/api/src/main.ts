import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: process.env.WEB_ORIGIN || 'http://localhost:3000',
      credentials: true
    }
  });
  const port = process.env.PORT_API ? Number(process.env.PORT_API) : 4000;
  await app.listen(port);
  console.log(`API on http://localhost:${port}`);
}
bootstrap();
