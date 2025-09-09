import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { createAuctionDto, startAuctionDto, editAuctionDto, deleteAuctionDto, submitBidDto } from './dto';
import { AuctionService } from './auction.service';
import { GetCurrentUser, Public } from 'src/common/decorators';
import { Category } from '@prisma/client';
import { TrackedUser } from './decorators';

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
    @Get("getAuction/:auctionId")
    async getAuction(@Param('auctionId') auctionId: string,@TrackedUser() trackedUser?: string){
        return await this.auctionService.getAuction(auctionId,trackedUser);
    }
    //May change to just country
    @Public()
    @Get("search")
    async searchForAuctions(
        @Query('q') q?: string,
        @Query('category') category?: string,
        @Query('lat') lat?: number,
        @Query('lon') lon?: number,
        @Query('radius') radiusKm?: number,
        @Query('priceMin') priceMin?: number,
        @Query('priceMax') priceMax?: number,
        @TrackedUser() trackedUser?: string
    ) {
        if(category && !this.isValidCategory(category)){
            throw new BadRequestException("Category provided in search is not valid")
        }
        return await this.auctionService.searchForAuctions({
            q,
            category,
            locationLat: lat,
            locationLon: lon,
            radiusKm,
            priceMin,
            priceMax,
        },
            trackedUser);
    }       
    @Patch("bidOnAuction/:auctionId")
    async submitBid(@Param("auctionId") auctionId: string, @GetCurrentUser("sub") userId: string,@Body() dto: submitBidDto){
        return await this.auctionService.submitBid(auctionId,userId,dto);
    }
    @Public()
    @Get("getLastBid/:auctionId")
    async getLatestBid(@Param("auctionId") auctionId: string){
        return await this.auctionService.getLatestBid(auctionId);
    }
    @Public()
    @Get("Bids/:auctionId")
    async getLastNBids(@Param("auctionId") auctionId: string, @Query("n") nBids: string){
        return await this.auctionService.getLastNBids(auctionId, nBids);
    }
}
