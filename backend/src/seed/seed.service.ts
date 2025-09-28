import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';
import * as fs from 'fs';
import { parseStringPromise } from 'xml2js';
import path from 'path';
import { faker } from '@faker-js/faker';
import { AuctionScheduler } from '../auction/scheduler';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
          private prisma: PrismaService,
          private scheduler: AuctionScheduler,
      ) {}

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
        const hashedPassword = await argon2.hash('AuctionWebsite123'); 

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
    let counter = 0
    for (const item of items) {
      const auctionerUsername = item.Seller[0].$.UserID;
      const auctionerRating = parseInt(item.Seller[0].$.Rating || '0');
      const hashedPassword = await argon2.hash('AuctionWebsite123'); 
      // Create Auctioner if not exists
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();

      await this.prisma.user.upsert({
        where: { username: auctionerUsername },
        update: {},
        create: {
          username: auctionerUsername,
          email: faker.internet.email(),
          hash: hashedPassword,
          ratingAsSeller: auctionerRating,
        },
      });
      await this.prisma.userInfo.upsert({
            where: { username: auctionerUsername },
            update: {},
            create: {
                firstName,
                lastName,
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
      let createdAt: Date;
      let startedAt: Date;
      let endsAt: Date;
      const now = new Date();
      if(counter <= 100){
        createdAt = new Date(now.getTime() - 10 * 60 * 60 * 1000);    // 10 hours ago
        startedAt = new Date(now.getTime());                         // now
        endsAt    = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000); // 10 days later
        this
      }
      else{
        createdAt =  new Date(item.Started[0]);
        startedAt =  new Date(item.Started[0]);
        endsAt =  new Date(item.Ends[0]);
      }
      const auction = await this.prisma.auction.create({ data: 
        {
            name: item.Name[0],
            createdAt,
            startedAt,
            endsAt,
            currently: parseFloat(item.Currently[0].replace('$', '')) || 0,
            firstBid: parseFloat(item.First_Bid[0].replace('$', '')) || 0,
            numberOfBids: parseInt(item.Number_of_Bids[0] || '0'),
            description: item.Description[0],
            auctionerId: auctionerUsername,
            buyPrice: parseFloat(item.First_Bid[0].replace('$', '')) + 10,
            lat: item.Location?.[0]?.$?.Latitude
            ? parseFloat(item.Location[0].$.Latitude)
            : 0,
            lon: item.Location?.[0]?.$?.Longitude
            ? parseFloat(item.Location[0].$.Longitude)
            : 0,
            category: 'OTHER',
        }
      });
      if(counter <= 100){
        this.scheduler.setEvent(auction.itemID,endsAt);
      }

      // Handle Bids
      if (item.Bids && item.Bids[0] && item.Bids[0].Bid) {
        for (const bid of item.Bids[0].Bid) {
          const bidderUsername = bid.Bidder[0].$.UserID;
          const firstName = faker.person.firstName()
          const lastName = faker.person.lastName()
          const hashedPassword = await argon2.hash('AuctionWebsite123'); 
          await this.prisma.user.upsert({
            where: { username: bidderUsername },
            update: {},
            create: {
              username: bidderUsername,
              email: faker.internet.email(),
              hash: hashedPassword,
            },
          });
          await this.prisma.userInfo.upsert({
            where: { username: bidderUsername },
            update: {},
            create: {
                firstName,
                lastName,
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
          let time: Date;
          if(counter <= 100){
            const now = new Date();
            time = new Date(now.getTime());
          }
          else{
            time = new Date(bid.Time[0])
          }
          await this.prisma.bid.create({
            data: {
              userID: bidderUsername,
              auctionId: auction.itemID,
              amount: parseFloat(bid.Amount[0].replace('$', '')),
              time,
              rating: 0,
              trackId: 0,
            },
          });
        }
      }
      counter+=1;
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
