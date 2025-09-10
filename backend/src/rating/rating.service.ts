import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ratingDTO } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class RatingService {
    constructor(private prisma : PrismaService){}
    async GiveBuyerRating(dto : ratingDTO,auctionId: string, userId: string){
        const auction = await this.prisma.auction.findUnique({
            where:{
                ItemID: auctionId
            },
            select:{
                WinnerId: true,
                auctionerId: true,
            
            }
        });
        
        if(!auction) throw new NotFoundException("Auction was not found");
        else if(!auction.WinnerId){
            throw new BadRequestException("Auction has no winner")
        }
        else if(auction.WinnerId != dto.rateeId) throw new BadRequestException("Can't give rating to a user that did not win the auction");
        else if(auction.auctionerId != userId) throw new BadRequestException("Only the seller of the auction can give a rating to the buyer");
        try{
            await this.prisma.buyerRating.create({
                data:{
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                    AuctionId: auctionId
                }
            });
            const buyer = await this.prisma.user.findUnique({
                where:{
                    username: dto.rateeId
                },
                select:{
                    BRating: true,
                    BNumberOfRatings: true
                }
            });
            if(!buyer){
                throw new InternalServerErrorException("Something unexpected happened")
            }
            const newRating = ((buyer.BRating * buyer.BNumberOfRatings) +dto.score)/(buyer.BNumberOfRatings + 1)
            await this.prisma.user.update({
                where:{
                    username: dto.rateeId
                },
                data:{
                    BNumberOfRatings: buyer.BNumberOfRatings + 1,
                    BRating: newRating
                }
            });
        }
        catch(error){
            throw new InternalServerErrorException("Something unexpected happened")
        }
        return {message: "Submited buyer rating for " + dto.rateeId };
    }
    async GiveSellerRating(dto : ratingDTO,auctionId: string,  userId: string){
        const auction = await this.prisma.auction.findUnique({
            where:{
                ItemID: auctionId
            },
            select:{
                WinnerId: true,
                auctionerId: true,
            
            }
        });
        
        if(!auction) throw new NotFoundException("Auction was not found");
        else if(!auction.WinnerId){
            throw new BadRequestException("Auction has no winner")
        }
        else if(auction.WinnerId != userId) throw new BadRequestException("Can't give a rating to the seller if you didn't win the auction");
        else if(auction.auctionerId != dto.rateeId) throw new BadRequestException("You can only give a rating to the seller of the auction");
        try{
            await this.prisma.sellerRating.create({
                data:{
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                    AuctionId: auctionId
                }
            });
            const buyer = await this.prisma.user.findUnique({
                where:{
                    username: dto.rateeId
                },
                select:{
                    SRating: true,
                    SNumberOfRatings: true
                }
            });
            if(!buyer){
                throw new InternalServerErrorException("Something unexpected happened");
            }
            const newRating = ((buyer.SRating * buyer.SNumberOfRatings) +dto.score)/(buyer.SNumberOfRatings + 1)
            await this.prisma.user.update({
                where:{
                    username: dto.rateeId
                },
                data:{
                    SNumberOfRatings: buyer.SNumberOfRatings + 1,
                    SRating: newRating
                }
            });
        }
        catch(error){
            throw new InternalServerErrorException("Something unexpected happened")
        }
        return {message: "Submited seller rating for " + dto.rateeId };
    }
}
