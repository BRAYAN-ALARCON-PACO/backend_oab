import 'dotenv/config';
import { DataSource } from 'typeorm';
import { LogActividad } from './src/log-actividad/entities/log-actividad.entity';
import { Rol } from './src/rol/entities/rol.entity';
import { Administrador } from './src/usuario/administrador/entities/administrador.entity';
import { Docente } from './src/usuario/docente/entities/docente.entity';
import { Estudiante } from './src/usuario/estudiante/entities/estudiante.entity';
import { Usuario } from './src/usuario/entities/usuario.entity';
import { Tutor } from './src/usuario/tutor/entities/tutor.entity';
import { Supervisa } from './src/usuario/supervisa/entities/supervisa.entity';
import { Nivel } from './src/estructura/nivel/entities/nivel.entity';
import { Grado } from './src/estructura/grado/entities/grado.entity';
import { Paralelo } from './src/estructura/paralelo/entities/paralelo.entity';
import { Materia } from './src/estructura/materia/entities/materia.entity';
import { Trimestre } from './src/estructura/trimestre/entities/trimestre.entity';
import { Dia } from './src/asignacion/dia/entities/dia.entity';
import { Dicta } from './src/asignacion/dicta/entities/dicta.entity';
import { Asesora } from './src/asignacion/asesora/entities/asesora.entity';

const ssl =
  process.env.DB_SSL === 'true' || process.env.DB_SSL === '1'
    ? { rejectUnauthorized: false }
    : false;

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME,
  entities: [
    Rol,
    Usuario,
    Administrador,
    Docente,
    Estudiante,
    Tutor,
    LogActividad,
    Supervisa,
    Nivel,
    Grado,
    Paralelo,
    Materia,
    Trimestre,
    Dia,
    Dicta,
    Asesora,
  ],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  ssl,
  logging: ['error'],
});
