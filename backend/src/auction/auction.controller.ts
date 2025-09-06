import { Body, Controller, Patch, Post } from '@nestjs/common';
import { createAuctionDto, startAuctionDto } from './dto';
import { AuctionService } from './auction.service';
import { GetCurrentUser } from 'src/common/decorators';
import { editAuctionDto } from './dto/edit-auction.dto';

@Controller('auction')
export class AuctionController {
    constructor(private auctionService: AuctionService){}

    @Post("create")
    async createAuction(@Body() dto: createAuctionDto, @GetCurrentUser("sub") userId: string){
        return await this.auctionService.createAuction(dto, userId);
    }
    @Patch("start")
    async startAuction(@Body() dto: startAuctionDto, @GetCurrentUser("sub") userId: string){
        return await this.auctionService.startAuction(dto,userId);
    }
    @Patch("edit")
    async editAuction(@Body() dto: editAuctionDto, @GetCurrentUser("sub") userId: string){
        return await this.auctionService.editAuction(dto, userId);
    }
}
