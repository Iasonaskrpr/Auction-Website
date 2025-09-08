import { Type } from "class-transformer";
import { IsNotEmpty, Min } from "class-validator";

export class submitBidDto{
    @IsNotEmpty()
    @Type(() => Number)
    @Min(0)
    amount: number
}
