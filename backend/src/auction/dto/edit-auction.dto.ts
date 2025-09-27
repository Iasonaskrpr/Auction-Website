import { Type } from "class-transformer";
import { IsLatitude, IsLongitude, IsNotEmpty, IsOptional, IsString, Min, ValidateIf, IsEnum} from "class-validator";
import { IsLessThan } from "../decorators";
import { Category } from '@prisma/client';

/* Edit Auction DTO with appropriate parameters */
export class editAuctionDto {
    @IsNotEmpty()
    @IsString()
    itemId: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @Type(() => Number) 
    @Min(0)
    buyPrice?: number;

    @IsOptional()
    @Type(() => Number) 
    @Min(0)
    @IsLessThan('buyPrice', { message: 'firstBid must be less than buyPrice' })
    firstBid?: number;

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
    description?: string;

    @IsOptional()
    @IsEnum(Category)
    category?: Category;
}