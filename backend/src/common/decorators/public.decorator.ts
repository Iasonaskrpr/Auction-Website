import { SetMetadata } from "@nestjs/common";

/* Mark a route as public, so it can be accessed without authentication */
export const Public = () => SetMetadata("isPublic", true);