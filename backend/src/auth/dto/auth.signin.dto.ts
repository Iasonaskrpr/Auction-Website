import { IsNotEmpty, IsString} from "class-validator";
import { IsPassword, IsUsernameOrEmail } from "../decorators";

/* Sign-in data transfer object */
export class SignInDto{
    @IsString()
    @IsNotEmpty()
    @IsUsernameOrEmail()
    identifier: string;

    @IsNotEmpty()
    @IsPassword()
    password: string
}