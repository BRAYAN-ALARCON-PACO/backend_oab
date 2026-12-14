import { Anuncio } from '../../aviso/anuncio/entities/anuncio.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const anuncioSeeder: Seeder = {
  name: '25-anuncio.seeder.ts',
  async run(manager, ctx) {
    const idAdmin = ctx.usuarioId('admin.director');
    const idNivel = ctx.grados.get('__nivelId');
    if (!idNivel) throw new Error('Nivel no en contexto');

    await findOrCreate(
      manager,
      Anuncio,
      { titulo: 'Seed — jornada de orientación vocacional 2026' },
      {
        fecha: FECHAS.anuncio,
        titulo: 'Seed — jornada de orientación vocacional 2026',
        hora: '08:00:00',
        descripcion:
          'Anuncio institucional de prueba para estudiantes de secundaria',
        urlImagen: null,
        idUsuarioAdministrador: idAdmin,
        idNivel,
      },
    );
  },
};
