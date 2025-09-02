import { IsNotEmpty, IsString} from "class-validator";
import { IsPassword, IsUsername } from "../decorators";

export class SignInDto{
    @IsString()
    @IsNotEmpty()
    @IsUsername()
    username: string;

    @IsNotEmpty()
    @IsPassword()
    password: string
}