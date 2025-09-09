import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/* Get the user being tracked */
export const TrackedUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req['trackingUser'];
  },
);