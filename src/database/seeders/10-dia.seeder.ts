import { Dia } from '../../asignacion/dia/entities/dia.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'] as const;

export const diaSeeder: Seeder = {
  name: '10-dia.seeder.ts',
  async run(manager, ctx) {
    for (const nombre of DIAS) {
      const guardado = await findOrCreate(
        manager,
        Dia,
        { nombre },
        { nombre },
      );
      ctx.dias.set(nombre, guardado.idDia);
    }
  },
};