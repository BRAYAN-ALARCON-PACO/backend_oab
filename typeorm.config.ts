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
import { Inscripcion } from './src/inscripcion/entities/inscripcion.entity';
import { Categoria } from './src/calificacion/categoria/entities/categoria.entity';
import { Actividad } from './src/calificacion/actividad/entities/actividad.entity';
import { Evaluacion } from './src/calificacion/evaluacion/entities/evaluacion.entity';
import { Anuncio } from './src/aviso/anuncio/entities/anuncio.entity';
import { Notificacion } from './src/aviso/notificacion/entities/notificacion.entity';
import { Comunicado } from './src/aviso/comunicado/entities/comunicado.entity';
import { Alerta } from './src/comunicacion/alerta/entities/alerta.entity';
import { Citacion } from './src/comunicacion/citacion/entities/citacion.entity';
import { Asistencia } from './src/comunicacion/asistencia/entities/asistencia.entity';
import { Observacion } from './src/comunicacion/observacion/entities/observacion.entity';
import { Permiso } from './src/comunicacion/permiso/entities/permiso.entity';
import { Dimension } from './src/orientacion/dimension/entities/dimension.entity';
import { Pregunta } from './src/orientacion/pregunta/entities/pregunta.entity';
import { Respuesta } from './src/orientacion/respuesta/entities/respuesta.entity';
import { Carrera } from './src/orientacion/carrera/entities/carrera.entity';
import { InformeVocacional } from './src/orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Apoya } from './src/orientacion/apoya/entities/apoya.entity';
import { Asocia } from './src/orientacion/asocia/entities/asocia.entity';
import { Otorga } from './src/orientacion/otorga/entities/otorga.entity';
import { Test } from './src/orientacion/test/entities/test.entity';
import { RefreshToken } from './src/auth/entities/refresh-token.entity';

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
    Inscripcion,
    Categoria,
    Actividad,
    Evaluacion,
    Permiso,
    Asistencia,
    Observacion,
    Alerta,
    Citacion,
    Comunicado,
    Anuncio,
    Notificacion,
    Test,
    Dimension,
    Pregunta,
    Respuesta,
    Carrera,
    InformeVocacional,
    Otorga,
    Asocia,
    Apoya,
    RefreshToken,
  ],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  ssl,
  logging: ['error'],
});
