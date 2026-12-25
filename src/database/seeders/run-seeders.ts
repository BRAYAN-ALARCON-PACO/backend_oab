import 'dotenv/config';
import dataSource from '../data-source';
import { rolSeeder } from './00-rol.seeder';
import { usuarioSeeder } from './01-usuario.seeder';
import { administradorSeeder } from './02-administrador.seeder';
import { psicologoSeeder } from './02b-psicologo.seeder';
import { docenteSeeder } from './03-docente.seeder';
import { estudianteSeeder } from './04-estudiante.seeder';
import { tutorSeeder } from './05-tutor.seeder';
import { nivelSeeder } from './06-nivel.seeder';
import { gradoSeeder } from './07-grado.seeder';
import { paraleloSeeder } from './08-paralelo.seeder';
import { materiaSeeder } from './09-materia.seeder';
import { diaSeeder } from './10-dia.seeder';
import { trimestreSeeder } from './11-trimestre.seeder';
import { categoriaSeeder } from './12-categoria.seeder';
import { asesoraSeeder } from './13-asesora.seeder';
import { dictaSeeder } from './14-dicta.seeder';
import { inscripcionSeeder } from './15-inscripcion.seeder';
import { supervisaSeeder } from './16-supervisa.seeder';
import { permisoSeeder } from './17-permiso.seeder';
import { asistenciaSeeder } from './18-asistencia.seeder';
import { observacionSeeder } from './19-observacion.seeder';
import { actividadSeeder } from './20-actividad.seeder';
import { evaluacionSeeder } from './21-evaluacion.seeder';
import { alertaSeeder } from './22-alerta.seeder';
import { citacionSeeder } from './23-citacion.seeder';
import { comunicadoSeeder } from './24-comunicado.seeder';
import { anuncioSeeder } from './25-anuncio.seeder';
import { notificacionSeeder } from './26-notificacion.seeder';
import { logActividadSeeder } from './27-log-actividad.seeder';
import { testSeeder } from './28-test.seeder';
import { dimensionSeeder } from './29-dimension.seeder';
import { preguntaSeeder } from './30-pregunta.seeder';
import { carreraSeeder } from './31-carrera.seeder';
import { otorgaSeeder } from './32-otorga.seeder';
import { asociaSeeder } from './33-asocia.seeder';
import { apoyaSeeder } from './34-apoya.seeder';
import { respuestaSeeder } from './35-respuesta.seeder';
import { informeVocacionalSeeder } from './36-informe-vocacional.seeder';
import { SeedContext } from './seed-context';
import { Seeder } from './seeder.interface';

const SEED_TABLES = [
  'informe_vocacional',
  'respuesta',
  'apoya',
  'asocia',
  'otorga',
  'pregunta',
  'dimension',
  'test',
  'carrera',
  'log_actividad',
  'notificacion',
  'anuncio',
  'comunicado',
  'citacion',
  'alerta',
  'evaluacion',
  'actividad',
  'observacion',
  'asistencia',
  'permiso',
  'supervisa',
  'inscripcion',
  'dicta',
  'asesora',
  'categoria',
  'trimestre',
  'dia',
  'materia',
  'paralelo',
  'grado',
  'nivel',
  'tutor',
  'estudiante',
  'docente',
  'administrador',
  'psicologo',
  'usuario',
  'rol',
] as const;

const SEEDERS: Seeder[] = [
  rolSeeder,
  usuarioSeeder,
  administradorSeeder,
  psicologoSeeder,
  docenteSeeder,
  estudianteSeeder,
  tutorSeeder,
  nivelSeeder,
  gradoSeeder,
  paraleloSeeder,
  materiaSeeder,
  diaSeeder,
  trimestreSeeder,
  categoriaSeeder,
  asesoraSeeder,
  dictaSeeder,
  inscripcionSeeder,
  supervisaSeeder,
  permisoSeeder,
  asistenciaSeeder,
  observacionSeeder,
  actividadSeeder,
  evaluacionSeeder,
  alertaSeeder,
  citacionSeeder,
  comunicadoSeeder,
  anuncioSeeder,
  notificacionSeeder,
  logActividadSeeder,
  testSeeder,
  dimensionSeeder,
  preguntaSeeder,
  carreraSeeder,
  otorgaSeeder,
  asociaSeeder,
  apoyaSeeder,
  respuestaSeeder,
  informeVocacionalSeeder,
];

function assertFreshAllowed(): void {
  const env = process.env.NODE_ENV ?? 'development';
  if (env === 'production') {
    throw new Error('seed:fresh no está permitido con NODE_ENV=production');
  }
  if (process.env.SEED_ALLOW_RESET !== 'true') {
    throw new Error(
      'Define SEED_ALLOW_RESET=true en .env para vaciar y volver a sembrar',
    );
  }
}

async function truncateSeedTables(): Promise<void> {
  const host = process.env.DB_HOST ?? '(sin host)';
  const db = process.env.DB_NAME ?? '(sin nombre)';
  console.log(
    `ATENCIÓN: se vaciarán datos de seed en ${host} / base "${db}" (no se toca migrations)`,
  );
  const lista = SEED_TABLES.join(', ');
  await dataSource.query(`TRUNCATE TABLE ${lista} RESTART IDENTITY CASCADE`);
}

async function printTableCounts(): Promise<void> {
  console.log('\nConteo por tabla:');
  for (const tabla of [...SEED_TABLES].reverse()) {
    const rows = await dataSource.query<{ count: number }[]>(
      `SELECT COUNT(*)::int AS count FROM "${tabla}"`,
    );
    const count = rows[0]?.count ?? 0;
    console.log(`  ${tabla}: ${count}`);
  }
}

async function run(): Promise<void> {
  const fresh = process.argv.includes('--fresh');
  if (fresh) {
    assertFreshAllowed();
  }

  await dataSource.initialize();
  try {
    if (fresh) {
      await truncateSeedTables();
    }

    const ctx = new SeedContext();
    await dataSource.transaction(async (manager) => {
      for (const seeder of SEEDERS) {
        try {
          await seeder.run(manager, ctx);
        } catch (error) {
          const mensaje =
            error instanceof Error ? error.message : String(error);
          throw new Error(`Falló ${seeder.name}: ${mensaje}`);
        }
      }
    });

    await printTableCounts();
    console.log('\nSeed completado correctamente.');
  } finally {
    await dataSource.destroy();
  }
}

run().catch((error: unknown) => {
  console.error('Error en seed:', error);
  process.exit(1);
});
