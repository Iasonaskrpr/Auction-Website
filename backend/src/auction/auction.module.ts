import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuctionService } from './auction.service';
import { AuctionController } from './auction.controller';
import { AuctionScheduler } from './scheduler/auction.scheduler';

@Module({
    imports: [ScheduleModule],
    providers: [AuctionService, AuctionScheduler], // <-- provide the class
    controllers: [AuctionController],
})
export class AuctionModule {}
