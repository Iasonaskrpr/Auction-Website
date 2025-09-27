import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import {
    createAuctionDto,
    startAuctionDto,
    editAuctionDto,
    deleteAuctionDto,
    submitBidDto,
} from './dto';
import { AuctionService } from './auction.service';
import { GetCurrentUser, Public } from 'src/common/decorators';
import { Category } from '@prisma/client';
import { TrackedUser } from './decorators';

@Controller('auction')
export class AuctionController {
    constructor(private auctionService: AuctionService) {}
    /* Check for existing category */
    private isValidCategory(value: string): value is Category {
        return Object.values(Category).includes(value as Category);
    }

    /* Create a new auction */
    @Post('create')
    async createAuction(
        @Body() dto: createAuctionDto,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.createAuction(dto, userId);
    }

    /* Start an auction */
    @Patch('start')
    async startAuction(
        @Body() dto: startAuctionDto,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.startAuction(dto, userId);
    }

    /* Edit an auction */
    @Patch('edit')
    async editAuction(
        @Body() dto: editAuctionDto,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.editAuction(dto, userId);
    }

    /* Delete an auction */
    @Delete('delete')
    async deleteAuction(
        @Body() dto: deleteAuctionDto,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.deleteAuction(dto, userId);
    }

    /* Get auction by id, with optional tracking */
    @Public()
    @Get('getAuction/:auctionId')
    async getAuction(
        @Param('auctionId') auctionId: string,
        @TrackedUser() trackedUser?: string,
    ) {
        console.log('Tracked user in get auction: ', trackedUser);
        return await this.auctionService.getAuction(auctionId, trackedUser);
    }

    /* Search for auctions with optional tracking */
    @Public()
    @Post('search')
    async searchForAuctions(
        @Query('q') q?: string,
        @Query('category') category?: string,
        @Query('lat') lat?: number,
        @Query('lon') lon?: number,
        @Query('radius') radiusKm?: number,
        @Query('priceMin') priceMin?: number,
        @Query('priceMax') priceMax?: number,
        @TrackedUser() trackedUser?: string,
    ) {
        if (category && !this.isValidCategory(category)) {
            throw new BadRequestException(
                'Category provided in search is not valid',
            );
        }
        return await this.auctionService.searchForAuctions(
            {
                q,
                category,
                locationLat: lat,
                locationLon: lon,
                radiusKm,
                priceMin,
                priceMax,
            },
            trackedUser,
        );
    }

    /* Submit a bid on an auction */
    @Patch('bidOnAuction/:auctionId')
    async submitBid(
        @Param('auctionId') auctionId: string,
        @GetCurrentUser('sub') userId: string,
        @Body() dto: submitBidDto,
    ) {
        return await this.auctionService.submitBid(auctionId, userId, dto);
    }

    /* Get latest bid for an auction */
    @Public()
    @Get('getLastBid/:auctionId')
    async getLatestBid(@Param('auctionId') auctionId: string) {
        return await this.auctionService.getLatestBid(auctionId);
    }

    /* Get last N bids for an auction */
    @Public()
    @Get('Bids/:auctionId')
    async getBids(@Param('auctionId') auctionId: string) {
        return await this.auctionService.getBids(auctionId);
    }

    @Post('bookmark/:auctionId')
    async bookmarkAuction(
        @Param('auctionId') auctionId: string,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.bookmarkAuction(auctionId, userId);
    }

    @Delete('bookmark/:auctionId')
    async removeBookmark(
        @Param('auctionId') auctionId: string,
        @GetCurrentUser('sub') userId: string,
    ) {
        return await this.auctionService.removeBookmark(auctionId, userId);
    }

    @Get('bookmarks')
    async getBookmarks(@GetCurrentUser('sub') userId: string) {
        return await this.auctionService.getBookmarks(userId);
    }
}
