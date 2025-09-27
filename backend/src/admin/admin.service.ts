import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { multipleAdminOpsDto, AdminOpsDto } from './dto';
import { editUserDto } from './dto/editUser.dto';
import { Builder } from 'xml2js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/binary';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) {}

    /* Formats strings representing money to 2 decimal places with the dollar sign */
    formatMoney(amount: string | number) {
        return `$${Number(amount).toFixed(2)}`;
    }

    /* Converts auction details from JSON to XML */
    jsonToXml(auctions: any[]): string {
    const xmlObj = {
        Auctions: {
            Item: auctions.map((auction) => ({
                $: { ItemID: auction.itemID },
                Name: auction.name,
                Category: [auction.category],
                Currently: this.formatMoney(auction.currently),
                First_Bid: this.formatMoney(auction.firstBid),
                Number_of_Bids: auction.numberOfBids ?? 0,
                Bids: {
                    Bid: (auction.bids || []).map((b: any) => ({
                        Bidder: {
                            $: {
                                Rating: b.rating ?? 0,
                                UserID: b.userID ?? ''
                            },
                            Location: b.bidder?.info?.address ?? '',
                            Country: b.bidder?.info?.country ?? ''
                        },
                        Time: b.time ? new Date(b.time).toLocaleString() : '',
                        Amount: this.formatMoney(b.amount)
                    }))
                },
                Location: {
                    _: '',
                    $: {
                        Latitude: auction.lat ?? '',
                        Longitude: auction.lon ?? ''
                    }
                },
                Started: auction.startedAt ? new Date(auction.startedAt).toLocaleString() : '',
                Ends: auction.endsAt ? new Date(auction.endsAt).toLocaleString() : '',
                Seller: {
                    $: {
                        Rating: auction.auctioner?.ratingAsSeller ?? 0,
                        UserID: auction.auctionerId ?? ''
                    },
                },
                Description: auction.description ?? ''
            }))
        }
    };

    const builder = new Builder({ headless: true, renderOpts: { pretty: true } });
    return builder.buildObject(xmlObj);
}

    /* Retrieves all users with the role USER from the database*/
    async getUsers() {
        return await this.prisma.user.findMany({
            where: {
                role: 'USER',
            },
            select: {
                username: true,
                email: true,
                role: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
                ratingAsSeller: true,
                numOfRatingsAsSeller: true,
                ratingAsBuyer: true,
                numOfRatingsAsBuyer: true,
                info: true,
            },
            orderBy: {
                username: 'asc',
            },
        });
    }

    /* Deletes multiple users from the database, given their usernames */
    async deleteUsers(dto: multipleAdminOpsDto) {
        const result = await this.prisma.user.deleteMany({
            where: {
                username: { in: dto.users },
                role: 'USER',
            },
        });
        if (result.count == 0) {
            throw new NotFoundException('No users were able to be deleted');
        }
        return result;
    }

    /* Approves multiple users that are not yet verified*/
    async approveUsers(dto: multipleAdminOpsDto) {
        const result = await this.prisma.user.updateMany({
            where: {
                username: { in: dto.users },
                isVerified: false,
            },
            data: {
                isVerified: true,
            },
        });
        if (result.count === 0) {
            throw new NotFoundException(
                'No users found or all users were already verified',
            );
        }
        return { updated: result.count };
    }

    /* Approves all users that are not yet verified*/
    async approveAllUsers() {
        const result = await this.prisma.user.updateMany({
            where: {
                isVerified: false,
            },
            data: {
                isVerified: true,
            },
        });
        if (result.count == 0) {
            throw new BadRequestException(`No users were able to be verified`);
        }
        return null;
    }

    /* Retrieves all users that are not yet verified */
    async getUnverifiedUsers() {
        return await this.prisma.user.findMany({
            where: {
                isVerified: false,
            },
            select: {
                username: true,
                email: true,
                role: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
                ratingAsSeller: true,
                numOfRatingsAsSeller: true,
                ratingAsBuyer: true,
                numOfRatingsAsBuyer: true,
                info: true,
            },
        });
    }

    /* Edits user details */
    async editUser(dto: editUserDto) {
        try {
            await this.prisma.user.update({
                where: { username: dto.username },
                data: {
                    email: dto.email,
                    info:
                        dto.firstName ||
                        dto.lastName ||
                        dto.middleName ||
                        dto.phone ||
                        dto.address ||
                        dto.afm ||
                        dto.country ||
                        dto.postcode
                            ? {
                                  update: {
                                      firstName: dto.firstName,
                                      lastName: dto.lastName,
                                      middleName: dto.middleName,
                                      phone: dto.phone,
                                      address: dto.address,
                                      afm: dto.afm,
                                      country: dto.country,
                                      postcode: dto.postcode,
                                  },
                              }
                            : undefined,
                },
                include: { info: true },
            });

            return { message: 'Updated user successfully' };
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('Email already exists');
            }
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new NotFoundException(
                    `User with username ${dto.username} not found`,
                );
            }

            throw error;
        }
    }

    /* Downloads auction details in XML format, given the auction ID */
    async downloadAuctions() {
        const auctions = await this.prisma.auction.findMany({
            select: {
                itemID: true,
                name: true,
                category: true,
                currently: true,
                firstBid: true,
                numberOfBids: true,
                lat: true,
                lon: true,
                startedAt: true,
                endsAt: true,
                description: true,
                auctioner: {
                    select: {
                        ratingAsSeller: true,
                        username: true,
                    },
                },
                bids: {
                    select: {
                        rating: true,
                        userID: true,
                        time: true,
                        amount: true,
                        bidder: {
                            select: {
                                info: {
                                    select: {
                                        address: true,
                                        country: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        console.log(auctions);

        return this.jsonToXml(auctions);
    }

    /* Get all of the information of a user */
    async getUserInfo(username: string) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            include: { info: true },
        });
        if (!user) {
            throw new NotFoundException(
                `User with username ${username} not found`,
            );
        }
        return user;
    }
}
