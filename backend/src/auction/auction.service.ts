import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createAuctionDto, startAuctionDto, submitBidDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Auction, Category } from '@prisma/client';
import { editAuctionDto } from './dto/edit-auction.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';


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
        });
    }
    async searchForAuctions(filters: {
        q?: string;
        category?: string;
        locationLat?: number;
        locationLon?: number;
        radiusKm?: number;
        priceMin?: number;
        priceMax?: number;}) {
        const where: any = {};

        if (filters.q) {
            where.OR = [
            { Name: { contains: filters.q, mode: 'insensitive' } },
            { Description: { contains: filters.q, mode: 'insensitive' } },
            ];
        }

        if (filters.category) {
            where.category = filters.category;
        }

        if ( filters.locationLat !== undefined && filters.locationLon !== undefined && filters.radiusKm !== undefined ) {
            const R = filters.radiusKm;
            const latRange = R / 111; 
            const lonRange = R / (111 * Math.cos(filters.locationLat * Math.PI / 180));

            where.lat = { gte: filters.locationLat - latRange, lte: filters.locationLat + latRange };
            where.lon = { gte: filters.locationLon - lonRange, lte: filters.locationLon + lonRange };
        }

        if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
            where.AND = [
            {
                OR: [
                {
                    Currently: {
                    gte: filters.priceMin ?? undefined,
                    lte: filters.priceMax ?? undefined,
                    },
                },
                {
                    Currently: null,
                    First_Bid: {
                    gte: filters.priceMin ?? undefined,
                    lte: filters.priceMax ?? undefined,
                    },
                },
                ],
            },
            ];
        }

        return await this.prisma.auction.findMany({ where });
    }
    // async submitBid(auctionId: string, userId: string, dto: submitBidDto) {
    //     const user = await this.prisma.user.findUnique({
    //         where: { username: userId },
    //     });

    //     if (!user) throw new NotFoundException("User was not found");
    //     if (!user.isVerified) throw new BadRequestException("Unverified users can't submit bids");

    //     return await this.prisma.$transaction(async (tx) => {
    //         const auction = await tx.auction.findUnique({
    //         where: { ItemID: auctionId },
    //         });

    //         if (!auction) throw new NotFoundException("Auction not found");
    //         if (user.username === auction.auctionerId) throw new BadRequestException("You cannot submit a bid in your own auction");

    //         const now = new Date();
    //         if (!auction.startedAt || now < auction.startedAt) throw new BadRequestException("Cannot bid in an auction that has not started yet");
    //         if (!auction.endsAt || now > auction.endsAt) throw new BadRequestException("Cannot bid in an auction that has ended");

    //         const currentPrice = auction.Currently ?? auction.First_Bid;

    //         if (dto.amount >= Number(auction.Buy_Price)) {
    //         const updated = await tx.auction.updateMany({
    //             where: {
    //             ItemID: auctionId,
    //             Currently: { lt: Number(auction.Buy_Price) }, 
    //             },
    //             data: {
    //             Number_of_Bids: { increment: 1 },
    //             Currently: auction.Buy_Price,
    //             endsAt: now,
    //             },
    //         });

    //         if (updated.count === 0) throw new BadRequestException("Auction already updated by another bid");

    //         await tx.bid.create({
    //             data: { UserID: userId, auctionId, Amount: auction.Buy_Price, Rating: user.SRating },
    //         });

    //         return { message: "Auction ended, bought with Buy Now", price: auction.Buy_Price };
    //         }

    //         if (dto.amount <= Number(currentPrice)) {
    //         throw new BadRequestException(`Bid too low, current bid is: ${currentPrice}`);
    //         }

    //         const updated = await tx.auction.updateMany({
    //         where: {
    //             ItemID: auctionId,
    //             Currently: { lt: dto.amount }, 
    //         },
    //         data: {
    //             Currently: dto.amount,
    //             Number_of_Bids: { increment: 1 },
    //         },
    //         });

    //         if (updated.count === 0) {
    //             throw new BadRequestException(`Bid too low, current bid is: ${currentPrice}`);
    //         }

    //         await tx.bid.create({
    //             data: { UserID: userId, auctionId, Amount: dto.amount, Rating: user.SRating },
    //         });

    //         return { message: "Bid placed successfully", price: dto.amount };
    //     });
    // }
     async submitBid(auctionId: string, userId: string, dto: submitBidDto){
        const user = await this.prisma.user.findUnique({
                where:{
                    username: userId
                }
            });
        if(!user) throw new NotFoundException("User was not found");

        else if(!user.isVerified) throw new BadRequestException("Unverified users can't submit bids");

        return await this.prisma.$transaction(async (tx) => {
            const auction = await tx.auction.findUnique({
                where:{
                    ItemID: auctionId,
                }
            });

            if (!auction) throw new NotFoundException("Auction not found");

            else if(user.username == auction.auctionerId) throw new BadRequestException("You cannot submit a bid in your own auction");

            const time = Date.now()
            
            if(!auction.startedAt || time < auction.startedAt.getTime() ) throw new BadRequestException("Cannot bid in an auction that has not started yet");
            
            else if(!auction.endsAt || auction.endsAt.getTime() < time) throw new BadRequestException("Cannot Bid in an auction that has ended");

            if(dto.amount >= Number(auction.Buy_Price)){
                const updated = await tx.auction.updateMany({
                    where:{
                        ItemID: auctionId,
                        Currently: { lt: dto.amount },
                    },
                    data:{
                        Number_of_Bids: auction.Number_of_Bids + 1,
                        endsAt: new Date(),
                        Currently: auction.Buy_Price,
                    }
                });
                if(updated.count == 0) throw new BadRequestException("Buy now price already met");
                await tx.bid.create({
                    data:{
                        UserID: userId,
                        auctionId,
                        Amount: dto.amount,
                        Rating: user.SRating
                    }
                });
                return { message: "Auction ended, bought with Buy Now", price: auction.Buy_Price }
            }
            const updated = await tx.auction.updateMany({
                where: {
                    ItemID: auctionId,
                    OR: [
                    { Currently: { lt: dto.amount } },  // regular bids
                    { Currently: null, First_Bid: { lte: dto.amount } } // no bids yet
                    ],
                },
                data: {
                    Currently: dto.amount,
                    Number_of_Bids: { increment: 1 },
                },
            });
            if(updated.count == 0){
                throw new BadRequestException("Bid was too low, price is: " + (auction.Currently !== null && auction.Currently !== undefined ? auction.Currently : auction.First_Bid))
            }
            await tx.bid.create({
                data:{
                    UserID: userId,
                    auctionId,
                    Amount: dto.amount,
                    Rating: user.SRating
                }
            });
            return { message: "Bid placed successfully", price: dto.amount };
        });
    }

    async getLatestBid(auctionId: string){
        // Get the biggest bid, which is the latest bid also
        return await this.prisma.bid.findFirst({
            where: { auctionId: auctionId },
            orderBy: { Amount: 'desc' }, 
        });
    }
    async getLastNBids(auctionId: string, n: string){
        if(n == 'all'){
            return await this.prisma.bid.findFirst({
                where: { auctionId: auctionId },
                orderBy: { Amount: 'desc' }, 
            });
        }
        const number = Number(n);
        if (isNaN(number) || number <= 0) {
            throw new BadRequestException("Query should either be 'all' or a positive number");
        }
        return await this.prisma.bid.findFirst({
            where: { auctionId: auctionId },
            orderBy: { Amount: 'desc' },
            take: number 
        });
    }
}
