import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger } from '@nestjs/common';
import { AllExceptionsFilter } from './config/filters/all-exception.filter.js';

const logger = new Logger('RELAY_BACKEND');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new AllExceptionsFilter());
  const PORT = process.env.PORT;
  await app.listen(PORT ?? 3000);
  logger.log(`Backend Started On ${PORT}`);
}
await bootstrap();
