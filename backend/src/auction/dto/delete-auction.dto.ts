import { Type } from "class-transformer";
import { IsNotEmpty, IsString, Min } from "class-validator";

export class deleteAuctionDto{
    @IsNotEmpty()
    @IsString()
    itemId: string;
}