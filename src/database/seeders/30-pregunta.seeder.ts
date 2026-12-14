import { Pregunta } from '../../orientacion/pregunta/entities/pregunta.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const DIM_KEYS = [
  'RIASEC-R',
  'RIASEC-I',
  'RIASEC-A',
  'RIASEC-S',
  'RIASEC-E',
  'RIASEC-C',
  'HEXACO-H',
  'HEXACO-E',
  'HEXACO-X',
  'HEXACO-A',
  'HEXACO-C',
  'HEXACO-O',
] as const;

export const preguntaSeeder: Seeder = {
  name: '30-pregunta.seeder.ts',
  async run(manager, ctx) {
    for (const dimKey of DIM_KEYS) {
      const idDimension = ctx.dimensiones.get(dimKey);
      if (!idDimension) throw new Error(`Dimensión ${dimKey} no en ctx`);
      const esHexaco = dimKey.startsWith('HEXACO-');

      for (let orden = 1; orden <= 2; orden++) {
        const ctxKey = `${dimKey}-p${orden}`;
        const esInvertida = esHexaco && orden === 2;
        const guardado = await findOrCreate(
          manager,
          Pregunta,
          { idDimension, orden },
          {
            enunciado: `[Dato de prueba] ${dimKey} ítem ${orden}: enunciado inventado para seed`,
            esInvertida,
            orden,
            activa: true,
            idDimension,
          },
        );
        ctx.preguntas.set(ctxKey, guardado.idPregunta);
      }
    }
  },
};
