import { Injectable, NestMiddleware, Query } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from "@nestjs/config";

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private config: ConfigService,
              private prisma: PrismaService){}
  async use(req: Request, res: Response, next: NextFunction) {
    const path = req.path.split('/')[3];
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];

    try {
      const payload = jwt.verify(token, this.config.get<string>('JWT_AT_SECRET') || (() => { throw new Error('JWT_SECRET is not defined'); })());
      req['trackingUser'] = payload.sub;
    } catch (err) {
      return next()
    }
    next();
  }
}