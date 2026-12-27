import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { TurnoNivel } from '../../estructura/nivel/enums/turno-nivel.enum';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

export const nivelSeeder: Seeder = {
  name: '06-nivel.seeder.ts',
  async run(manager, ctx) {
    const idDirSecundaria = ctx.usuarioId('admin.director');
    const idDirPrimaria = ctx.usuarioId('admin.director.primaria');

    const secundaria = await findOrCreate(
      manager,
      Nivel,
      { nombre: 'Secundaria comunitaria' },
      {
        nombre: 'Secundaria comunitaria',
        turno: TurnoNivel.MANANA,
        autoridad: 'Unidad Educativa Piloto OAB',
        idUsuarioAdministrador: idDirSecundaria,
        administrador: {
          idUsuarioAdministrador: idDirSecundaria,
        } as Administrador,
      },
    );
    ctx.grados.set('__nivelId', secundaria.idNivel);
    ctx.grados.set('__nivelIdSecundaria', secundaria.idNivel);

    const primaria = await findOrCreate(
      manager,
      Nivel,
      { nombre: 'Educación primaria comunitaria' },
      {
        nombre: 'Educación primaria comunitaria',
        turno: TurnoNivel.MANANA,
        autoridad: 'Unidad Educativa Piloto OAB',
        idUsuarioAdministrador: idDirPrimaria,
        administrador: {
          idUsuarioAdministrador: idDirPrimaria,
        } as Administrador,
      },
    );
    ctx.grados.set('__nivelIdPrimaria', primaria.idNivel);

    // Directores y secretarías quedan ligados al nivel de su unidad.
    // admin.secretaria (Carla Rojas) pertenece a secundaria.
    const asignaciones: Array<{ key: string; idNivel: number }> = [
      { key: 'admin.director', idNivel: secundaria.idNivel },
      { key: 'admin.secretaria', idNivel: secundaria.idNivel },
      { key: 'admin.director.primaria', idNivel: primaria.idNivel },
      { key: 'admin.secretaria.primaria', idNivel: primaria.idNivel },
    ];
    for (const { key, idNivel } of asignaciones) {
      const idUsuario = ctx.usuarioId(key);
      await manager.update(
        Administrador,
        { idUsuarioAdministrador: idUsuario },
        { idNivel },
      );
    }
  },
};
