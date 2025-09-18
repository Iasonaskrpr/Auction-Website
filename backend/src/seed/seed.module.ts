import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // import this
import { PrismaService } from '../prisma/prisma.service';
import { SeedService } from './seed.service';

@Module({
  imports: [ConfigModule], // make ConfigService available
  providers: [PrismaService, SeedService],
  exports: [SeedService],
})
export class SeedModule {}