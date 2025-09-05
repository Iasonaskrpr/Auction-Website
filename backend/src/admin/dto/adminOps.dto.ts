import { IsNotEmpty } from "class-validator";
import { IsUsername } from "src/auth/decorators";

export class AdminOpsDto{
    @IsNotEmpty()
    @IsUsername()
    user: string;
}