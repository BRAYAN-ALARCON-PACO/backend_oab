import { Asocia } from '../../orientacion/asocia/entities/asocia.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const VINCULOS: Array<{ dim: string; carrera: string; peso: number }> = [
  { dim: 'RIASEC-R', carrera: 'ing', peso: 70 },
  { dim: 'RIASEC-I', carrera: 'med', peso: 85 },
  { dim: 'RIASEC-A', carrera: 'art', peso: 90 },
  { dim: 'RIASEC-S', carrera: 'edu', peso: 88 },
  { dim: 'RIASEC-E', carrera: 'adm', peso: 82 },
  { dim: 'RIASEC-C', carrera: 'der', peso: 75 },
  { dim: 'RIASEC-I', carrera: 'ing', peso: 65 },
  { dim: 'RIASEC-E', carrera: 'der', peso: 60 },
];

export const asociaSeeder: Seeder = {
  name: '33-asocia.seeder.ts',
  async run(manager, ctx) {
    for (const v of VINCULOS) {
      const idDimension = ctx.dimensiones.get(v.dim);
      const idCarrera = ctx.carreras.get(v.carrera);
      if (!idDimension || !idCarrera) {
        throw new Error(`Asocia incompleto: ${v.dim} / ${v.carrera}`);
      }
      await findOrCreate(
        manager,
        Asocia,
        { idDimension, idCarrera },
        { idDimension, idCarrera, peso: v.peso },
      );
    }
  },
};
