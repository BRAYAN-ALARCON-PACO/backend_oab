import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

export const paraleloSeeder: Seeder = {
  name: '08-paralelo.seeder.ts',
  async run(manager, ctx) {
    const idGrado5 = ctx.grados.get('5to');
    const idGrado6 = ctx.grados.get('6to');
    if (!idGrado5 || !idGrado6) {
      throw new Error('Grados no registrados en contexto');
    }

    const definiciones = [
      {
        key: '5A',
        idGrado: idGrado5,
        idParalelo: 1,
        nombre: 'A',
        descripcion: 'Quinto A — datos de prueba',
      },
      {
        key: '6A',
        idGrado: idGrado6,
        idParalelo: 1,
        nombre: 'A',
        descripcion: 'Sexto A — datos de prueba',
      },
      {
        key: '6B',
        idGrado: idGrado6,
        idParalelo: 2,
        nombre: 'B',
        descripcion: 'Sexto B vacío — prueba de inscripciones',
      },
    ] as const;

    for (const def of definiciones) {
      await findOrCreate(
        manager,
        Paralelo,
        { idGrado: def.idGrado, idParalelo: def.idParalelo },
        {
          idGrado: def.idGrado,
          idParalelo: def.idParalelo,
          nombre: def.nombre,
          descripcion: def.descripcion,
        },
      );
      ctx.paralelos.set(def.key, {
        idGrado: def.idGrado,
        idParalelo: def.idParalelo,
      });
    }
  },
};
