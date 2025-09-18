import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { GetCurrentUser } from 'src/common/decorators';
import { RatingService } from './rating.service';
import { ratingDTO } from './dto';

@Controller('rating')
export class RatingController {
    constructor(private ratingService : RatingService){}

    /* Gives a rating to the buyer */
    @Post("GiveBuyerRating/:auctionId")
    async GiveBuyerRating(@Body() dto: ratingDTO, @Query("auctionId") auctionId: string, @GetCurrentUser("sub") userId: string){
        return await this.ratingService.GiveBuyerRating(dto,auctionId, userId);
    }

    /* Gives a rating to the seller */
    @Post("GiveSellerRating/:auctionId")
    async GiveSellerRating(@Body() dto: ratingDTO, @Query("auctionId") auctionId: string, @GetCurrentUser("sub") userId: string){
        return await this.ratingService.GiveSellerRating(dto,auctionId, userId);
    }
    //TODO: ADD MORE METHODS TO GET RATINGS
}
