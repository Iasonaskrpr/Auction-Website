import { Type } from "class-transformer";
import { IsNotEmpty,  IsString, Max, Min } from "class-validator";

export class ratingDTO {
    @IsNotEmpty()
    @IsString()
    desc : string

    @IsNotEmpty()
    @IsString()
    rateeId : string

    @Type(() => Number) 
    @Min(1)
    @Max(5)
    score: number
    
}