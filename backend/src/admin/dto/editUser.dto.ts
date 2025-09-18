import { IsAlpha, IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator"
import { IsCountry, IsPhoneForCountry, IsUsername, IsValidPostCode } from "src/auth/decorators"

/* Admin Operation for editing a user, changing only the given fields */
export class editUserDto{
        @IsString()
        @IsNotEmpty()
        @IsUsername()
        username: string
        
        @IsOptional() /* Optional sinse it is just an edit */
        @IsEmail()
        email: string
        
        @IsAlpha('en-US')
        @IsOptional()
        firstName: string
    
        @IsAlpha('en-US')
        @IsOptional()
        lastName: string
    
        @IsAlpha('en-US')
        @IsOptional()
        middleName: string
        
        @IsCountry()
        @IsOptional()
        country: string
        
        /* Valid phone number edit */
        @IsOptional()
        @IsPhoneForCountry()
        phone: string
        
        @IsOptional()
        @IsString()
        afm: string
    
        @IsOptional()
        @IsString()
        address: string
    
        @IsString()
        @IsOptional()
        @IsValidPostCode()
        postcode: string
}