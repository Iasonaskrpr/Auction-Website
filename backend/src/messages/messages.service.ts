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
                receiverId: userId
            }
        });
    }
    /* Returns all outgoing messages for a certain user */
    async GetOutgoing(userId: string){
        return await this.prisma.message.findMany({
            where:{
                senderId: userId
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
        else if(message.receiverId != userId && message.senderId != userId){
            throw new BadRequestException("You are not authorized to view this message");
        }
        else if(message.read == false && message.receiverId == userId){
            await this.prisma.message.update({
                where:{
                    messageId: message.messageId
                },
                data:{
                    read: true
                }
            });
            await this.prisma.user.update({
                where:{
                    username: userId
                },
                data:{
                    unreadMessages: {decrement: 1}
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
                canMessage: true,
            }
        });
        if(!sender || !sender.canMessage){
            throw new NotFoundException("User was not found");
        }
        else if(!sender.canMessage.includes(dto.receiverId)){
            throw new BadRequestException("Cannot message this user");
        }
        const auction = await this.prisma.auction.findUnique({
            where:{
                auctionerId: dto.receiverId,
                winnerId: userId,
                itemID: dto.auctionId
            }
        });
        if(!auction){
            throw new BadRequestException("Can't message user regarding this auction");
        }
        try{
            const message = await this.prisma.message.create({
                data:{
                    senderId: userId,
                    receiverId: dto.receiverId,
                    messageTitle: dto.title,
                    messageBody: dto.body,
                    auctionId: dto.auctionId
                }
            });
            await this.prisma.user.update({
                where:{
                    username: dto.receiverId
                },
                data:{
                    unreadMessages: {increment: 1}
                }
            });
        }
        catch(error){
            throw new InternalServerErrorException("Could not send message");
        }
        
        return { message:"Message was sent successfully" }
    }
}
