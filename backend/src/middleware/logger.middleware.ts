import {
    Injectable,
    NestMiddleware,
    Query,
    UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

/* Middleware for logging requests */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
    constructor(
        private config: ConfigService,
        private prisma: PrismaService,
    ) {}

    /* Log incoming requests */
    async use(req: Request, res: Response, next: NextFunction) {
        /* Extract user ID from the token */
        const token = req.cookies['access_token'];
        if (!token) return next();

        console.log('Cookies received:', req.cookies);
        console.log('Access token:', req.cookies?.access_token);

        /* Verify the token and extract user ID */
        try {
            const payload = jwt.verify(
                token,
                this.config.get<string>('JWT_AT_SECRET') ||
                    (() => {
                        throw new Error('JWT_SECRET is not defined');
                    })(),
            );
            req['trackingUser'] = payload.sub;
        } catch (err) {
            return next();
        }
        next();
    }
}
