import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createAuctionDto, startAuctionDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Auction, Category } from '@prisma/client';
import { editAuctionDto } from './dto/edit-auction.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { contains } from 'class-validator';

@Injectable()
export class AuctionService {
    constructor(private prisma: PrismaService) {}
    async createAuction(dto: createAuctionDto, userId: string){
        const user = await this.prisma.user.findUnique({
            where:{
                username:userId
            }
        })
        if(!user){
            throw new NotFoundException("User was not found")
        }
        else if(!user.isVerified){
            throw new BadRequestException("User is not verified, wait for admin approval")
        }
        try{
            return await this.prisma.auction.create({
                data:{
                    Name: dto.name,
                    lat: dto.lat,
                    lon: dto.lon,
                    Description: dto.Description,
                    First_Bid: dto.First_Bid,
                    auctionerId: userId,
                    Buy_Price: dto.Buy_Price
                }
            })
        }
        catch (error) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2002') {
                    throw new BadRequestException('An auction with this name already exists for this user.');
                }
            }
            throw error; 
        }
        
    }
    async startAuction(dto: startAuctionDto, userId: string){
        const auction = await this.prisma.auction.findUnique({
            where:{
                ItemID: dto.itemId
            },
            select:{
                auctionerId: true
            }
        })
        if(!auction){
            throw new NotFoundException("Auction was not found")
        }
        else if(auction.auctionerId !== userId){
            throw new BadRequestException("User does not own this auction")
        }
        if(dto.endTime.getTime() < dto.startTime.getTime()){
            throw new BadRequestException("Start time cannot be earlier than end time")
        }
        const diff = dto.endTime.getTime() - dto.startTime.getTime();
        if (diff < 30*60*1000){
            throw new BadRequestException("Auction must last for at least 30 minutes")
        }
        const result = await this.prisma.auction.update({
            where:{
                ItemID: dto.itemId
            },
            data:{
                startedAt: dto.startTime,
                endsAt: dto.endTime
            },
            select:{
                Name:true,
                startedAt: true
            }
        })
        const now = new Date();
        if(!result.Name){
            throw new BadRequestException("Could not start auction")
        }
        else if(result.startedAt && result.startedAt.getTime() < now.getTime()){
            return {message: "Auction will start at "+ result.startedAt.toLocaleString()}
        }
        return {message: "Auction has started successfully"}
    }

    async editAuction(dto: editAuctionDto, userId: string) {
        return await this.prisma.$transaction(async (tx) => {
            const [auction] = await tx.$queryRaw<Auction[]>`
            SELECT * FROM "Auction"
            WHERE "ItemID" = ${dto.itemId}
            FOR UPDATE
            `;

            if (!auction) throw new BadRequestException("Auction not found");

            if (auction.auctionerId !== userId) {
            throw new BadRequestException("This user does not own this auction");
            }

            if (dto.endsAt && auction.startedAt) {
                const newDuration = dto.endsAt.getTime() - auction.startedAt.getTime();
                if (dto.endsAt.getTime() < auction.startedAt.getTime() || newDuration < 30 * 60 * 1000) {
                    throw new BadRequestException("Auction must last at least 30 minutes");
                }
            }

            if (auction.Number_of_Bids > 0) {
                throw new BadRequestException("Can't edit auction after first bid is made");
            }

            if (auction.endsAt && auction.endsAt.getTime() < Date.now()) {
                throw new BadRequestException("Cannot edit auction after it has ended");
            }
            const { itemId, ...data } = dto;
            const edited =  await tx.auction.update({
                where: { ItemID: itemId },
                data: {
                    ...data
                },
                select:{
                    Name: true
                }
            });
            if(!edited.Name){
                throw new BadRequestException("Could not edit auction")
            }
            return {message: "Edited auction " + edited.Name};
            
        });
    }
    async deleteAuction(dto: editAuctionDto, userId: string) {
        return await this.prisma.$transaction(async (tx) => {
            const [auction] = await tx.$queryRaw<Auction[]>`
            SELECT * FROM "Auction"
            WHERE "ItemID" = ${dto.itemId}
            FOR UPDATE
            `;

            if (!auction) throw new BadRequestException("Auction not found");

            if (auction.auctionerId !== userId) {
            throw new BadRequestException("This user does not own this auction");
            }

            if (auction.Number_of_Bids > 0) {
                throw new BadRequestException("Can't edit auction after first bid is made");
            }

            if (auction.endsAt && auction.endsAt.getTime() < Date.now()) {
                throw new BadRequestException("Cannot delete auction after it has ended");
            }

            const deleted =  await tx.auction.delete({
                where: { ItemID: dto.itemId },
                select:{
                    Name: true
                }
            });
            if(!deleted.Name){
                throw new BadRequestException("Could not delete auction")
            }
            return {message: "Deleted auction " + deleted.Name}
        });
    }
    async getAuction(auctionId: string){
        const result = await this.prisma.auction.findUnique({
            where:{
                ItemID: auctionId
            }
        });
        if(!result){
            throw new NotFoundException("Auction was not found");
        }
        return result;
    }
    async getAuctionsByCategory(categoryName: string){
        return await this.prisma.auction.findMany({
            where:{
                category: categoryName as Category,
            }
        })
    }
    async searchForAuctions(searchQuery: string){
        return await this.prisma.auction.findMany({
            where:{
                OR: [
                    {Name:{contains: searchQuery, mode: 'insensitive' }},
                    { Description:{contains: searchQuery, mode: 'insensitive' }}
                ]
            }
        });
    }
}
