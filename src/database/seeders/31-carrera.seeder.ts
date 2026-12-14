import { Carrera } from '../../orientacion/carrera/entities/carrera.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const CARRERAS = [
  { key: 'ing', nombre: 'Ingeniería civil (prueba)' },
  { key: 'med', nombre: 'Medicina general (prueba)' },
  { key: 'edu', nombre: 'Educación especial (prueba)' },
  { key: 'adm', nombre: 'Administración de empresas (prueba)' },
  { key: 'art', nombre: 'Diseño gráfico (prueba)' },
  { key: 'der', nombre: 'Derecho (prueba)' },
] as const;

export const carreraSeeder: Seeder = {
  name: '31-carrera.seeder.ts',
  async run(manager, ctx) {
    for (const c of CARRERAS) {
      const guardado = await findOrCreate(
        manager,
        Carrera,
        { nombre: c.nombre },
        {
          nombre: c.nombre,
          descripcion: `Carrera ficticia para pruebas de orientación — ${c.key}`,
        },
      );
      ctx.carreras.set(c.key, guardado.idCarrera);
    }
  },
};
