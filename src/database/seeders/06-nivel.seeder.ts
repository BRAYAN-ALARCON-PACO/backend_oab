import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { TurnoNivel } from '../../estructura/nivel/enums/turno-nivel.enum';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

export const nivelSeeder: Seeder = {
  name: '06-nivel.seeder.ts',
  async run(manager, ctx) {
    const idAdmin = ctx.usuarioId('admin.director');

    const secundaria = await findOrCreate(
      manager,
      Nivel,
      { nombre: 'Secundaria comunitaria' },
      {
        nombre: 'Secundaria comunitaria',
        turno: TurnoNivel.MANANA,
        autoridad: 'Unidad Educativa Piloto OAB',
        idUsuarioAdministrador: idAdmin,
        administrador: { idUsuarioAdministrador: idAdmin } as Administrador,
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
        idUsuarioAdministrador: idAdmin,
        administrador: { idUsuarioAdministrador: idAdmin } as Administrador,
      },
    );
    ctx.grados.set('__nivelIdPrimaria', primaria.idNivel);
  },
};
