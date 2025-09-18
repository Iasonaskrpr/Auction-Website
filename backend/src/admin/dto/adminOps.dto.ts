import { IsNotEmpty } from 'class-validator';
import { IsUsername } from 'src/auth/decorators';

/* Admin Operation for one user */
export class AdminOpsDto {
    /* Check for a valid and non missing username */
    @IsNotEmpty()
    @IsUsername()
    user: string;
}
