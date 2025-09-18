import { ArrayNotEmpty } from 'class-validator';
import { IsUsername } from 'src/auth/decorators';

/* Admin Operation for multiple users */
export class multipleAdminOpsDto {
    /* Accept at least one valid user */
    @ArrayNotEmpty()
    @IsUsername({ each: true })
    users: string[];
}
