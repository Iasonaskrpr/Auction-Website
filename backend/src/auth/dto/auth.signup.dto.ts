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
    firstName: string

    @IsAlpha('en-US')
    @IsNotEmpty()
    lastName: string

    @IsAlpha('en-US')
    @IsOptional()
    middleName: string
    
    @IsCountry()
    @IsNotEmpty()
    country: string
    
    @IsNotEmpty()
    @IsPhoneForCountry()
    phone: string
    
    @IsNotEmpty()
    @IsString()
    afm: string

    @IsNotEmpty()
    @IsString()
    address: string

    @IsString()
    @IsValidPostCode()
    postcode: string
    
}