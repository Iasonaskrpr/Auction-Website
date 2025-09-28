import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { SignInDto, SignUpDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import * as argon from 'argon2';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { Tokens } from './types';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService,
        private jwtService: JwtService,
    ) {}

    /* Create JWT tokens (access and refresh) */
    async signToken(
        username: string,
        email: string,
        isVerified: boolean,
        role: string,
    ) {
        const [at, rt] = await Promise.all([
            this.jwtService.signAsync(
                {
                    sub: username,
                    email,
                    isVerified,
                    role,
                },
                {
                    secret: this.config.get<string>('JWT_AT_SECRET'),
                    expiresIn: 60 * 15,
                },
            ),
            this.jwtService.signAsync(
                {
                    sub: username,
                    email,
                    isVerified,
                    role,
                },
                {
                    secret: this.config.get<string>('JWT_RT_SECRET'),
                    expiresIn: 60 * 60 * 24 * 7,
                },
            ),
        ]);
        return {
            access_token: at,
            refresh_token: rt,
        };
    }

    /* Sign in as user */
    async signin(dto: SignInDto): Promise<Tokens> {
        /* Find user by username */
        let user = await this.prisma.user.findUnique({
            where: { username: dto.identifier },
            include: { info: true },
        });

        /* If user with that username does not exist, try to find user by email */
        if (!user) {
            user = await this.prisma.user.findUnique({
                where: { email: dto.identifier },
                include: { info: true },
            });
        }

        if (!user || !user.hash) {
            throw new ForbiddenException('Invalid credentials');
        }

        /* Check if the password is valid */
        const pwMatches = await argon.verify(user.hash, dto.password);
        if (!pwMatches) {
            throw new ForbiddenException('Invalid credentials');
        }

        /* If password is valid, sign tokens */
        const tokens = await this.signToken(
            user.username,
            user.email,
            user.isVerified,
            user.role,
        );

        /* Update refresh token in database */
        await this.updateRt(user.username, tokens.refresh_token);
        return tokens;
    }

    /* Sign up as a new user */
    async signup(dto: SignUpDto): Promise<Tokens> {
        /* Create user */
        try {
            /* Passwords are hashed using argon2 */
            const hash = await argon.hash(dto.password);
            const user = await this.prisma.user.create({
                data: {
                    username: dto.username,
                    email: dto.email,
                    hash,
                    info: {
                        create: {
                            firstName: dto.firstName,
                            lastName: dto.lastName,
                            phone: dto.phone,
                            address: dto.address,
                            afm: dto.afm,
                            country: dto.country,
                            postcode: dto.postcode,
                            middleName: dto.middleName || null,
                        },
                    },
                },
            });
            /* Sign tokens */
            const tokens = await this.signToken(
                user.username,
                user.email,
                user.isVerified,
                user.role,
            );
            /* Update refresh token in database */
            await this.updateRt(user.username, tokens.refresh_token);
            return tokens;
        } catch (error) {
            /* Known Prisma unique constraint violation */
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ForbiddenException(
                    `A user with that email or username already exists`,
                );
            }
            /* For any other error */
            throw new ForbiddenException('Something went wrong');
        }
    }

    /* Update refresh token */
    async updateRt(username: string, rt: string) {
        const rtHash = await argon.hash(rt);
        await this.prisma.user.update({
            where: {
                username: username,
            },
            data: {
                hashedRefreshToken: rtHash,
            },
        });
    }

    /* Logout user */
    async logout(username: string) {
        await this.prisma.user.updateMany({
            where: {
                username: username,
                hashedRefreshToken: {
                    not: null,
                },
            },
            data: {
                hashedRefreshToken: null,
            },
        });
    }

    /* Refresh tokens */
    async refresh(username: string, rt: string) {
        /* Find user by username */
        const user = await this.prisma.user.findUnique({
            where: {
                username: username,
            },
        });
        if (!user || !user.hashedRefreshToken)
            throw new ForbiddenException('Access Denied');
        const matches = await argon.verify(user.hashedRefreshToken, rt);
        if (!matches) throw new ForbiddenException('Access Denied');
        /* If refresh token is valid, sign new tokens */
        const tokens = await this.signToken(
            user.username,
            user.email,
            user.isVerified,
            user.role,
        );
        await this.updateRt(user.username, tokens.refresh_token);
        return tokens;
    }

    /* Forgot password */
    async forgotPassword(dto: SignInDto) {
        /** Hash new password */
        const newPwHash = await argon.hash(dto.password);

        try {
            /** Try updating by username */
            await this.prisma.user.update({
                where: { username: dto.identifier },
                data: {
                    hash: newPwHash,
                    isVerified: false, // user must be re-approved
                },
            });

            return { message: 'Password updated. Awaiting admin re-approval.' };
        } catch (error) {
            if (
                error instanceof this.prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                try {
                    /** Try updating by email */
                    await this.prisma.user.update({
                        where: { email: dto.identifier },
                        data: {
                            hash: newPwHash,
                            isVerified: false, // user must be re-approved
                        },
                    });

                    return {
                        message:
                            'Password updated. Awaiting admin re-approval.',
                    };
                } catch (err) {
                    if (
                        err instanceof
                            this.prisma.PrismaClientKnownRequestError &&
                        err.code === 'P2025'
                    ) {
                        throw new NotFoundException(
                            `User with identifier ${dto.identifier} not found`,
                        );
                    }
                    throw err;
                }
            }
            throw error;
        }
    }

}