import { Controller, Get, Param } from '@nestjs/common';
import { Public } from 'src/common/decorators';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
    constructor(private userService: UserService){}
    @Public()
    @Get(":username")
    async getUserInfo(@Param("username") userId: string){
        return await this.userService.getUserInfo(userId);
    }
    @Public()
    @Get("auctions/:username")
    async getUserAuctions(@Param("username") userId: string){
        return await this.userService.getUserAuctions(userId);
    }
    @Public()
    @Get("ratings/seller/:username")
    async getSellerRatings(@Param("username") userId: string){
        return await this.userService.getSellerRatings(userId);
    }
    @Public()
    @Get("ratings/buyer/:username")
    async getBuyerRatings(@Param("username") userId: string){
        return await this.userService.getBuyerRatings(userId);
    }
}
