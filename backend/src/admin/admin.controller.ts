import { Body, Controller, Delete, Get, Patch, UseGuards } from '@nestjs/common';
import { RolesGuard } from 'src/common/guards';
import { roles, Roles } from 'src/common/roles';
import { AdminService } from './admin.service';
import { deleteUserDto, editUserDto } from './dto';


@Controller('admin')
@UseGuards(RolesGuard)
export class AdminController {
    constructor(private adminService: AdminService){}
    @Get("users")
    @roles(Roles.ADMIN)  
    async getUsers(){
        return await this.adminService.getUsers();
    }
    @Delete("delete")
    @roles(Roles.ADMIN)
    async deleteUser(@Body() dto: deleteUserDto){
        const count = await this.adminService.deleteUsers(dto);
        if(count.deletedCount == 0){
            return count; //Will have error message inside if it fails
        }
        else if(count.deletedCount == 1){
            return {
                message: "Approved user"
            }
        }
        return {
            message: "Approved " + count.deletedCount + " users"
        }
    }
    @Patch("makeAdmin")
    @roles(Roles.ADMIN)
    async makeAdmin(@Body() dto: editUserDto){
        return this.adminService.makeUserAdmin(dto);
    }
    @Patch("approveUser")
    @roles(Roles.ADMIN)
    async approveUsers(@Body() dto:deleteUserDto){
        const count = await this.adminService.approveUsers(dto);
        if(count.updated == 0){
            return count; //Will have error message inside if it fails
        }
        else if(count.updated == 1){
            return {
                message: "Approved user"
            }
        }
        return {
            message: "Approved " + count.updated + " users"
        }
    }
    //TODO: GET ALL UNVERIFIED USERS AND EDIT USER ATTRIBUTES

}
