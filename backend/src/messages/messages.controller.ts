import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { GetCurrentUser } from 'src/common/decorators';
import { MessagesService } from './messages.service';
import { MessageDTO } from './dto';

@Controller('messages')
export class MessagesController {
    constructor(private messagesService: MessagesService){}
    @Get("GetIncoming")
    async GetIncoming(@GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetIncoming(userId);
    }
    @Get("GetOutgoing")
    async GetOutgoing(@GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetOutgoing(userId);
    }
    @Get("GetMessage/:messageId")
    async GetMessage(@Query("messageId") messageId: number, @GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetMessage(userId,messageId);
    }
    @Post("SendMessage")
    async SendMessage(@Body() dto: MessageDTO, @GetCurrentUser("sub") senderId: string){
        return await this.messagesService.sendMessage(senderId,dto);
    }
}
