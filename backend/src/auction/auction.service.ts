import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
    ServiceUnavailableException,
} from '@nestjs/common';
import { createAuctionDto, startAuctionDto, submitBidDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Auction, Category } from '@prisma/client';
import { editAuctionDto } from './dto/edit-auction.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { AuctionScheduler } from './scheduler';

@Injectable()
export class AuctionService {
    constructor(
        private prisma: PrismaService,
        private scheduler: AuctionScheduler,
    ) {}

    /* Create a new auction for a given user */
    async createAuction(dto: createAuctionDto, userId: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                username: userId,
            },
        });
        if (!user) {
            throw new NotFoundException('User was not found');
        } else if (!user.isVerified) {
            throw new BadRequestException(
                'User is not verified, wait for admin approval',
            );
        }
        try {
            return await this.prisma.auction.create({
                data: {
                    name: dto.name,
                    lat: dto.lat,
                    lon: dto.lon,
                    description: dto.description,
                    firstBid: dto.firstBid,
                    auctionerId: userId,
                    buyPrice: dto.buyPrice,
                    category: dto.category,
                },
            });
        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2002') {
                    throw new BadRequestException(
                        'An auction with this name already exists for this user.',
                    );
                }
            }
            throw error;
        }
    }

    /* Start an auction */
    async startAuction(dto: startAuctionDto, userId: string) {
        const auction = await this.prisma.auction.findUnique({
            where: { itemID: dto.itemId },
            select: { auctionerId: true, startedAt: true, endsAt: true },
        });

        if (!auction) throw new NotFoundException('Auction was not found');
        if (auction.auctionerId !== userId)
            throw new BadRequestException('User does not own this auction');

        const now = new Date();
        const startTime = dto.startTime
            ? new Date(dto.startTime.replace(' ', 'T'))
            : new Date(Date.now() + 10 * 1000);

        const endTime = new Date(dto.endTime.replace(' ', 'T'));

        if (startTime.getTime() < now.getTime())
            throw new BadRequestException('Start time cannot be in the past');

        if (endTime.getTime() < startTime.getTime())
            throw new BadRequestException(
                'End time cannot be before start time',
            );

        if (endTime.getTime() - startTime.getTime() < 30 * 60 * 1000)
            throw new BadRequestException(
                'Auction must last at least 30 minutes',
            );

        const result = await this.prisma.auction.update({
            where: { itemID: dto.itemId },
            data: { startedAt: startTime, endsAt: endTime },
            select: { name: true, startedAt: true },
        });

        if (!result.name)
            throw new InternalServerErrorException(
                'Please insert a valid name',
            );

        if (result.startedAt && result.startedAt.getTime() > now.getTime()) {
            return {
                message: `Auction will start at ${result.startedAt.toLocaleString()}`,
            };
        }
        this.scheduler.setEvent(dto.itemId, endTime);
        return { message: 'Auction has started successfully' };
    }

    /* Edit an auction, if it has not started yet */
    async editAuction(dto: editAuctionDto, userId: string) {
        return await this.prisma.$transaction(async (tx) => {
            /* Raw SQL is used to lock the auction row for update */
            const [auction] = await tx.$queryRaw<Auction[]>`
            SELECT * FROM "Auction"
            WHERE "itemID" = ${dto.itemId}
            FOR UPDATE
            `;

            if (!auction) throw new BadRequestException('Auction not found');

            if (auction.auctionerId !== userId) {
                throw new BadRequestException(
                    'This user does not own this auction',
                );
            }

            if (auction.endsAt && auction.endsAt.getTime() < Date.now()) {
                throw new BadRequestException(
                    'Cannot edit auction after it has ended',
                );
            }

            if (auction.numberOfBids > 0) {
                throw new BadRequestException(
                    "Can't edit auction after first bid is made",
                );
            }

            if (!auction.startedAt && auction.endsAt) {
                throw new BadRequestException(
                    'Cannot set end time when auction has not started',
                );
            } else if (auction.endsAt && auction.startedAt) {
                const newDuration =
                    auction.endsAt.getTime() - auction.startedAt.getTime();
                if (
                    auction.endsAt.getTime() < auction.startedAt.getTime() ||
                    newDuration < 30 * 60 * 1000
                ) {
                    throw new BadRequestException(
                        'Auction must last at least 30 minutes',
                    );
                }
            }

            const { itemId, ...data } = dto;
            const edited = await tx.auction.update({
                where: { itemID: itemId },
                data: {
                    ...data,
                },
                select: {
                    name: true,
                },
            });
            if (!edited.name) {
                throw new InternalServerErrorException(
                    'Please insert a valid name',
                );
            }

            if (auction.endsAt) {
                this.scheduler.changeEvent(dto.itemId, auction.endsAt);
            }

            return { message: 'Edited auction ' + edited.name };
        });
    }

    /* Delete an auction, if it has not started yet */
    async deleteAuction(dto: editAuctionDto, userId: string) {
        return await this.prisma.$transaction(async (tx) => {
            /* Raw SQL is used to lock the auction row for update */
            const [auction] = await tx.$queryRaw<Auction[]>`
            SELECT * FROM "Auction"
            WHERE "itemID" = ${dto.itemId}
            FOR UPDATE
            `;

            if (!auction) throw new BadRequestException('Auction not found');

            if (auction.auctionerId !== userId) {
                throw new BadRequestException(
                    'This user does not own this auction',
                );
            }

            if (auction.numberOfBids > 0) {
                throw new BadRequestException(
                    "Can't edit auction after first bid is made",
                );
            }

            if (auction.endsAt && auction.endsAt.getTime() < Date.now()) {
                throw new BadRequestException(
                    'Cannot delete auction after it has ended',
                );
            }

            const deleted = await tx.auction.delete({
                where: { itemID: dto.itemId },
                select: {
                    name: true,
                },
            });
            if (!deleted.name) {
                throw new InternalServerErrorException(
                    'Could not delete auction',
                );
            }
            return { message: 'Deleted auction ' + deleted.name };
        });
    }

    /* Get an auction by ID */
    async getAuction(auctionId: string, trackedUser?: string) {
        const result = await this.prisma.auction.findUnique({
            where: {
                itemID: auctionId,
            },
        });
        if (!result) {
            throw new NotFoundException('Auction was not found');
        }
        if (trackedUser && result.auctionerId != trackedUser) {
            try {
                const user = await this.prisma.user.update({
                    where: {
                        username: trackedUser,
                    },
                    data: {
                        trackCounter: { increment: 1 },
                    },
                });
                if (user) {
                    await this.prisma.visit.create({
                        data: {
                            auctionId,
                            userId: trackedUser,
                            trackId: user.trackCounter,
                        },
                    });
                }
            } catch (error) {
                return result;
            }
        }
        return result;
    }

    /* Get all auctions by category */
    async getAuctionsByCategory(categoryName: string) {
        return await this.prisma.auction.findMany({
            where: {
                category: categoryName as Category,
            },
        });
    }

    /* Search for auctions */
    async searchForAuctions(
        filters: {
            q?: string;
            category?: string;
            lat?: number;
            lon?: number;
            radiusKm?: number;
            priceMin?: number;
            priceMax?: number;
        },
        trackedUser?: string,
    ) {
        const where: any = {};

        // Search by keyword
        if (filters.q) {
            where.OR = [
                { name: { contains: filters.q, mode: 'insensitive' } },
                { description: { contains: filters.q, mode: 'insensitive' } },
            ];
        }

        /* If the location is provided, set it to numbers from strings */
        if (filters.lat !== undefined) filters.lat = Number(filters.lat);
        if (filters.lon !== undefined) filters.lon = Number(filters.lon);

        // Category
        if (filters.category) {
            where.category = filters.category;
        }

        // Location within radius
        if (
            filters.lat !== undefined &&
            filters.lon !== undefined &&
            filters.radiusKm !== undefined
        ) {
            const R = filters.radiusKm;
            const latRange = R / 111;
            const lonRange =
                R / (111 * Math.cos((filters.lat * Math.PI) / 180));

            where.lat = {
                gte: filters.lat - latRange,
                lte: filters.lat + latRange,
            };
            where.lon = {
                gte: filters.lon - lonRange,
                lte: filters.lon + lonRange,
            };
        }

        // Price range
        if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
            where.AND = [
                ...(where.AND || []),
                {
                    OR: [
                        {
                            currently: {
                                gte: filters.priceMin ?? undefined,
                                lte: filters.priceMax ?? undefined,
                            },
                        },
                        {
                            currently: null,
                            firstBid: {
                                gte: filters.priceMin ?? undefined,
                                lte: filters.priceMax ?? undefined,
                            },
                        },
                    ],
                },
            ];
        }

        /* Only Include Auctions That have not ended yet */
        where.endsAt = {
            gt: new Date(), // only auctions that end in the future
        };

        where.startedAt = {
            lte: new Date(), // only auctions that have started
        };

        let result: any;
        try {
            result = await this.prisma.auction.findMany({ where });
        } catch (error) {
            throw new BadRequestException('Search query was incorrect');
        }

        // Save tracked searches (analytics)
        if (trackedUser) {
            const searchData: any = {
                userId: trackedUser,
            };

            if (filters.q !== undefined) searchData.searchQuery = filters.q;
            if (filters.category !== undefined)
                searchData.category = filters.category;
            if (filters.lat !== undefined) searchData.locationLat = filters.lat;
            if (filters.lon !== undefined) searchData.locationLon = filters.lon;
            if (filters.radiusKm !== undefined)
                searchData.radiusKm = filters.radiusKm;
            if (filters.priceMin !== undefined)
                searchData.minPrice = filters.priceMin;
            if (filters.priceMax !== undefined)
                searchData.maxPrice = filters.priceMax;

            await this.prisma.search.create({
                data: searchData,
            });
        }
        return result;
    }

    /* Submit a bid for an auction */
    async submitBid(auctionId: string, userId: string, dto: submitBidDto) {
        const user = await this.prisma.user.findUnique({
            where: { username: userId },
        });
        if (!user) throw new NotFoundException('User was not found');
        if (!user.isVerified)
            throw new BadRequestException("Unverified users can't submit bids");

        return await this.prisma.$transaction(async (tx) => {
            const auction = await tx.auction.findUnique({
                where: { itemID: auctionId },
            });
            if (!auction) throw new NotFoundException('Auction not found');
            if (user.username === auction.auctionerId)
                throw new BadRequestException(
                    'You cannot bid in your own auction',
                );

            const now = new Date();

            if (!auction.startedAt || now < auction.startedAt)
                throw new BadRequestException('Auction has not started yet');
            if (!auction.endsAt || now > auction.endsAt)
                throw new BadRequestException('Auction has already ended');

            // -------------------------------
            // Buy Now Logic
            // -------------------------------
            const buyPrice = Number(auction.buyPrice);
            //Error here
            if (dto.amount >= buyPrice) {
                const updated = await tx.auction.updateMany({
                    where: {
                        itemID: auctionId,
                        endsAt: { gt: now },
                        winnerId: null,
                        buyPrice:{lte: dto.amount}
                    },
                    data: {
                        numberOfBids: { increment: 1 },
                        currently: buyPrice,
                        highestBidder: userId,
                        endsAt: now,
                    },
                });
                if (updated.count === 0)
                    throw new BadRequestException('Buy now price already met');

                await tx.bid.create({
                    data: {
                        userID: userId,
                        auctionId,
                        amount: buyPrice,
                        rating: user.ratingAsSeller,
                        trackId: user.trackCounter,
                    },
                });

                this.scheduler.buyNowTriggered(auctionId);

                return {
                    message: 'Auction ended, bought with Buy Now',
                    price: buyPrice,
                };
            }

            // -------------------------------
            // Regular Bid Logic
            // -------------------------------
            const updated = await tx.auction.updateMany({
                where: {
                    itemID: auctionId,
                    endsAt: { gt: now },
                    OR: [
                        { currently: { lt: dto.amount } },
                        { currently: null, firstBid: { lte: dto.amount } },
                    ],
                },
                data: {
                    currently: dto.amount,
                    highestBidder: userId,
                    numberOfBids: { increment: 1 },
                },
            });

            if (updated.count === 0) {
                const currentPrice =
                    auction.currently !== null &&
                    auction.currently !== undefined
                        ? auction.currently
                        : auction.firstBid;
                throw new BadRequestException(
                    `Bid too low, current price is ${currentPrice}`,
                );
            }

            // Extend auction if less than 60s remaining
            if (auction.endsAt.getTime() - now.getTime() < 60 * 1000) {
                const newEndsAt = new Date(now.getTime() + 60 * 1000);
                await tx.auction.update({
                    where: { itemID: auctionId },
                    data: { endsAt: newEndsAt },
                });
                this.scheduler.changeEvent(auctionId);
            }

            await tx.bid.create({
                data: {
                    userID: userId,
                    auctionId,
                    amount: dto.amount,
                    rating: user.ratingAsSeller,
                    trackId: user.trackCounter,
                },
            });

            return { message: 'Bid placed successfully', price: dto.amount };
        });
    }

    /* Get the last N bids for an auction*/
    async getBids(auctionId: string) {
        return this.prisma.bid.findMany({
            where: { auctionId },
            orderBy: { time: 'desc' },
        });
    }

    /* Create bookmark and return it */
    async bookmarkAuction(auctionId: string, userId: string) {
        const user = await this.prisma.user.update({
            where: {
                username: userId,
            },

            data: {
                trackCounter: { increment: 1 },
            },
        });

        if (!user) {
            throw new NotFoundException('User was not found');
        }

        try {
            await this.prisma.bookmark.create({
                data: {
                    trackId: user.trackCounter,

                    userId,

                    auctionId,
                },
            });
        } catch (error) {
            throw new ServiceUnavailableException("Couldn't bookmark auction");
        }

        return { message: 'Bookmark save successfully' };
    }
    /* Remove bookmark and return message */
    async removeBookmark(auctionId: string, userId: string) {
        try {
            await this.prisma.bookmark.delete({
                where: {
                    userId_auctionId: {
                        userId,

                        auctionId,
                    },
                },
            });
        } catch (error) {
            throw new InternalServerErrorException(
                'Something unexpected happened',
            );
        }

        return { message: 'Bookmark removed sucessfully' };
    }

    /* Get all bookmarks for a user */
    async getBookmarks(userId: string) {
        return await this.prisma.bookmark.findMany({
            where: {
                userId,
            },

            include: {
                auction: true,
            },
        });
    }
}
