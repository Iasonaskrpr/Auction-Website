import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MessageDTO } from './dto';

@Injectable()
export class MessagesService {
    constructor(private prisma : PrismaService){}
    /* Returns all incoming messages for a certain user */
    async GetIncoming(userId: string){
        return await this.prisma.message.findMany({
            where:{
                ReceiverId: userId
            }
        });
    }
    /* Returns all outgoing messages for a certain user */
    async GetOutgoing(userId: string){
        return await this.prisma.message.findMany({
            where:{
                SenderId: userId
            }
        });
    }
    /* Gets a message by ID, if user is the receiver and it has not been read, counters change accordingly
       RETURNS: Message with id-> messageId */
    async GetMessage(userId: string, messageId: number){
        const message = await this.prisma.message.findUnique({
            where:{
                messageId
            }
        });
        if(!message){
            throw new NotFoundException("Message was not found");
        }
        else if(message.ReceiverId != userId && message.SenderId != userId){
            throw new BadRequestException("You are not authorized to view this message");
        }
        else if(message.Read == false && message.ReceiverId == userId){
            await this.prisma.message.update({
                where:{
                    messageId: message.messageId
                },
                data:{
                    Read: true
                }
            });
            await this.prisma.user.update({
                where:{
                    username: userId
                },
                data:{
                    UnreadMessages: {decrement: 1}
                }
            });
        }
        return message;
    }
    /* Sends A message and updates user unread messages count, can only message a user regarding an auction they have won
       RETURNS: message that was sent */
    async sendMessage(userId: string, dto: MessageDTO){
        const sender = await this.prisma.user.findUnique({
            where:{
                username: userId
            },
            select:{
                CanMessage: true,
            }
        });
        if(!sender || !sender.CanMessage){
            throw new NotFoundException("User was not found");
        }
        else if(!sender.CanMessage.includes(dto.receiverId)){
            throw new BadRequestException("Cannot message this user");
        }
        const auction = await this.prisma.auction.findUnique({
            where:{
                auctionerId: dto.receiverId,
                WinnerId: userId,
                ItemID: dto.auctionId
            }
        });
        if(!auction){
            throw new BadRequestException("Can't message user regarding this auction");
        }
        try{
            const message = await this.prisma.message.create({
                data:{
                    SenderId: userId,
                    ReceiverId: dto.receiverId,
                    MessageTitle: dto.title,
                    MessageBody: dto.body,
                    AuctionId: dto.auctionId
                }
            });
            await this.prisma.user.update({
                where:{
                    username: dto.receiverId
                },
                data:{
                    UnreadMessages: {increment: 1}
                }
            });
        }
        catch(error){
            throw new InternalServerErrorException("Could not send message");
        }
        
        return { message:"Message was sent successfully" }
    }
}
