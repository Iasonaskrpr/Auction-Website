import {
    Body,
    Controller,
    Delete,
    Get,
    Patch,
    Query,
    UseGuards,
} from '@nestjs/common';
import { RolesGuard } from 'src/common/guards';
import { roles, Roles } from 'src/common/roles';
import { AdminService } from './admin.service';
import { multipleAdminOpsDto, AdminOpsDto } from './dto';
import { editUserDto } from './dto/editUser.dto';

@Controller('admin')
@UseGuards(RolesGuard)
/* Admin routes, only for users with the ADMIN role */
export class AdminController {
    constructor(private adminService: AdminService) {}

    /* Retrieve users from database*/
    @Get('users')
    @roles(Roles.ADMIN)
    async getUsers() {
        return await this.adminService.getUsers();
    }

    /* Delete users from database*/
    @Delete('delete')
    @roles(Roles.ADMIN)
    async deleteUser(@Body() dto: multipleAdminOpsDto) {
        const response = await this.adminService.deleteUsers(dto);
        if (!response.count) return response;
        else if (response.count == 1) {
            return {
                message: 'Deleted user',
            };
        }
        return {
            message: 'Deleted ' + response.count + ' users',
        };
    }

    /* Make a user an admin */
    @Patch('makeAdmin')
    @roles(Roles.ADMIN)
    async makeAdmin(@Body() dto: AdminOpsDto) {
        return this.adminService.makeUserAdmin(dto);
    }

    /* Approve users */
    @Patch('approveUser')
    @roles(Roles.ADMIN)
    async approveUsers(@Body() dto: multipleAdminOpsDto) {
        const count = await this.adminService.approveUsers(dto);
        if (!count.updated) {
            return count;
        } else if (count.updated == 1) {
            return {
                message: 'Approved user',
            };
        }
        return {
            message: 'Approved ' + count.updated + ' users',
        };
    }

    /* Approve all unverified users */
    @Patch('approveAll')
    @roles(Roles.ADMIN)
    async approveAllUsers() {
        const result = await this.adminService.approveAllUsers();
        if (result) {
            return result;
        }
        return {
            message: 'All users have been approved',
        };
    }

    /* Get all unverified users */
    @Get('getUnverifiedUsers')
    @roles(Roles.ADMIN)
    async getUnverifiedUsers() {
        return await this.adminService.getUnverifiedUsers();
    }

    /* Confirm password change */
    @Patch('confirmPwdChange')
    @roles(Roles.ADMIN)
    async confirmPwdChange(@Body() dto: AdminOpsDto) {
        return await this.adminService.confirmPwdChange(dto);
    }

    /* Edit user details */
    @Patch('editUser')
    @roles(Roles.ADMIN)
    async editUser(@Body() dto: editUserDto) {
        return await this.adminService.editUser(dto);
    }

    /* Download auction data with valid auction ID*/
    @Get('downloadAuction')
    @roles(Roles.ADMIN)
    async downloadAuction(@Query('id') auctionId: string) {
        return await this.adminService.downloadAuction(auctionId);
    }
}
