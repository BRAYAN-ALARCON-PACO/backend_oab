import { Evaluacion } from '../../calificacion/evaluacion/entities/evaluacion.entity';
import { Actividad } from '../../calificacion/actividad/entities/actividad.entity';
import { findOrCreate } from './find-or-create';
import { CATEGORIAS, MATERIAS_CON_NOTAS } from './seed-fixtures';
import { Seeder } from './seeder.interface';

const ESTUDIANTES_6A = [
  'est.e1',
  'est.e2',
  'est.e3',
  'est.e4',
  'est.e5',
] as const;
const ESTUDIANTES_5A = ['est.e6', 'est.e7', 'est.e8'] as const;
const TRIMESTRES = [1, 2, 3] as const;

function factorNota(estKey: string, materiaKey: string): number {
  if (estKey === 'est.e1') return 0.92;
  if (estKey === 'est.e2') return 0.35;
  if (estKey === 'est.e3') return 0.62;
  if (estKey === 'est.e4') {
    return materiaKey === 'ciencias-nat' ? 0.38 : 0.78;
  }
  if (estKey === 'est.e5') return 0.7;
  return 0.78;
}

function paraleloDe(estKey: string): '6A' | '5A' {
  return ESTUDIANTES_5A.includes(estKey as (typeof ESTUDIANTES_5A)[number])
    ? '5A'
    : '6A';
}

export const evaluacionSeeder: Seeder = {
  name: '21-evaluacion.seeder.ts',
  async run(manager, ctx) {
    const repoAct = manager.getRepository(Actividad);

    const todosEst = [...ESTUDIANTES_6A, ...ESTUDIANTES_5A];

    for (const estKey of todosEst) {
      const idInscripcion = ctx.inscripciones.get(estKey);
      if (!idInscripcion) throw new Error(`Inscripción ${estKey} no en ctx`);
      const paraleloKey = paraleloDe(estKey);

      for (const numeroTri of TRIMESTRES) {
        for (const materiaKey of MATERIAS_CON_NOTAS) {
          for (const cat of CATEGORIAS) {
            const actKey = `${paraleloKey}-t${numeroTri}-${materiaKey}-${cat.key}`;
            let idAct = ctx.actividades.get(actKey);
            if (idAct === undefined) {
              const act = await repoAct.findOne({
                where: { descripcion: `Seed ${actKey}` },
              });
              if (!act) throw new Error(`Actividad no encontrada: ${actKey}`);
              ctx.actividades.set(actKey, act.idActividad);
              idAct = act.idActividad;
            }
            const actividad = await repoAct.findOne({
              where: { idActividad: idAct },
            });
            if (!actividad) {
              throw new Error(`Actividad ${actKey} no encontrada`);
            }

            const max = Number(actividad.puntajeMax);
            const factor = factorNota(estKey, materiaKey);
            const nota = (max * factor).toFixed(2);

            await findOrCreate(
              manager,
              Evaluacion,
              { idInscripcion, idActividad: idAct },
              {
                nota,
                idInscripcion,
                idActividad: idAct,
              },
            );
          }
        }
      }
    }
  },
};
