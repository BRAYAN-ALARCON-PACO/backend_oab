import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { EstadoAsistencia } from '../../comunicacion/asistencia/enums/estado-asistencia.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const asistenciaSeeder: Seeder = {
  name: '18-asistencia.seeder.ts',
  async run(manager, ctx) {
    const idPermisoE6 = ctx.permisos.get('perm-e6-aprobado');
    if (!idPermisoE6) {
      throw new Error('Permiso aprobado E6 no encontrado');
    }
    const idE6 = ctx.usuarioId('est.e6');
    const idE2 = ctx.usuarioId('est.e2');

    const registros = [
      {
        est: idE6,
        fecha: FECHAS.asistenciaE6_1,
        estado: EstadoAsistencia.PERMISO,
        idPermiso: idPermisoE6,
      },
      {
        est: idE6,
        fecha: FECHAS.asistenciaE6_2,
        estado: EstadoAsistencia.PERMISO,
        idPermiso: idPermisoE6,
      },
      {
        est: idE6,
        fecha: FECHAS.asistenciaE6_3,
        estado: EstadoAsistencia.PERMISO,
        idPermiso: idPermisoE6,
      },
      {
        est: idE2,
        fecha: FECHAS.asistenciaE2Falta1,
        estado: EstadoAsistencia.FALTA,
        idPermiso: null,
      },
      {
        est: idE2,
        fecha: FECHAS.asistenciaE2Falta2,
        estado: EstadoAsistencia.FALTA,
        idPermiso: null,
      },
      {
        est: idE2,
        fecha: FECHAS.asistenciaE2Falta3,
        estado: EstadoAsistencia.FALTA,
        idPermiso: null,
      },
    ] as const;

    for (const r of registros) {
      await findOrCreate(
        manager,
        Asistencia,
        { idUsuarioEstudiante: r.est, fecha: r.fecha },
        {
          fecha: r.fecha,
          estado: r.estado,
          idUsuarioEstudiante: r.est,
          idPermiso: r.idPermiso,
        },
      );
    }
  },
};
