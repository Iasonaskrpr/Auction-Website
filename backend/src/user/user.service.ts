import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService){}
    async getUserInfo(userId: string){
        const user = await this.prisma.user.findUnique({
            where:{
                username: userId
            },
            select:{
                info:{
                    select:{
                        username: true,
                        FirstName: true,
                        LastName: true,
                        MiddleName: true,
                        Country: true
                    },
                },
                isVerified: true,
                SRating: true,
                BRating: true
            }
        });
        if(!user){
            throw new NotFoundException("User does not exist");
        }
        return user;
    }
    //Maybe add bids as well???
    async getUserAuctions(userId: string){
        const auctions = await this.prisma.auction.findMany({
            where:{
                auctionerId: userId
            }
        });
        if(!auctions){
            throw new NotFoundException("User was not found")
        }
        return auctions;
    }
}
