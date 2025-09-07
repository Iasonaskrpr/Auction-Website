import { Type } from "class-transformer";
import { IsDate, IsLatitude, IsLongitude, IsNotEmpty, IsOptional, IsString, Min, Validate, ValidateIf } from "class-validator";
import { IsLessThan } from "../decorators";

export class editAuctionDto {
    @IsNotEmpty()
    @Type(() => Number) 
    @Min(0, { message: 'Id can\'t be negative' })
    itemId: number;

    @IsOptional()
    @IsString()
    Name?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    endsAt?: Date;

    @IsOptional()
    @Type(() => Number) 
    @Min(0)
    Buy_Price?: number;

    @IsOptional()
    @Type(() => Number) 
    @Min(0)
    @IsLessThan('Buy_Price', { message: 'First_Bid must be less than Buy_Price' })
    First_Bid?: number;

    @IsOptional()
    @Type(() => Number) 
    @IsLatitude({ message: 'Latitude must be a number between -90 and 90' })
    lat?: number;
    
    @IsOptional()
    @ValidateIf(o => o.lat !== undefined)
    @Type(() => Number) 
    @IsLongitude({ message: 'Longitude must be a number between -180 and 180' })
    lon?: number;
    
    @IsOptional()
    @IsString()
    Description?: string;
}