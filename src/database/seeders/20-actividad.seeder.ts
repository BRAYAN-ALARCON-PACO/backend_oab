import { Actividad } from '../../calificacion/actividad/entities/actividad.entity';
import { PrioridadActividad } from '../../calificacion/actividad/enums/prioridad-actividad.enum';
import { findOrCreate } from './find-or-create';
import { fechaActividadTrimestre } from './fechas';
import {
  CATEGORIAS,
  MATERIAS_CON_NOTAS,
} from './seed-fixtures';
import { Seeder } from './seeder.interface';

const DOCENTE_POR_MATERIA: Record<string, string> = {
  matematica: 'doc.matematica',
  lenguaje: 'doc.lenguaje',
  'ciencias-nat': 'doc.ciencias',
};

const PESO_CATEGORIA: Record<string, string> = {
  ser: '10.00',
  saber: '45.00',
  hacer: '40.00',
  autoevaluacion: '5.00',
};

const PARALELOS = ['6A', '5A'] as const;
const TRIMESTRES = [1, 2, 3] as const;

export const actividadSeeder: Seeder = {
  name: '20-actividad.seeder.ts',
  async run(manager, ctx) {
    for (const paraleloKey of PARALELOS) {
      const ref = ctx.paraleloRef(paraleloKey);
      for (const numeroTri of TRIMESTRES) {
        const idTrimestre = ctx.trimestres.get(numeroTri);
        if (!idTrimestre) throw new Error(`Trimestre ${numeroTri} no en ctx`);
        const fecha = fechaActividadTrimestre(numeroTri);

        for (const materiaKey of MATERIAS_CON_NOTAS) {
          const idMateria = ctx.materias.get(materiaKey);
          const docenteKey = DOCENTE_POR_MATERIA[materiaKey];
          if (!idMateria || !docenteKey) {
            throw new Error(`Referencia actividad incompleta: ${materiaKey}`);
          }
          const idDocente = ctx.usuarioId(docenteKey);

          for (const cat of CATEGORIAS) {
            const idCategoria = ctx.categorias.get(cat.key);
            if (!idCategoria) throw new Error(`Categoría ${cat.key} no en ctx`);

            const ctxKey = `${paraleloKey}-t${numeroTri}-${materiaKey}-${cat.key}`;
            const puntajeMax = cat.puntajeMax;
            const pesoPorcentaje = PESO_CATEGORIA[cat.key];

            const descripcion = `Seed ${ctxKey}`;
            const guardado = await findOrCreate(
              manager,
              Actividad,
              { descripcion },
              {
                descripcion,
                prioridad: PrioridadActividad.MEDIA,
                puntajeMax,
                pesoPorcentaje,
                fecha,
                idMateria,
                idUsuarioDocente: idDocente,
                idTrimestre,
                idCategoria,
                idGrado: ref.idGrado,
                idParalelo: ref.idParalelo,
              },
            );
            ctx.actividades.set(ctxKey, guardado.idActividad);
          }
        }
      }
    }
  },
};