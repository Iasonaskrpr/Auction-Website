import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export class startAuctionDto{
    @IsNotEmpty()
    @IsString()
    itemId: string;

    @IsDate()
    @Type(() => Date)   
    startTime: Date = new Date();  // If user does not enter a specific date for the auction to start, it will start now

    @IsNotEmpty()
    @IsDate()
    @Type(() => Date)
    endTime: Date;

}