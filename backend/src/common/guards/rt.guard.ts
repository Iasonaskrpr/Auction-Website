import { AuthGuard } from "@nestjs/passport";

/* Guard for refresh token authentication */
export class RtGuard extends AuthGuard('jwt-refresh'){
    constructor(){
        super();
    }
}