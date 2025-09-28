import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MeService {
    constructor(private prisma: PrismaService) {}
    async getMyAuctions(userId: string) {
        return await this.prisma.auction.findMany({
            where: {
                auctionerId: userId,
            },
        });
    }
    async getMyInfo(userId: string) {
        return await this.prisma.user.findUnique({
            where: {
                username: userId,
            },
            select: {
                info: true,
                email: true,
                isVerified: true,
                ratingAsSeller: true,
                ratingAsBuyer: true,
                canMessageBuyer: true,
                canMessageSeller: true,
            },
        });
    }

    async getRecommendations(userId: string) {
        const recommendations = await this.prisma.user.findUnique({
            where: {
                username: userId,
            },
            select: {
                topRecommendations: true,
            },
        });
        if (recommendations) {
            return this.prisma.auction.findMany({
                where: {
                    itemID: { in: recommendations.topRecommendations },
                },
            });
        }
    }
}
