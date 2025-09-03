import { ForbiddenException, Injectable } from '@nestjs/common';
import { SignInDto, SignUpDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import * as argon from "argon2";
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { Tokens } from './types';
import { JwtService } from '@nestjs/jwt';
import { match } from 'assert';


@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private config: ConfigService,private jwtService: JwtService) {}

    async signToken(username: string,email: string,isVerified: boolean,role: string){
        const [at,rt] = await Promise.all([
            this.jwtService.signAsync({
            sub: username,
            email,
            isVerified,
            role
            },{
                secret: this.config.get<string>('JWT_AT_SECRET'),
                expiresIn: 60 *15,
            }
            ),
            this.jwtService.signAsync({
                sub: username,
                email,
                isVerified,
                role
                },{
                    secret: this.config.get<string>('JWT_RT_SECRET'),
                    expiresIn: 60 * 60 * 24 * 7,
                }
            )
        ]);
        return {
            access_token: at,
            refresh_token: rt
        }
    }

    async signin(dto: SignInDto): Promise<Tokens> {
        let user = await this.prisma.user.findUnique({
            where: { username: dto.identifier },
            include: { info: true },
        });

        if (!user) {
            user = await this.prisma.user.findUnique({
                where: { email: dto.identifier },
                include: { info: true },
            });
        }

        if (!user || !user.hash) {
            throw new ForbiddenException('Invalid credentials');
        }

        const pwMatches = await argon.verify(user.hash, dto.password);
        if (!pwMatches) {
            throw new ForbiddenException('Invalid credentials');
        }
        const tokens = await this.signToken(user.username,user.email,user.isVerified,user.role);
        await this.updateRt(user.username,tokens.refresh_token);
        return tokens;
        
    }


    async signup(dto: SignUpDto): Promise<Tokens> {
        try{
           
            const hash = await argon.hash(dto.password);
            const user = await this.prisma.user.create({
                data:{
                    username: dto.username,
                    email: dto.email,
                    hash,
                    info:{
                        create:{
                            FirstName: dto.FirstName,
                            LastName: dto.LastName,
                            Phone: dto.phone,
                            Address: dto.Address,
                            AFM: dto.AFM,
                            Country: dto.Country,
                            Postcode: dto.PostCode,
                            MiddleName: dto.MiddleName || null,
                        },
                    },
                },
                
            });
            const tokens = await this.signToken(user.username,user.email,user.isVerified,user.role);
            await this.updateRt(user.username,tokens.refresh_token);
            return tokens;
        }
       catch (error) {
        // Known Prisma unique constraint violation
        if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
            throw new ForbiddenException(`A user with that email or username already exists`);
        }
        // For any other error
        throw new ForbiddenException('Something went wrong');
    }
    }
    async updateRt(username: string,rt: string){
        const rtHash = await argon.hash(rt);
            await this.prisma.user.update({
                where:{
                    username: username,
                },
                data:{
                    hashedRt:rtHash
                }
            });
    }
    async logout(username: string){
        await this.prisma.user.updateMany({
            where:{
                username: username,
                hashedRt:{
                    not:null
                }
            },
            data:{
                hashedRt:null
            }
        },)
    }
    async refresh(username: string, rt: string){
        const user = await this.prisma.user.findUnique({
            where:{
                username:username
            }
        })
        if(!user || !user.hashedRt) throw new ForbiddenException("Access Denied")
        const matches = await argon.verify(user.hashedRt, rt);
        if(!matches) throw new ForbiddenException("Access Denied")

        const tokens = await this.signToken(user.username,user.email,user.isVerified,user.role);
        await this.updateRt(user.username,tokens.refresh_token);
        return tokens;
    }
}
