import { Test } from '../../orientacion/test/entities/test.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const TESTS = [
  {
    key: 'riasec',
    nombre: 'Inventario de intereses RIASEC (prueba)',
    tipo: 'RIASEC',
    descripcion:
      'Instrumento ficticio de orientación vocacional — datos de prueba',
  },
  {
    key: 'hexaco',
    nombre: 'Perfil de rasgos HEXACO (prueba)',
    tipo: 'HEXACO',
    descripcion:
      'Instrumento ficticio de rasgos de personalidad — datos de prueba',
  },
] as const;

export const testSeeder: Seeder = {
  name: '28-test.seeder.ts',
  async run(manager, ctx) {
    for (const t of TESTS) {
      const guardado = await findOrCreate(
        manager,
        Test,
        { nombre: t.nombre },
        {
          nombre: t.nombre,
          tipo: t.tipo,
          descripcion: t.descripcion,
        },
      );
      ctx.tests.set(t.key, guardado.idTest);
    }
  },
};
