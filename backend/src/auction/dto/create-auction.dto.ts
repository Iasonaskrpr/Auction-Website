import {  IsLatitude, IsLongitude, IsNotEmpty,  IsString, Min } from "class-validator";
import { IsLessThan } from "../decorators";

export class createAuctionDto {
    @IsNotEmpty()
    @IsString()
    name: string;
    
    @IsNotEmpty()
    @Min(0)
    @IsLessThan('Buy_Price', { message: 'First_Bid must be less than Buy_Price' })
    First_Bid: number;

    @IsNotEmpty()
    @Min(0)
    Buy_Price: number;
    
    @IsNotEmpty()
    @IsLatitude({ message: 'Latitude must be a number between -90 and 90' })
    lat: number;

    @IsNotEmpty()
    @IsLongitude({ message: 'Longitude must be a number between -180 and 180' })
    lon: number;

    @IsNotEmpty()
    @IsString()
    Description: string;
}