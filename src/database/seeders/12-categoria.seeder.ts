import { Categoria } from '../../calificacion/categoria/entities/categoria.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { CATEGORIAS } from './seed-fixtures';
import { Seeder } from './seeder.interface';

export const categoriaSeeder: Seeder = {
  name: '12-categoria.seeder.ts',
  async run(manager, ctx) {
    for (const cat of CATEGORIAS) {
      const guardado = await findOrCreate(
        manager,
        Categoria,
        { nombre: cat.nombre },
        {
          nombre: cat.nombre,
          puntajeMax: cat.puntajeMax,
          descripcion: `Categoría ${cat.nombre} — datos de prueba`,
          fecha: FECHAS.categoria,
        },
      );
      ctx.categorias.set(cat.key, guardado.idCategoria);
    }
  },
};
