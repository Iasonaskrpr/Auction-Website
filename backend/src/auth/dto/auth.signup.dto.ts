import { IsNotEmpty, IsString,Matches,Length, IsEmail, IsOptional} from "class-validator";
import { IsCountry, IsPassword, IsUsername } from "../decorators";
import { IsPhoneForCountry } from "../decorators/is-phonenumber.decorator";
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

    @IsNotEmpty()
    first_name: string

    @IsNotEmpty()
    last_name: string

    @IsOptional()
    middle_name: string
    
    @IsCountry()
    @IsNotEmpty()
    Country: string
    
    @IsNotEmpty()
    @IsPhoneForCountry()
    phone: string
    
    


}