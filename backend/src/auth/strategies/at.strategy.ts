import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-jwt";
import { Request } from "express";

/* JWT payload type */
type JwtPayload = {
  sub: string;
  email: string;
  isVerified: boolean;
  role: string;
};

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private config: ConfigService) {
    super({
      jwtFromRequest: (req: Request) => req?.cookies?.access_token || null,
      secretOrKey: config.get<string>('JWT_AT_SECRET') || (() => { 
        throw new Error('JWT_AT_SECRET is not defined'); 
      })(),
      passReqToCallback: false, // we don't need req in validate
    });
  }

  /**
   * Called after the JWT is verified
   * Attaches payload to request.user
   */
  validate(payload: JwtPayload) {
    return payload; // Passport sets request.user automatically
  }
}
