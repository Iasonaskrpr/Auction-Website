import { ArrayNotEmpty } from 'class-validator';
import { IsUsername } from 'src/auth/decorators';

/* Admin Operation for multiple users */
export class multipleAdminOpsDto {
    @ArrayNotEmpty()
    @IsUsername({ each: true })
    users: string[];
}
