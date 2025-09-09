import { IsNotEmpty } from 'class-validator';
import { IsUsername } from 'src/auth/decorators';

/* Admin Operation for one user */
export class AdminOpsDto {
    @IsNotEmpty()
    @IsUsername()
    user: string;
}
