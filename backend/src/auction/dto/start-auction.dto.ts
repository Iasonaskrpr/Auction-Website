import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsString} from "class-validator";
import { IsAfterDate } from "../decorators";

/* Start Auction DTO with appropriate parameters */
export class startAuctionDto{
    @IsNotEmpty()
    @IsString()
    itemId: string;

    @IsDate()
    @Type(() => Date)
    startTime: Date = new Date(Date.now() + 10 * 1000);  /* If user does not enter a specific date for the auction to start, it will start 10 seconds later */

    @IsNotEmpty()
    @IsDate()
    @Type(() => Date)
    @IsAfterDate('startTime', { message: 'The end of the auction must be after the start time' }) 
    endTime: Date;

}