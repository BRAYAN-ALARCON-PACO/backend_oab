import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cookieParser());
  if (config.get<string>('NODE_ENV') === 'production') {
    app.set('trust proxy', 1);
  }

  const frontend = config.get<string>('FRONTEND_URL') ?? '';
  const configurados = frontend
    .split(',')
    .map((origen) => origen.trim())
    .filter((origen) => origen.length > 0);
  const desarrollo = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:4200',
  ];
  app.enableCors({
    origin:
      config.get<string>('NODE_ENV') === 'production'
        ? configurados
        : [...new Set([...desarrollo, ...configurados])],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  await app.listen(config.get<number>('PORT') ?? 3000);
}

void bootstrap();
