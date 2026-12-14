import { Permiso } from '../../comunicacion/permiso/entities/permiso.entity';
import { EstadoPermiso } from '../../comunicacion/permiso/enums/estado-permiso.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

const PERMISOS = [
  {
    key: 'perm-e6-aprobado',
    tutorKey: 'tut.5',
    adminKey: 'admin.secretaria',
    motivo: 'Permiso por participación en evento escolar — datos de prueba',
    urlEvidencia: 'https://ejemplo.local/seed/permiso-e6.pdf',
    fechaInicio: FECHAS.permisoE6Ini,
    fechaFin: FECHAS.permisoE6Fin,
    estado: EstadoPermiso.APROBADO,
  },
  {
    key: 'perm-e7-pendiente',
    tutorKey: 'tut.6',
    adminKey: null,
    motivo: 'Permiso médico pendiente de revisión — datos de prueba',
    urlEvidencia: 'https://ejemplo.local/seed/permiso-e7-pend.pdf',
    fechaInicio: FECHAS.permisoE7PendIni,
    fechaFin: FECHAS.permisoE7PendFin,
    estado: EstadoPermiso.PENDIENTE,
  },
  {
    key: 'perm-e7-rechazado',
    tutorKey: 'tut.6',
    adminKey: 'admin.director',
    motivo: 'Permiso rechazado por documentación incompleta — datos de prueba',
    urlEvidencia: 'https://ejemplo.local/seed/permiso-e7-rech.pdf',
    fechaInicio: FECHAS.permisoE7RechIni,
    fechaFin: FECHAS.permisoE7RechFin,
    estado: EstadoPermiso.RECHAZADO,
  },
] as const;

export const permisoSeeder: Seeder = {
  name: '17-permiso.seeder.ts',
  async run(manager, ctx) {
    for (const p of PERMISOS) {
      const idTutor = ctx.usuarioId(p.tutorKey);
      const idAdmin = p.adminKey ? ctx.usuarioId(p.adminKey) : null;
      const guardado = await findOrCreate(
        manager,
        Permiso,
        {
          motivo: p.motivo,
          idUsuarioTutor: idTutor,
          fechaInicio: p.fechaInicio,
          fechaFin: p.fechaFin,
        },
        {
          motivo: p.motivo,
          urlEvidencia: p.urlEvidencia,
          fechaInicio: p.fechaInicio,
          fechaFin: p.fechaFin,
          estado: p.estado,
          idUsuarioTutor: idTutor,
          idUsuarioAdministrador: idAdmin,
        },
      );
      ctx.permisos.set(p.key, guardado.idPermiso);
    }
  },
};
