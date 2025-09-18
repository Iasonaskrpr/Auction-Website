import { NestFactory } from '@nestjs/core';
import { SeedModule } from '../src/seed/seed.module';
import { SeedService } from '../src/seed/seed.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(SeedModule);
  const seedService = app.get(SeedService);

  const confirm = process.argv.includes('--force'); // optional safety

  if (!confirm) {
    console.log('⚠️  This will delete ALL data in the database!');
    console.log('Run with "--force" to confirm.');
    await app.close();
    process.exit(0);
  }

  console.log('Clearing database...');
  await seedService.clearDatabase();
  console.log('Database cleared ✅');

  await app.close();
  process.exit(0);
}

bootstrap();