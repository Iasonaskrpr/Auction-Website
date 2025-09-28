import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}
    async getUserInfo(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                username: userId,
            },
            select: {
                info: {
                    select: {
                        username: true,
                        firstName: true,
                        lastName: true,
                        middleName: true,
                        country: true,
                    },
                },
                isVerified: true,
                ratingAsSeller: true,
                ratingAsBuyer: true,
            },
        });
        if (!user) {
            throw new NotFoundException('User does not exist');
        }
        return user;
    }
    //Maybe add bids as well???
    async getUserAuctions(userId: string) {
        const auctions = await this.prisma.auction.findMany({
            where: {
                auctionerId: userId,
            },
        });
        if (!auctions) {
            throw new NotFoundException('User was not found');
        }
        return auctions;
    }
    /** Return aggregated seller rating (singular) */
    async getSellerRating(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { username: userId },
            select: {
                ratingAsSeller: true,
                numOfRatingsAsSeller: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            average: user.ratingAsSeller,
            count: user.numOfRatingsAsSeller,
        };
    }

    /** Return aggregated buyer rating (singular) */
    async getBuyerRating(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { username: userId },
            select: {
                ratingAsBuyer: true,
                numOfRatingsAsBuyer: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            average: user.ratingAsBuyer,
            count: user.numOfRatingsAsBuyer,
        };
    }
}
