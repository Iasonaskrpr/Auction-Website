import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ratingDTO } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class RatingService {
    constructor(private prisma : PrismaService){}
    async GiveBuyerRating(dto : ratingDTO,auctionId: string, userId: string){
        const auction = await this.prisma.auction.findUnique({
            where:{
                itemID: auctionId
            },
            select:{
                winnerId: true,
                auctionerId: true,
            
            }
        });
        
        if(!auction) throw new NotFoundException("Auction was not found");
        else if(!auction.winnerId){
            throw new BadRequestException("Auction has no winner")
        }
        else if(auction.winnerId != dto.rateeId) throw new BadRequestException("Can't give rating to a user that did not win the auction");
        else if(auction.auctionerId != userId) throw new BadRequestException("Only the seller of the auction can give a rating to the buyer");
        try{
            await this.prisma.buyerRating.create({
                data:{
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                    auctionId: auctionId
                }
            });
            const buyer = await this.prisma.user.findUnique({
                where:{
                    username: dto.rateeId
                },
                select:{
                    ratingAsBuyer: true,
                    numOfRatingsAsBuyer: true
                }
            });
            if(!buyer){
                throw new InternalServerErrorException("Something unexpected happened")
            }
            const newRating = ((buyer.ratingAsBuyer * buyer.numOfRatingsAsBuyer) +dto.score)/(buyer.numOfRatingsAsBuyer + 1)
            await this.prisma.user.update({
                where:{
                    username: dto.rateeId
                },
                data:{
                    numOfRatingsAsBuyer: buyer.numOfRatingsAsBuyer + 1,
                    ratingAsBuyer: newRating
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
                itemID: auctionId
            },
            select:{
                winnerId: true,
                auctionerId: true,
            
            }
        });
        
        if(!auction) throw new NotFoundException("Auction was not found");
        else if(!auction.winnerId){
            throw new BadRequestException("Auction has no winner")
        }
        else if(auction.winnerId != userId) throw new BadRequestException("Can't give a rating to the seller if you didn't win the auction");
        else if(auction.auctionerId != dto.rateeId) throw new BadRequestException("You can only give a rating to the seller of the auction");
        try{
            await this.prisma.sellerRating.create({
                data:{
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                    auctionId: auctionId
                }
            });
            const buyer = await this.prisma.user.findUnique({
                where:{
                    username: dto.rateeId
                },
                select:{
                    ratingAsSeller: true,
                    numOfRatingsAsSeller: true
                }
            });
            if(!buyer){
                throw new InternalServerErrorException("Something unexpected happened");
            }
            const newRating = ((buyer.ratingAsSeller * buyer.numOfRatingsAsSeller) +dto.score)/(buyer.numOfRatingsAsSeller + 1)
            await this.prisma.user.update({
                where:{
                    username: dto.rateeId
                },
                data:{
                    numOfRatingsAsSeller: buyer.numOfRatingsAsSeller + 1,
                    ratingAsSeller: newRating
                }
            });
        }
        catch(error){
            throw new InternalServerErrorException("Something unexpected happened")
        }
        return {message: "Submited seller rating for " + dto.rateeId };
    }
}
