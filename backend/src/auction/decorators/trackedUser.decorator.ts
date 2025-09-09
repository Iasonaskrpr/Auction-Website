import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const TrackedUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req['trackingUser'];
  },
);