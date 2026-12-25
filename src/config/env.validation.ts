import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_NAME: Joi.string().required(),
  DB_SYNCHRONIZE: Joi.boolean().default(false),
  DB_SSL: Joi.boolean().default(false),
  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  THROTTLE_TTL: Joi.number().default(60000),
  THROTTLE_LIMIT: Joi.number().default(100),
  FRONTEND_URL: Joi.string().default('http://localhost:3001'),
  COOKIE_SECURE: Joi.string().optional(),
  COOKIE_DOMAIN: Joi.string().allow('').optional(),
  TRUST_PROXY: Joi.number().default(0),
  ALERTA_UMBRAL_CRITICO: Joi.number().default(45),
  ALERTA_MARGEN_PRECAUCION: Joi.number().default(5),
  ALERTA_TOPE_PRECAUCION: Joi.number().default(51),
  STORAGE_PUBLIC_URL: Joi.string().uri().allow('').optional(),
  SEED_ADMIN_USERNAME: Joi.string().default('admin'),
  SEED_ADMIN_PASSWORD: Joi.when('NODE_ENV', {
    is: 'production',
    then: Joi.string().min(8).required(),
    otherwise: Joi.string().min(8).default('Admin123*'),
  }),
  SEED_ADMIN_CI: Joi.string().default('0000001'),
  SEED_ADMIN_NOMBRE: Joi.string().default('Admin'),
  SEED_ADMIN_PATERNO: Joi.string().default('Sistema'),
  SEED_ADMIN_CARGO: Joi.string().default('Administrador general'),
});
