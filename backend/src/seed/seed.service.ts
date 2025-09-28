import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';
import * as fs from 'fs';
import { parseStringPromise } from 'xml2js';
import path from 'path';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(private prisma: PrismaService) {}

  /** Clears all data from the database */
  async clearDatabase() {
    this.logger.log('Clearing database...');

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

  /** Seed the database with initial data */
  async run() {
    this.logger.log('Starting user seed...');

    // 1️⃣ Create test users
    for (let i = 0; i < 10; i++) {
      const username = i === 0 ? 'admin' : `User_${i}`;
      const email = i === 0 ? 'admin@gmail.com' : `user${i}@gmail.com`;

      const existing = await this.prisma.user.findUnique({
        where: { username },
      });

      if (!existing) {
        const hashedPassword = await argon2.hash('111111'); // FOR TEST ONLY!!!

        // Create User
        await this.prisma.user.create({
          data: {
            username,
            email,
            hash: hashedPassword,
            role: i === 0 ? 'ADMIN' : 'USER',
            isVerified: i === 0 ? true : false,
          },
        });

        // Create UserInfo
        await this.prisma.userInfo.create({
          data: {
            username,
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

    // 2️⃣ Import auctions from XML
    this.logger.log('Starting XML import...');
    const xmlPath = path.join(process.env.HOME || '', 'auction_website/backend/src/seed/items.xml');
    const xmlData = fs.readFileSync(xmlPath, 'utf-8');
    const result = await parseStringPromise(xmlData);
    const items = result.Items.Item;

    for (const item of items) {
      const auctionerUsername = item.Seller[0].$.UserID;
      const auctionerRating = parseInt(item.Seller[0].$.Rating || '0');

      // Create Auctioner if not exists
      await this.prisma.user.upsert({
        where: { username: auctionerUsername },
        update: {},
        create: {
          username: auctionerUsername,
          email: `${auctionerUsername}@placeholder.com`,
          hash: 'placeholderHash',
          ratingAsSeller: auctionerRating,
        },
      });
      await this.prisma.userInfo.upsert({
            where: { username: auctionerUsername },
            update: {},
            create: {
                firstName: 'User',
                lastName: 'temp',
                middleName: 'Site',
                phone: '+306969696969',
                afm: '123456789',
                address: '123 Main Street',
                country: 'GR',
                postcode: '11111',
                user: {
                    connect: {
                        username: auctionerUsername,
                    },
                },
            },
          })


      const auction = await this.prisma.auction.create({ data: 
        {

            name: item.Name[0],
            createdAt: new Date(item.Started[0]),
            updatedAt: new Date(item.Started[0]),
            startedAt: new Date(item.Started[0]),
            endsAt: new Date(item.Ends[0]),
            currently: parseFloat(item.Currently[0].replace('$', '')) || 0,
            firstBid: parseFloat(item.First_Bid[0].replace('$', '')) || 0,
            numberOfBids: parseInt(item.Number_of_Bids[0] || '0'),
            description: item.Description[0],
            auctionerId: auctionerUsername,
            buyPrice: 0,
            lat: item.Location?.[0]?.$?.Latitude
            ? parseFloat(item.Location[0].$.Latitude)
            : 0,
            lon: item.Location?.[0]?.$?.Longitude
            ? parseFloat(item.Location[0].$.Longitude)
            : 0,
            category: 'COLLECTIBLES',
        }
      });

      // Handle Bids
      if (item.Bids && item.Bids[0] && item.Bids[0].Bid) {
        for (const bid of item.Bids[0].Bid) {
          const bidderUsername = bid.Bidder[0].$.UserID;

          await this.prisma.user.upsert({
            where: { username: bidderUsername },
            update: {},
            create: {
              username: bidderUsername,
              email: `${bidderUsername}@placeholder.com`,
              hash: 'placeholderHash',
            },
          });
          await this.prisma.userInfo.upsert({
            where: { username: bidderUsername },
            update: {},
            create: {
                firstName: 'User',
                lastName: 'temp',
                middleName: 'Site',
                phone: '+306969696969',
                afm: '123456789',
                address: '123 Main Street',
                country: 'GR',
                postcode: '11111',
                user: {
                    connect: {
                        username: bidderUsername,
                    },
                },
            },
          })
          await this.prisma.bid.create({
            data: {
              userID: bidderUsername,
              auctionId: auction.itemID,
              amount: parseFloat(bid.Amount[0].replace('$', '')),
              time: new Date(bid.Time[0]),
              rating: 0,
              trackId: 0,
            },
          });
        }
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
