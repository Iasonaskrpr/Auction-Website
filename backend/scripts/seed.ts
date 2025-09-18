import { NestFactory } from '@nestjs/core';
import { SeedModule } from '../src/seed/seed.module';
import { SeedService } from '../src/seed/seed.service';

async function bootstrap() {
  // Create a standalone Nest application context with only SeedModule
  const app = await NestFactory.createApplicationContext(SeedModule);

  const seedService = app.get(SeedService);
  await seedService.run();

  await app.close();
  console.log('Seeding completed!');
}

bootstrap();
