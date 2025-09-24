import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class SeedService {
    private readonly logger = new Logger(SeedService.name);

    constructor(private prisma: PrismaService) {}

    /** Clears all data from the database */
    async clearDatabase() {
        this.logger.log('Clearing database...');

        /* Delete in order to respect foreign keys */
        await this.prisma.bid.deleteMany();
        await this.prisma.message.deleteMany();
        await this.prisma.visit.deleteMany();
        await this.prisma.search.deleteMany();
        await this.prisma.sellerRating.deleteMany();
        await this.prisma.buyerRating.deleteMany();
        await this.prisma.auction.deleteMany();
        await this.prisma.userInfo.deleteMany();
        await this.prisma.user.deleteMany();
        this.logger.log('Database cleared.');
    }

    /* Seed the database with initial data */
    async run() {
        this.logger.log('Starting user seed...');

        for (let i = 0; i < 10; i++) {
            const username = `User_${i}`;
            const email = `user${i}@gmail.com`;

            const existing = await this.prisma.user.findUnique({
                where: { username },
            });
            if (!existing) {
                const hashedPassword = await argon2.hash('111111'); /* FOR TEST ONLY!!! */

                /* Create the user */
                if (i === 0) {
                    await this.prisma.user.create({
                        data: {
                            username: (i == 0) ? 'admin' : username,
                            email,
                            hash: hashedPassword,
                            role: 'ADMIN',
                            isVerified: true,
                        },
                    });
                } else {
                    await this.prisma.user.create({
                        data: {
                            username,
                            email,
                            hash: hashedPassword,
                            role: 'USER',
                        },
                    });
                }

                /* Create the user info */
                await this.prisma.userInfo.create({
                    data: {
                        username: (i == 0) ? 'admin' : username,
                        firstName: 'User',
                        lastName: this.numberToWord(i),
                        middleName: 'Site',
                        phone: '+306969696969',
                        afm: '123456789',
                        address: '123 Main Street',
                        country: 'GR',
                        postcode: '11111',
                    },
                });

                this.logger.log(`Created ${username}`);
            } else {
                this.logger.log(`${username} already exists`);
            }
        }

        this.logger.log('Seeding finished. ✅');
    }

    private numberToWord(num: number) {
        const words = [
            'Zero',
            'One',
            'Two',
            'Three',
            'Four',
            'Five',
            'Six',
            'Seven',
            'Eight',
            'Nine',
            'Ten',
        ];
        return words[num];
    }
}
