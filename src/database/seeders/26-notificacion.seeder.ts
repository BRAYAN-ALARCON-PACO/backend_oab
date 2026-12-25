import { Notificacion } from '../../aviso/notificacion/entities/notificacion.entity';
import { TipoNotificacion } from '../../aviso/notificacion/enums/tipo-notificacion.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const notificacionSeeder: Seeder = {
  name: '26-notificacion.seeder.ts',
  async run(manager, ctx) {
    const idTut1 = ctx.usuarioId('tut.1');
    const idDocMate = ctx.usuarioId('doc.matematica');

    await findOrCreate(
      manager,
      Notificacion,
      {
        titulo: 'Seed — alerta académica estudiante E2',
        idUsuario: idTut1,
      },
      {
        tipo: TipoNotificacion.ALERTA,
        titulo: 'Seed — alerta académica estudiante E2',
        fecha: FECHAS.notificacion,
        mensaje:
          'Se registró una alerta de nivel crítico para su pupilo/a — dato de prueba',
        idUsuario: idTut1,
        esLeida: true,
      },
    );

    await findOrCreate(
      manager,
      Notificacion,
      {
        titulo: 'Seed — citación programada curso 6A',
        idUsuario: idDocMate,
      },
      {
        tipo: TipoNotificacion.CITACION,
        titulo: 'Seed — citación programada curso 6A',
        fecha: FECHAS.notificacion,
        mensaje:
          'Tiene una citación registrada por seguimiento académico — dato de prueba',
        idUsuario: idDocMate,
        esLeida: true,
      },
    );
  },
};
