import { Injectable, NestMiddleware, Query } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from "@nestjs/config";

/* Middleware for logging requests */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private config: ConfigService,
              private prisma: PrismaService){}

  /* Log incoming requests */
  async use(req: Request, res: Response, next: NextFunction) {
    /* Extract user ID from the token */
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];

    /* Verify the token and extract user ID */
    try {
      const payload = jwt.verify(token, this.config.get<string>('JWT_AT_SECRET') || (() => { throw new Error('JWT_SECRET is not defined'); })());
      req['trackingUser'] = payload.sub;
    } catch (err) {
      return next()
    }
    next();
  }
}