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
    Buy_Price: number;

    @IsNotEmpty() 
    @Type(() => Number) 
    @Min(0)
    @IsLessThan('Buy_Price', { message: 'First_Bid must be less than Buy_Price' })
    First_Bid: number;
    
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
    Description: string;

    @IsOptional()
    @IsEnum(Category)
    category: Category;
}