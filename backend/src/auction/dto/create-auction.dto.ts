import {  IsEnum, IsLatitude, IsLongitude, IsNotEmpty,  IsOptional,  IsString, Min } from "class-validator";
import { IsLessThan } from "../decorators";
import { Category } from '@prisma/client';
import { Type } from "class-transformer";

/* Create Auction DTO with appropriate parameters */
export class createAuctionDto {
    @IsNotEmpty()
    @IsString()
    name: string;
    
    @IsNotEmpty()
    @Type(() => Number) 
    @Min(0)
    buyPrice: number;

    @IsNotEmpty() 
    @Type(() => Number) 
    @Min(0)
    @IsLessThan('buyPrice', { message: 'firstBid must be less than buyPrice' })
    firstBid: number;

    @IsNotEmpty()
    @Type(() => Number) 
    @IsLatitude({ message: 'Latitude must be a number between -90 and 90' })
    lat: number;

    @IsNotEmpty()
    @Type(() => Number) 
    @IsLongitude({ message: 'Longitude must be a number between -180 and 180' })
    lon: number;

    @IsNotEmpty()
    @IsString()
    description: string;

    @IsOptional()
    @IsEnum(Category)
    category: Category;
}