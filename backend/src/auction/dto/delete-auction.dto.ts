import { IsNotEmpty, IsString} from "class-validator";

export class deleteAuctionDto{
    @IsNotEmpty()
    @IsString()
    itemId: string;
}