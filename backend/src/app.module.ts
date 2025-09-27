import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MeModule } from './me/me.module';
import { APP_GUARD } from '@nestjs/core';
import { AtGuard } from './common/guards';
import { AdminModule } from './admin/admin.module';
import { AuctionModule } from './auction/auction.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { UserModule } from './user/user.module';
import { LoggerMiddleware } from './middleware';
import { ScheduleModule } from '@nestjs/schedule';
import { RatingModule } from './rating/rating.module';
import { MessagesModule } from './messages/messages.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [PrismaModule, 
            AuthModule, 
            ConfigModule.forRoot({ isGlobal: true }), 
            AdminModule, 
            AuctionModule,
            MeModule,
            ThrottlerModule.forRoot([{ttl: 60000,limit: 50, }]), 
            UserModule,
            ScheduleModule.forRoot(),
            TasksModule,
            RatingModule,
            MessagesModule,
          ],
  controllers: [AppController],
  providers: [AppService,{provide:APP_GUARD,useClass: AtGuard},ThrottlerGuard],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: 'auction/getAuction/:auctionId', method: RequestMethod.GET },
                 { path: 'auction/search', method: RequestMethod.GET }
      );
  }
}
