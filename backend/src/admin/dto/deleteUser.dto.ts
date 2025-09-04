import { ArrayNotEmpty,  IsString } from "class-validator";
import { IsUsername } from "src/auth/decorators";

export class deleteUserDto{
    @ArrayNotEmpty()
    @IsUsername({each:true})
    users: string[];
}