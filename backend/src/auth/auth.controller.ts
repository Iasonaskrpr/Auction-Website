import { Body, Controller, HttpCode, HttpStatus, Patch, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { SignInDto, SignUpDto } from "./dto";
import { RtGuard } from "src/common/guards/rt.guard";
import { GetCurrentUser, Public } from "src/common/decorators";
import { VerifiedGuard } from "src/common/guards/verified.guard";


@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    /* Sign in user */
    @Public()
    @Post('local/signin')
    @HttpCode(HttpStatus.OK)
    async signin(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response){
        const tokens = await this.authService.signin(dto);

        /* Set refresh token cookie, to keep the user logged in for 7 days */
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,     
            secure: true,          
            sameSite: 'strict',   
            maxAge: 7 * 24 * 60 * 60 * 1000 , /* 7 days */
        });

        /* Set access token cookie, short-lived */
        res.cookie('access_token', tokens.access_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, /* 15 minutes */
        });

        return { access_token: tokens.access_token };
    }

    /* Sign up user */
    @Public()
    @Post('local/signup')
    @HttpCode(HttpStatus.CREATED)
    async signup(@Body() dto: SignUpDto, @Res({ passthrough: true }) res: Response){
        const tokens = await this.authService.signup(dto);

        /* Set refresh token cookie, to keep the user logged in for 7 days */
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, /* 7 days */
        });

        /* Set access token cookie, short-lived (e.g., 15 min) for middleware to detect login */
        res.cookie('access_token', tokens.access_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, /* 15 minutes */
        });

        return { access_token: tokens.access_token };
    }

    /* Forgot password */
    @Public()
    @Patch('local/forgot')
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body() dto : SignInDto){
        /* A password change will make the user unverified again, so the admin will have to approve it once the user resets their password */
        return await this.authService.forgotPassword(dto);
    }

    /* Logout user */
    @Post('logout')
    @HttpCode(HttpStatus.OK)
    async logout(@GetCurrentUser('sub') user: string, @Res({ passthrough: true }) res: Response){
        if (!user) {
            throw new UnauthorizedException("User is not authenticated");
        }

        /* Clear cookies */
        res.clearCookie('refresh_token');
        res.clearCookie('access_token');

        await this.authService.logout(user);
        return {message:"Logged out succesfully"}
    }
    @Public()
    @Post('removeCookies')
    removeCookies(@Res({ passthrough: true }) res: Response){
        res.clearCookie('refresh_token');
        res.clearCookie('access_token');
        return {message:"Cleared cookies"}
    }
    /* Refresh access token */
    @Public()
    @UseGuards(RtGuard)
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        /* Get refresh token from cookies */
        const refreshToken = req.cookies['refresh_token'];
        const user = req.user;
        if(!user) throw new UnauthorizedException("User is not authenticated");

        /* Verify refresh token */
        const tokens = await this.authService.refresh(user['sub'],refreshToken);

        /* Set new refresh token cookie, to keep the user logged in for 7 days */
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        /* Set new access token cookie, short-lived (15 min) for middleware to detect login */
        res.cookie('access_token', tokens.access_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, /* 15 minutes */
        });

        return { access_token: tokens.access_token };
    }
}
