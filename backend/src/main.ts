import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import * as fs from 'fs';
import { ThrottlerGuard } from '@nestjs/throttler';

async function bootstrap() {
    const httpsOptions = {
        key: fs.readFileSync('cert/localhost.key'),
        cert: fs.readFileSync('cert/localhost.crt'),
    };

    const app = await NestFactory.create(AppModule, {
        httpsOptions,
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
        }),
    );
    app.useGlobalGuards(app.get(ThrottlerGuard));
    app.use(cookieParser());
    app.enableCors({
        origin: ['https://localhost:3000'], /* frontend URL */
        credentials: true, 
        secure : true,
    });


    app.setGlobalPrefix('api');

    await app.listen(3333);
}
bootstrap();
