import { Materia } from '../../estructura/materia/entities/materia.entity';
import { findOrCreate } from './find-or-create';
import { MATERIAS } from './seed-fixtures';
import { Seeder } from './seeder.interface';

export const materiaSeeder: Seeder = {
  name: '09-materia.seeder.ts',
  async run(manager, ctx) {
    for (const materia of MATERIAS) {
      const guardado = await findOrCreate(
        manager,
        Materia,
        { nombre: materia.nombre },
        {
          nombre: materia.nombre,
          descripcion: materia.descripcion,
          cargaHoraria: materia.cargaHoraria,
        },
      );
      ctx.materias.set(materia.key, guardado.idMateria);
    }
  },
};
