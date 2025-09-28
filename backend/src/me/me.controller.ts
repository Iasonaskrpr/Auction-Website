import { Controller, Get } from '@nestjs/common';
import { MeService } from './me.service';
import { GetCurrentUser } from 'src/common/decorators';

/* Controller for user-related routes */
@Controller('me')
export class MeController {
    constructor(private meService: MeService){}

    @Get("myAuctions")
    async getMyAuctions(@GetCurrentUser("sub") userId: string){
        return await this.meService.getMyAuctions(userId);
    }
    @Get("myInfo")
    async getMyInfo(@GetCurrentUser("sub") userId: string){
        return await this.meService.getMyInfo(userId);
    }

    @Get("recommendations")
    async getRecommendations(@GetCurrentUser("sub") userId: string){
        return await this.meService.getRecommendations(userId);
    }

}