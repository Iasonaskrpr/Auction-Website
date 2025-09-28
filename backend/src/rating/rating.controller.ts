import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { GetCurrentUser } from 'src/common/decorators';
import { RatingService } from './rating.service';
import { ratingDTO } from './dto';

@Controller('rating')
export class RatingController {
    constructor(private ratingService : RatingService){}

    /* Gives a rating to the buyer */
    @Post("GiveBuyerRating")
    async GiveBuyerRating(@Body() dto: ratingDTO, @GetCurrentUser("sub") userId: string){
        return await this.ratingService.GiveBuyerRating(dto, userId);
    }

    /* Gives a rating to the seller */
    @Post("GiveSellerRating")
    async GiveSellerRating(@Body() dto: ratingDTO, @GetCurrentUser("sub") userId: string){
        return await this.ratingService.GiveSellerRating(dto,  userId);
    }
}
