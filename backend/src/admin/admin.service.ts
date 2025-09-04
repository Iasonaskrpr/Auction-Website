import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { deleteUserDto } from './dto';
import { editUserDto } from './dto';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) {}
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
                createdAt: true,
                updateAt: true,
                SRating: true,
                SNumberOfRatings: true,
                BRating: true,
                BNumberOfRatings: true,
            },
        });
    }
    async deleteUsers(dto: deleteUserDto){
        const result = await this.prisma.user.deleteMany({
            where:{
                username:{in: dto.users},
                role:"USER"
            }
        });
        return {
            deletedCount: result.count,
        }
    }
    async makeUserAdmin(dto: editUserDto){
        const user = await this.prisma.user.findUnique({ where: { username: dto.user } });
        if(!user) throw new NotFoundException('User not found');

        if(user.role && user.role == "ADMIN") throw new BadRequestException(`User is already ADMIN`);
        await this.prisma.user.update({
            where: { username:dto.user },
            data: {role:"ADMIN"},
            });
        return {message: `Sucessfully made ${dto.user} an ADMIN`}
    }
    async approveUsers(dto: deleteUserDto){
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
}
