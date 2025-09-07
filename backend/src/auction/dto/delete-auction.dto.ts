import { Type } from "class-transformer";
import { IsNotEmpty, Min } from "class-validator";

export class deleteAuctionDto{
    @IsNotEmpty()
    @Type(() => Number) 
    @Min(0, { message: 'Id can\'t be negative' })
    itemId: number;
}