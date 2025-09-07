import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { createAuctionDto, startAuctionDto, editAuctionDto, deleteAuctionDto } from './dto';
import { AuctionService } from './auction.service';
import { GetCurrentUser, Public } from 'src/common/decorators';
import { Category } from '@prisma/client';

@Controller('auction')
export class AuctionController {
    constructor(private auctionService: AuctionService){}
    // Helper function to validate Prisma enum
    private isValidCategory(value: string): value is Category {
        return Object.values(Category).includes(value as Category);
    }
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
    @Get("category")
    async getAuctionsByCategory(@Query('category') categoryName: string){
        if(!this.isValidCategory(categoryName)){
            throw new BadRequestException("Category does not exist")
        }
        return await this.auctionService.getAuctionsByCategory(categoryName);
    }
    // EDIT THIS TO ACCEPT CATEGORIES LOCATION ETC.
    @Public()
    @Get("search")
    async searchForAuctions(@Query('q') search: string){
        return await this.auctionService.searchForAuctions(search);
    }
}
