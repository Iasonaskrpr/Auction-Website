import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { GetCurrentUser } from 'src/common/decorators';
import { MessagesService } from './messages.service';
import { MessageDTO } from './dto';

@Controller('messages')
export class MessagesController {
    constructor(private messagesService: MessagesService){}

    /* Returns all incoming messages for a certain user */
    @Get("GetIncoming")
    async GetIncoming(@GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetIncoming(userId);
    }

    /* Returns all outgoing messages for a certain user */
    @Get("GetOutgoing")
    async GetOutgoing(@GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetOutgoing(userId);
    }

    /* Returns a message by ID */
    @Get("GetMessage/:messageId")
    async GetMessage(@Query("messageId") messageId: number, @GetCurrentUser("sub") userId: string){
        return await this.messagesService.GetMessage(userId,messageId);
    }

    /* Sends A message and updates user unread messages count, can only message a user regarding an auction they have won */
    @Post("SendMessage")
    async SendMessage(@Body() dto: MessageDTO, @GetCurrentUser("sub") senderId: string){
        return await this.messagesService.sendMessage(senderId,dto);
    }
}
