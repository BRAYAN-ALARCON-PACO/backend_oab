import { Otorga } from '../../orientacion/otorga/entities/otorga.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const VINCULOS: Array<{
  dim: string;
  materia: string;
  peso: number;
}> = [
  { dim: 'RIASEC-R', materia: 'ed-fisica', peso: 80 },
  { dim: 'RIASEC-I', materia: 'ciencias-nat', peso: 90 },
  { dim: 'RIASEC-A', materia: 'lenguaje', peso: 75 },
  { dim: 'RIASEC-S', materia: 'orientacion', peso: 85 },
  { dim: 'RIASEC-E', materia: 'ciencias-soc', peso: 70 },
  { dim: 'RIASEC-C', materia: 'matematica', peso: 88 },
];

export const otorgaSeeder: Seeder = {
  name: '32-otorga.seeder.ts',
  async run(manager, ctx) {
    for (const v of VINCULOS) {
      const idDimension = ctx.dimensiones.get(v.dim);
      const idMateria = ctx.materias.get(v.materia);
      if (!idDimension || !idMateria) {
        throw new Error(`Otorga incompleto: ${v.dim} / ${v.materia}`);
      }
      await findOrCreate(
        manager,
        Otorga,
        { idDimension, idMateria },
        { idDimension, idMateria, peso: v.peso },
      );
    }
  },
};
