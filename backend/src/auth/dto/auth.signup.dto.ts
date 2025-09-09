import { IsNotEmpty, IsString,Matches,Length, IsEmail, IsOptional, IsAlpha} from "class-validator";
import { IsCountry, IsPassword, IsUsername, IsValidPostCode } from "../decorators";
import { IsPhoneForCountry } from "../decorators/is-phonenumber.decorator";

/* Sign-up data transfer object */
export class SignUpDto{
    @IsString()
    @IsNotEmpty()
    @IsUsername()
    username: string;

    @IsNotEmpty()
    @IsPassword()
    password: string

    @IsNotEmpty()
    @IsEmail()
    email: string

    @IsAlpha('en-US')
    @IsNotEmpty()
    FirstName: string

    @IsAlpha('en-US')
    @IsNotEmpty()
    LastName: string

    @IsAlpha('en-US')
    @IsOptional()
    MiddleName: string
    
    @IsCountry()
    @IsNotEmpty()
    Country: string
    
    @IsNotEmpty()
    @IsPhoneForCountry()
    phone: string
    
    @IsNotEmpty()
    @IsString()
    AFM: string

    @IsNotEmpty()
    @IsString()
    Address: string

    @IsString()
    @IsValidPostCode()
    PostCode: string
    
}