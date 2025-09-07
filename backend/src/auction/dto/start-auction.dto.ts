import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsOptional, Min } from "class-validator";

export class startAuctionDto{
    @IsNotEmpty()
    @Type(() => Number) 
    @Min(0, { message: 'Id can\'t be negative' })
    itemId: number;

    @IsDate()
    @Type(() => Date)   
    startTime: Date = new Date();  // If user does not enter a specific date for the auction to start, it will start now

    @IsNotEmpty()
    @IsDate()
    @Type(() => Date)
    endTime: Date;

}