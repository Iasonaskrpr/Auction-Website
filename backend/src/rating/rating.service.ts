import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { ratingDTO } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RatingService {
    constructor(private prisma: PrismaService) {}

    async GiveBuyerRating(dto: ratingDTO, userId: string) {
        // seller (userId) rates a buyer (dto.rateeId)
        if (userId === dto.rateeId) {
            throw new BadRequestException("You can't rate yourself");
        }

        // Check if a rating already exists
        const existing = await this.prisma.buyerRating.findFirst({
            where: {
                raterId: userId,
                rateeId: dto.rateeId,
            },
        });

        if (existing) {
            throw new BadRequestException('You have already rated this buyer');
        }

        try {
            await this.prisma.buyerRating.create({
                data: {
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                },
            });

            const buyer = await this.prisma.user.findUnique({
                where: { username: dto.rateeId },
                select: { ratingAsBuyer: true, numOfRatingsAsBuyer: true },
            });

            if (!buyer) {
                throw new NotFoundException('Buyer not found');
            }

            const newRating =
                (buyer.ratingAsBuyer * buyer.numOfRatingsAsBuyer + dto.score) /
                (buyer.numOfRatingsAsBuyer + 1);

            await this.prisma.user.update({
                where: { username: dto.rateeId },
                data: {
                    numOfRatingsAsBuyer: buyer.numOfRatingsAsBuyer + 1,
                    ratingAsBuyer: newRating,
                },
            });
        } catch (error) {
            throw new InternalServerErrorException(
                'Something unexpected happened',
            );
        }

        return { message: `Submitted buyer rating for ${dto.rateeId}` };
    }

    async GiveSellerRating(dto: ratingDTO, userId: string) {
        // buyer (userId) rates a seller (dto.rateeId)
        if (userId === dto.rateeId) {
            throw new BadRequestException("You can't rate yourself");
        }

        // Check if a rating already exists
        const existing = await this.prisma.sellerRating.findFirst({
            where: {
                raterId: userId,
                rateeId: dto.rateeId,
            },
        });

        if (existing) {
            throw new BadRequestException('You have already rated this seller');
        }

        try {
            await this.prisma.sellerRating.create({
                data: {
                    desc: dto.desc,
                    raterId: userId,
                    rateeId: dto.rateeId,
                    score: dto.score,
                },
            });

            const seller = await this.prisma.user.findUnique({
                where: { username: dto.rateeId },
                select: { ratingAsSeller: true, numOfRatingsAsSeller: true },
            });

            if (!seller) {
                throw new NotFoundException('Seller not found');
            }

            const newRating =
                (seller.ratingAsSeller * seller.numOfRatingsAsSeller +
                    dto.score) /
                (seller.numOfRatingsAsSeller + 1);

            await this.prisma.user.update({
                where: { username: dto.rateeId },
                data: {
                    numOfRatingsAsSeller: seller.numOfRatingsAsSeller + 1,
                    ratingAsSeller: newRating,
                },
            });
        } catch (error) {
            throw new InternalServerErrorException(
                'Something unexpected happened',
            );
        }

        return { message: `Submitted seller rating for ${dto.rateeId}` };
    }
}
