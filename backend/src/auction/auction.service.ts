import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createAuctionDto, startAuctionDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Auction } from '@prisma/client';
import { editAuctionDto } from './dto/edit-auction.dto';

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
            }
        })
        return {message: "Successfully started auction"}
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

            return await tx.auction.update({
                where: { ItemID: dto.itemId },
                data: {
                    ...dto
                }   ,
            });
        });
    }


}
