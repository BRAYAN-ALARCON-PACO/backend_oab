import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { API_GLOBAL_PREFIX } from '../common/constants/api.constants';

/** Pipes, CORS, prefijo global y middleware compartidos por `main` y tests e2e. */
export function configureNestApp(app: NestExpressApplication): void {
  const config = app.get(ConfigService);

  app.setGlobalPrefix(API_GLOBAL_PREFIX);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cookieParser());
  const saltosProxy = Number(config.get('TRUST_PROXY') ?? 0);
  if (saltosProxy > 0) {
    app.set('trust proxy', saltosProxy);
  }

  const frontend = config.get<string>('FRONTEND_URL') ?? '';
  const configurados = frontend
    .split(',')
    .map((origen) => origen.trim())
    .filter((origen) => origen.length > 0);
  const desarrollo = [
    'http://localhost:3001',
    'http://localhost:5173',
    'http://localhost:4200',
    'http://localhost:3000',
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
}
