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
        FirstName: string
    
        @IsAlpha('en-US')
        @IsOptional()
        LastName: string
    
        @IsAlpha('en-US')
        @IsOptional()
        MiddleName: string
        
        @IsCountry()
        @IsOptional()
        Country: string
        
        /* Valid phone number edit */
        @IsOptional()
        @IsPhoneForCountry()
        phone: string
        
        @IsOptional()
        @IsString()
        AFM: string
    
        @IsOptional()
        @IsString()
        Address: string
    
        @IsString()
        @IsOptional()
        @IsValidPostCode()
        PostCode: string
}