import { SetMetadata } from '@nestjs/common';
import { Roles } from './roles.enum';

/* Key for the roles metadata */
export const ROLES_KEY = 'roles';
export const roles = (...roles: Roles[]) => SetMetadata(ROLES_KEY, roles);