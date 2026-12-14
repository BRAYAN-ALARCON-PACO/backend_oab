import { Dimension } from '../../orientacion/dimension/entities/dimension.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const RIASEC_DIMS = [
  { code: 'R', nombre: 'Realista' },
  { code: 'I', nombre: 'Investigador' },
  { code: 'A', nombre: 'Artístico' },
  { code: 'S', nombre: 'Social' },
  { code: 'E', nombre: 'Emprendedor' },
  { code: 'C', nombre: 'Convencional' },
] as const;

const HEXACO_DIMS = [
  { code: 'H', nombre: 'Honestidad' },
  { code: 'E', nombre: 'Emocionalidad' },
  { code: 'X', nombre: 'Extraversión' },
  { code: 'A', nombre: 'Amabilidad' },
  { code: 'C', nombre: 'Conciencia' },
  { code: 'O', nombre: 'Apertura' },
] as const;

export const dimensionSeeder: Seeder = {
  name: '29-dimension.seeder.ts',
  async run(manager, ctx) {
    const idRiasec = ctx.tests.get('riasec');
    const idHexaco = ctx.tests.get('hexaco');
    if (!idRiasec || !idHexaco) throw new Error('Tests no en contexto');

    for (const d of RIASEC_DIMS) {
      const ctxKey = `RIASEC-${d.code}`;
      const guardado = await findOrCreate(
        manager,
        Dimension,
        { idTest: idRiasec, codigo: d.code },
        {
          codigo: d.code,
          nombre: d.nombre,
          descripcion: `Dimensión RIASEC ${d.nombre} — dato de prueba`,
          idTest: idRiasec,
        },
      );
      ctx.dimensiones.set(ctxKey, guardado.idDimension);
    }

    for (const d of HEXACO_DIMS) {
      const ctxKey = `HEXACO-${d.code}`;
      const guardado = await findOrCreate(
        manager,
        Dimension,
        { idTest: idHexaco, codigo: d.code },
        {
          codigo: d.code,
          nombre: d.nombre,
          descripcion: `Dimensión HEXACO ${d.nombre} — dato de prueba`,
          idTest: idHexaco,
        },
      );
      ctx.dimensiones.set(ctxKey, guardado.idDimension);
    }
  },
};
