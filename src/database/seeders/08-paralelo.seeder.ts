import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

type ParaleloDef = {
  key: string;
  idGrado: number;
  idParalelo: number;
  nombre: string;
  descripcion: string;
};

export const paraleloSeeder: Seeder = {
  name: '08-paralelo.seeder.ts',
  async run(manager, ctx) {
    const idGrado5 = ctx.grados.get('5to');
    const idGrado6 = ctx.grados.get('6to');
    const idGrado1Sec = ctx.grados.get('1roSec') ?? ctx.grados.get('sec1');
    const idGrado6Prim = ctx.grados.get('prim6');
    if (!idGrado5 || !idGrado6) {
      throw new Error('Grados secundaria no registrados en contexto');
    }

    const definiciones: ParaleloDef[] = [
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
    ];

    if (idGrado1Sec) {
      definiciones.push({
        key: '1SecA',
        idGrado: idGrado1Sec,
        idParalelo: 1,
        nombre: 'A',
        descripcion: 'Primero secundaria A — destino promoción',
      });
    }

    if (idGrado6Prim) {
      definiciones.push({
        key: 'prim6A',
        idGrado: idGrado6Prim,
        idParalelo: 1,
        nombre: 'A',
        descripcion: 'Sexto primaria A — prueba pase a secundaria',
      });
    }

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
