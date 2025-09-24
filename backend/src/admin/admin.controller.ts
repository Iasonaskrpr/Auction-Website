import {
    Body,
    Controller,
    Delete,
    Get,
    Patch,
    Query,
    UseGuards,
} from '@nestjs/common';
import { Param } from '@nestjs/common/decorators';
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

    /* Edit user details */
    @Patch('editUser')
    @roles(Roles.ADMIN)
    async editUser(@Body() dto: editUserDto) {
        return await this.adminService.editUser(dto);
    }

    /* Download auction data with valid auction ID*/
    @Get('downloadAuctions')
    @roles(Roles.ADMIN)
    async downloadAuctions() {
        return await this.adminService.downloadAuctions();
    }

    
    /* Get all of the information of a user */
    @Get('users/:username')
    @roles(Roles.ADMIN)
    async getUserInfo(@Param('username') username: string) {
        return await this.adminService.getUserInfo(username);
    }
}
