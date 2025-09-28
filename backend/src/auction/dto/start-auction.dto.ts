import {  IsNotEmpty, IsString, IsOptional} from "class-validator";

/* Start Auction DTO with appropriate parameters */
export class startAuctionDto {
  @IsNotEmpty()
  @IsString()
  itemId: string;

  @IsOptional()
  @IsString() 
  startTime?: string; // local time string

  @IsNotEmpty()
  @IsString() 
  endTime: string; // local time string
}