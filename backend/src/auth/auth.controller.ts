import { Body, Controller, HttpCode, HttpStatus, Patch, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { SignInDto,SignUpDto } from "./dto";
import { Tokens } from "./types";
import { AuthGuard } from "@nestjs/passport";
import { AtGuard } from "src/common/guards/at.guard";
import { RtGuard } from "src/common/guards/rt.guard";
import { GetCurrentUser, Public } from "src/common/decorators";


@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}
    @Public()
    @Post('local/signin')
    @HttpCode(HttpStatus.OK)
    async signin(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response){
        const tokens = await this.authService.signin(dto);
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,     
            secure: true,          
            sameSite: 'strict',   
            maxAge: 7 * 24 * 60 * 60 * 1000 , // 7 days
        });

    return { access_token: tokens.access_token };
    }
    @Public()
    @Post('local/signup')
    @HttpCode(HttpStatus.CREATED)
    async signup(@Body() dto: SignUpDto, @Res({ passthrough: true }) res: Response){
        const tokens = await this.authService.signup(dto);
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,     
            secure: true,          
            sameSite: 'strict',   
            maxAge: 7 * 24 * 60 * 60 * 1000 , // 7 days
        });
        return { access_token: tokens.access_token };
    }
    @Public()
    @Patch('local/forgot')
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body() dto : SignInDto){
        /* A password change will have to be approved by an admin to make sure the password change was not done malisciously,
           ideally we would want to send an email to confirm the identity of the user which is standard in most websites 
           and not have to wait for an admin to see it,
           but in this project we don't have the ability to send emails to users, so this approach will have to do.  */
        return await this.authService.forgotPassword(dto);
    }
    @Post('logout')
    @HttpCode(HttpStatus.OK)
    async logout(@GetCurrentUser('sub') user: string, @Res({ passthrough: true }) res: Response){
        if (!user) {
            throw new UnauthorizedException("User is not authenticated");
        }
        res.clearCookie('refresh_token');
        await this.authService.logout(user);
        return {message:"Logged out succesfully"}
    }
    @Public()
    @UseGuards(RtGuard)
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        const refreshToken = req.cookies['refresh_token'];
        const user = req.user;
        if(!user) throw new UnauthorizedException("User is not authenticated");
        const tokens = await this.authService.refresh(user['sub'],refreshToken);

        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return { access_token: tokens.access_token };
    }
}
