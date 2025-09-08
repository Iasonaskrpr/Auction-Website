import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { multipleAdminOpsDto,AdminOpsDto } from './dto';
import { editUserDto } from './dto/editUser.dto';
import { Prisma } from '@prisma/client';
import { Builder } from 'xml2js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/binary';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) {}
    formatMoney(amount: string | number) {
        return `$${Number(amount).toFixed(2)}`;
    }

  jsonToXml(auction: any): string {
        const xmlObj: any = {
        Item: {
            $: { ItemID: auction.ItemID },
            Name: auction.Name ?? 'Unnamed Item',
            Category: Array.isArray(auction.Categories)
            ? auction.Categories
            : [auction.category],
            Currently: this.formatMoney(auction.Currently),
            First_Bid: this.formatMoney(auction.First_Bid),
            Number_of_Bids: auction.Number_of_Bids,
            Bids: {
            Bid: auction.Bids.map((b: any) => ({
                Bidder: {
                $: { Rating: b.Rating ?? 0, UserID: b.UserID },
                Location: b.Location ?? '',
                Country: b.Country ?? '',
                },
                Time: new Date(b.Time).toLocaleString(),
                Amount: this.formatMoney(b.Amount),
            })),
            },
            Location: auction.Location ?? '',
            Country: auction.Country ?? '',
            Started: new Date(auction.startedAt).toLocaleString(),
            Ends: new Date(auction.endsAt).toLocaleString(),
            Seller: {
            $: { Rating: auction.SellerRating ?? 0, UserID: auction.auctionerId ?? '' },
            },
            Description: auction.Description ?? '',
        },
        };

        const builder = new Builder({ headless: true, renderOpts: { pretty: true } });
        return builder.buildObject(xmlObj);
  }
    async getUsers(){
        return await this.prisma.user.findMany({
            where:{
                role: 'USER'
            },
            select: {
                username: true,
                email: true,
                role: true,
                isVerified: true,
                passwordChange: true,
                createdAt: true,
                updateAt: true,
                SRating: true,
                SNumberOfRatings: true,
                BRating: true,
                BNumberOfRatings: true,
                info: true
            },
        });
    }
    async deleteUsers(dto: multipleAdminOpsDto){
        const result = await this.prisma.user.deleteMany({
            where:{
                username:{in: dto.users},
                role:"USER"
            }
        });
        if(result.count == 0) { throw new NotFoundException('No users were able to be deleted',); }
        return result;
    }
    async makeUserAdmin(dto: AdminOpsDto){
        const user = await this.prisma.user.findUnique({ where: { username: dto.user } });
        if(!user) throw new NotFoundException('User not found');

        if(user.role && user.role == "ADMIN") throw new BadRequestException(`User is already ADMIN`);
        await this.prisma.user.update({
            where: { username:dto.user },
            data: {role:"ADMIN"},
            });
        return {message: `Sucessfully made ${dto.user} an ADMIN`}
    }
    async approveUsers(dto: multipleAdminOpsDto){
        const result = await this.prisma.user.updateMany({
            where: {
                username: { in: dto.users },
                isVerified: false
            },
            data:{
                isVerified:true
            }
        });
        if (result.count === 0) {
            throw new NotFoundException('No users found or all users were already verified',);
        }
        return { updated: result.count };
    }
    async approveAllUsers(){
        const result = await this.prisma.user.updateMany({
            where:{
                isVerified: false
            },
            data:{
                isVerified: true
            }
        })
        if (result.count == 0){
            throw new BadRequestException(`No users were able to be verified`);
        }
        return null;
    }
    async getUnverifiedUsers(){
        return await this.prisma.user.findMany({
            where:{
                isVerified: false
            },
            select: {
                username: true,
                email: true,
                role: true,
                isVerified: true,
                passwordChange: true,
                createdAt: true,
                updateAt: true,
                SRating: true,
                SNumberOfRatings: true,
                BRating: true,
                BNumberOfRatings: true,
                info: true
            },
        })
    }
    async confirmPwdChange(dto: AdminOpsDto){
        const new_pwd = await this.prisma.user.findUnique({
            where: {
                username:dto.user
            },
            select:{
                newPassword: true
            }
        })
        if(!new_pwd || !new_pwd.newPassword){
            throw new NotFoundException("User was not found or user does not have a new password request");
        }
        
        // Make sure to logout all users after changing password
        try {
            const updatedUser = await this.prisma.user.update({
                where: {
                username: dto.user, 
                },
                data: {
                passwordChange: false,
                hash: new_pwd.newPassword,
                newPassword: null,
                hashedRt: null,
                },
            });

            } 
            catch (error) {
                if( error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
                    throw new NotFoundException('No user found with this username or no pending password change',);
                }
                throw error;
            }
            return { message: "Password was changed successfully" };
    }
    async editUser( dto: editUserDto) {
        try {
            await this.prisma.user.update({
                where: { username: dto.username },
                data: {
                email: dto.email, 
                info: dto.FirstName || dto.LastName || dto.MiddleName || dto.phone || dto.Address || dto.AFM || dto.Country || dto.PostCode
                    ? {
                        update: {
                        FirstName: dto.FirstName,
                        LastName: dto.LastName,
                        MiddleName: dto.MiddleName,
                        Phone: dto.phone,
                        Address: dto.Address,
                        AFM: dto.AFM,
                        Country: dto.Country,
                        Postcode: dto.PostCode,
                        },
                    }
                    : undefined,
                },
                include: { info: true },
            });

            return {message: "Updated user successfully"};
        } 
        catch (error) {
            if ( error instanceof PrismaClientKnownRequestError && error.code === 'P2002' ) {
                
                throw new ConflictException('Email already exists');
            }
            if ( error instanceof PrismaClientKnownRequestError && error.code === 'P2025' ) {
                
                throw new NotFoundException(`User with username ${dto.username} not found`);
            }

            throw error;
        }
    }
    async downloadAuction( auctionId: string){
        const auction =  await this.prisma.auction.findUnique({
            where:{
                ItemID: auctionId
            },
            select:{
                ItemID: true,
                Name: true,
                category: true,
                Currently: true,
                First_Bid: true,
                Number_of_Bids: true,
                Bids: true,
                lat: true,
                lon: true,
                startedAt: true,
                endsAt: true,
                Description: true
            }
        });
        return this.jsonToXml(auction);
    }
}
