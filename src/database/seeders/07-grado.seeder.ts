import { Grado } from '../../estructura/grado/entities/grado.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const ORDINALES = [
  'Primero',
  'Segundo',
  'Tercero',
  'Cuarto',
  'Quinto',
  'Sexto',
] as const;

export const gradoSeeder: Seeder = {
  name: '07-grado.seeder.ts',
  async run(manager, ctx) {
    const idNivelSec =
      ctx.grados.get('__nivelIdSecundaria') ?? ctx.grados.get('__nivelId');
    const idNivelPrim = ctx.grados.get('__nivelIdPrimaria');
    if (!idNivelSec) {
      throw new Error('Nivel secundaria no registrado en contexto');
    }

    for (let n = 1; n <= 6; n += 1) {
      const nombre = `${ORDINALES[n - 1]} de secundaria`;
      const key = n === 5 ? '5to' : n === 6 ? '6to' : `sec${n}`;
      const guardado = await findOrCreate(
        manager,
        Grado,
        { nombre },
        {
          nombre,
          descripcion: `Grado ${n} secundaria — datos de prueba`,
          numero: n,
          idNivel: idNivelSec,
        },
      );
      ctx.grados.set(key, guardado.idGrado);
      if (n === 1) {
        ctx.grados.set('1roSec', guardado.idGrado);
      }
    }

    if (idNivelPrim) {
      for (let n = 1; n <= 6; n += 1) {
        const nombre = `${ORDINALES[n - 1]} de primaria`;
        const key = `prim${n}`;
        const guardado = await findOrCreate(
          manager,
          Grado,
          { nombre },
          {
            nombre,
            descripcion: `Grado ${n} primaria — datos de prueba`,
            numero: n,
            idNivel: idNivelPrim,
          },
        );
        ctx.grados.set(key, guardado.idGrado);
      }
    }
  },
};
