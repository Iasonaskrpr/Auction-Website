import { Module } from '@nestjs/common';
import { AuctionService } from './auction.service';
import { AuctionController } from './auction.controller';
import { auctionScheduler } from './scheduler';

@Module({
    providers: [AuctionService, auctionScheduler],
    controllers: [AuctionController],
})
export class AuctionModule {}
