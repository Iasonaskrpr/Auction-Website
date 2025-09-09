import { ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";

/* Guard for access token authentication */
@Injectable()
export class AtGuard extends AuthGuard('jwt'){
    constructor(private reflector: Reflector){
        super();
    }
    canActivate(context: ExecutionContext) {
        /* Check if the route is public */
        const isPublic = this.reflector.getAllAndOverride('isPublic', [
            context.getHandler(),
            context.getClass()
        ]);
        /* If the route is public, allow access */
        if(isPublic) 
            return true;
        /* If the route is not public, proceed with the default authentication */
        return super.canActivate(context);
    }
}