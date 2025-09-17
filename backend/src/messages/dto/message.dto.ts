import { IsNotEmpty, IsString } from "class-validator";
import { IsUsername } from "src/auth/decorators";

export class MessageDTO{
    @IsNotEmpty()
    @IsString()
    title: string

    @IsNotEmpty()
    @IsString()
    body: string

    @IsUsername()
    @IsNotEmpty()
    receiverId: string

    @IsNotEmpty()
    auctionId: string
}