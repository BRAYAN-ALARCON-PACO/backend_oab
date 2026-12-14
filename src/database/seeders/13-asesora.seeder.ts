import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const asesoraSeeder: Seeder = {
  name: '13-asesora.seeder.ts',
  async run(manager, ctx) {
    const idDocente = ctx.usuarioId('doc.orientacion');
    const asignaciones = [
      { paraleloKey: '6A' as const },
      { paraleloKey: '5A' as const },
    ];

    for (const item of asignaciones) {
      const ref = ctx.paraleloRef(item.paraleloKey);
      await findOrCreate(
        manager,
        Asesora,
        {
          idUsuarioDocente: idDocente,
          idGrado: ref.idGrado,
          idParalelo: ref.idParalelo,
          fecha: FECHAS.asesoria,
        },
        {
          idUsuarioDocente: idDocente,
          idGrado: ref.idGrado,
          idParalelo: ref.idParalelo,
          fecha: FECHAS.asesoria,
        },
      );
    }
  },
};
