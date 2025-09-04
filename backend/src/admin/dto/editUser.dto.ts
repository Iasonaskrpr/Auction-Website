import { IsNotEmpty } from "class-validator";
import { IsUsername } from "src/auth/decorators";

export class editUserDto{
    @IsNotEmpty()
    @IsUsername()
    user: string;
}