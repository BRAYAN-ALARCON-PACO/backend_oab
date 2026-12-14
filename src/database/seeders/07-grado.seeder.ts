import { Grado } from '../../estructura/grado/entities/grado.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

export const gradoSeeder: Seeder = {
  name: '07-grado.seeder.ts',
  async run(manager, ctx) {
    const idNivel = ctx.grados.get('__nivelId');
    if (!idNivel) {
      throw new Error('Nivel no registrado en contexto');
    }

    const definiciones = [
      {
        key: '5to',
        nombre: 'Quinto de secundaria',
        descripcion: 'Grado 5 — datos de prueba',
        numero: 5,
      },
      {
        key: '6to',
        nombre: 'Sexto de secundaria',
        descripcion: 'Grado 6 — datos de prueba',
        numero: 6,
      },
    ] as const;

    for (const def of definiciones) {
      const guardado = await findOrCreate(
        manager,
        Grado,
        { nombre: def.nombre },
        {
          nombre: def.nombre,
          descripcion: def.descripcion,
          numero: def.numero,
          idNivel,
        },
      );
      ctx.grados.set(def.key, guardado.idGrado);
    }
  },
};
