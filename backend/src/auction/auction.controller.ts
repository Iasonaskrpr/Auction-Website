import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { createAuctionDto, startAuctionDto, editAuctionDto, deleteAuctionDto } from './dto';
import { AuctionService } from './auction.service';
import { GetCurrentUser, Public } from 'src/common/decorators';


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
    // TODO: FIX LAT-LON CHECKS
    @Patch("edit")
    async editAuction(@Body() dto: editAuctionDto, @GetCurrentUser("sub") userId: string){
        return await this.auctionService.editAuction(dto, userId);
    }
    @Delete("delete")
    async deleteAuction(@Body() dto: deleteAuctionDto, @GetCurrentUser("sub") userId: string){
        return await this.auctionService.deleteAuction(dto, userId);
    }

    @Public()
    @Get(":auctionId")
    async getAuction(@Param('auctionId') auctionId: string){
        return await this.auctionService.getAuction(auctionId);
    }
    @Public()
    @Get("/category:categoryName")
    async getAuctionsByCategory(@Param('categoryName') categoryName: string){

    }
}
