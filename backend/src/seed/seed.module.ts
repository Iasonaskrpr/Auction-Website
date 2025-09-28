import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { SeedService } from './seed.service';
import { ScheduleModule } from '@nestjs/schedule';
import { AuctionModule } from '../auction/auction.module';
import { AuctionScheduler } from '../auction/scheduler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    
  ],
  providers: [PrismaService, SeedService,AuctionScheduler],
  exports: [SeedService],
})
export class SeedModule {}
