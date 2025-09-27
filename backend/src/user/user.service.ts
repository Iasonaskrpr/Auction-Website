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
                        firstName: true,
                        lastName: true,
                        middleName: true,
                        country: true
                    },
                },
                isVerified: true,
                ratingAsSeller: true,
                ratingAsBuyer: true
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
    async getSellerRatings(userId: string){
        const ratings = await this.prisma.sellerRating.findMany({
            where:{
                rateeId: userId
            }
        });
        if(!ratings){
            throw new NotFoundException("User was not found")
        }
        return ratings;
    }
    async getBuyerRatings(userId: string){
        const ratings = await this.prisma.buyerRating.findMany({
            where:{
                rateeId: userId
            }
        });
        if(!ratings){
            throw new NotFoundException("User was not found")
        }
        return ratings;
    }
    async getRecomendations(userId: string){
        const recomendations =  await this.prisma.user.findUnique({
            where:{
                username: userId
            },
            select:{
                topRecommendations: true
            }
        });
        if(recomendations){
            return this.prisma.auction.findMany({
                where:{
                    itemID:{in: recomendations.topRecommendations}
                }
            });
        }
        
    }
}
