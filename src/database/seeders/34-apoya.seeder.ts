import { Apoya } from '../../orientacion/apoya/entities/apoya.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const VINCULOS: Array<{
  hexaco: string;
  riasec: string;
  peso: number;
}> = [
  { hexaco: 'HEXACO-C', riasec: 'RIASEC-C', peso: 80 },
  { hexaco: 'HEXACO-O', riasec: 'RIASEC-A', peso: 75 },
  { hexaco: 'HEXACO-X', riasec: 'RIASEC-E', peso: 70 },
  { hexaco: 'HEXACO-A', riasec: 'RIASEC-S', peso: 85 },
  { hexaco: 'HEXACO-H', riasec: 'RIASEC-C', peso: 60 },
  { hexaco: 'HEXACO-E', riasec: 'RIASEC-S', peso: 55 },
  { hexaco: 'HEXACO-C', riasec: 'RIASEC-I', peso: 72 },
  { hexaco: 'HEXACO-O', riasec: 'RIASEC-I', peso: 68 },
];

export const apoyaSeeder: Seeder = {
  name: '34-apoya.seeder.ts',
  async run(manager, ctx) {
    for (const v of VINCULOS) {
      const idHexaco = ctx.dimensiones.get(v.hexaco);
      const idRiasec = ctx.dimensiones.get(v.riasec);
      if (!idHexaco || !idRiasec) {
        throw new Error(`Apoya incompleto: ${v.hexaco} -> ${v.riasec}`);
      }
      await findOrCreate(
        manager,
        Apoya,
        { idDimensionHexaco: idHexaco, idDimensionRiasec: idRiasec },
        {
          idDimensionHexaco: idHexaco,
          idDimensionRiasec: idRiasec,
          peso: v.peso,
        },
      );
    }
  },
};
