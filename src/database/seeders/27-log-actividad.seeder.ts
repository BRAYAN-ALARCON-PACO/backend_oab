import { LogActividad } from '../../log-actividad/entities/log-actividad.entity';
import { AccionLog } from '../../common/enums/accion-log.enum';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

export const logActividadSeeder: Seeder = {
  name: '27-log-actividad.seeder.ts',
  async run(manager, ctx) {
    const idAdmin = ctx.usuarioId('admin.director');

    await findOrCreate(
      manager,
      LogActividad,
      {
        accion: AccionLog.LOGIN,
        idUsuario: idAdmin,
        detalle: 'Seed — sesión inicial director',
      },
      {
        accion: AccionLog.LOGIN,
        detalle: 'Seed — sesión inicial director',
        idUsuario: idAdmin,
      },
    );
  },
};
