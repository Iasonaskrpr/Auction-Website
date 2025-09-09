import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from 'passport-jwt';
import { PrismaService } from "src/prisma/prisma.service";
import { Request } from "express";
import { Injectable } from "@nestjs/common";

/* Refresh token strategy, extracts and validates refresh tokens */
@Injectable()
export class RtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor(config: ConfigService, private prisma: PrismaService) {
        super({
            jwtFromRequest: (req: Request) => req?.cookies?.refresh_token,
            secretOrKey: config.get<string>('JWT_RT_SECRET') || (() => { throw new Error('JWT_RT_SECRET is not defined'); })(),
            passReqToCallback: true,
        });
    }

    validate(req: Request, payload: any) {
        const rt = req.cookies['refresh_token'];
        return { ...payload, rt };
    }
}