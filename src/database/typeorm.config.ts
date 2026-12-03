import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function typeOrmConfig(config: ConfigService): TypeOrmModuleOptions {
  const produccion = config.get<string>('NODE_ENV') === 'production';
  return {
    type: 'postgres',
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<number>('DB_PORT')),
    username: config.getOrThrow<string>('DB_USERNAME'),
    password: config.get<string>('DB_PASSWORD') ?? '',
    database: config.getOrThrow<string>('DB_NAME'),
    autoLoadEntities: true,
    synchronize: produccion
      ? false
      : config.get<boolean>('DB_SYNCHRONIZE') !== false,
    ssl: config.get<boolean>('DB_SSL') ? { rejectUnauthorized: false } : false,
    logging: ['error'],
    retryAttempts: 3,
    retryDelay: 2000,
  };
}
