import { Controller, Get, Param } from '@nestjs/common';
import { GetCurrentUser, Public } from 'src/common/decorators';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
    constructor(private userService: UserService){}

    /* Returns user information */
    @Public()
    @Get(":username")
    async getUserInfo(@Param("username") userId: string){
        return await this.userService.getUserInfo(userId);
    }
    
    /* Returns all auctions created by a certain user */
    @Public()
    @Get("auctions/:username")
    async getUserAuctions(@Param("username") userId: string){
        return await this.userService.getUserAuctions(userId);
    }

    /* Returns all seller ratings for a certain user */
    @Public()
    @Get("ratings/seller/:username")
    async getSellerRatings(@Param("username") userId: string){
        return await this.userService.getSellerRatings(userId);
    }

    /* Returns all buyer ratings for a certain user */
    @Public()
    @Get("ratings/buyer/:username")
    async getBuyerRatings(@Param("username") userId: string){
        return await this.userService.getBuyerRatings(userId);
    }

    
    @Get("recomendations")
    async getRecomendations(@GetCurrentUser("sub") userId: string){
        return await this.userService.getRecomendations(userId);
    }
}