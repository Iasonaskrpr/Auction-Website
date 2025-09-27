import {  IsNotEmpty, IsString, IsOptional} from "class-validator";

/* Start Auction DTO with appropriate parameters */
export class startAuctionDto {
  @IsNotEmpty()
  @IsString()
  itemId: string;

  @IsOptional()
  @IsString() // <-- changed from Date
  startTime?: string; // local time string

  @IsNotEmpty()
  @IsString() // <-- changed from Date
  endTime: string; // local time string
}