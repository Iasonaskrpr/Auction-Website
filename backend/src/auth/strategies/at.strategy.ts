import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import {ExtractJwt, Strategy} from 'passport-jwt';
import { PrismaService } from "src/prisma/prisma.service";

type JwtPayload = {
    sub: string,
    email: string,
    isActive: boolean,
    role: String
}

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy,'jwt'){
    constructor(config: ConfigService,
    private prisma: PrismaService){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: config.get<string>('JWT_AT_SECRET') || (() => { throw new Error('JWT_SECRET is not defined'); })(),
        });
    }
    validate(payload: any){
        return payload;
    }

}