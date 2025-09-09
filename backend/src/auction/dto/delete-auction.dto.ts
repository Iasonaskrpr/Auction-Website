import { IsNotEmpty, IsString} from "class-validator";

/* Delete Auction DTO, only Item ID is required */
export class deleteAuctionDto{
    @IsNotEmpty()
    @IsString()
    itemId: string;
}