import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const alertaSeeder: Seeder = {
  name: '22-alerta.seeder.ts',
  async run(manager, ctx) {
    const idInsE2 = ctx.inscripciones.get('est.e2');
    const idInsE3 = ctx.inscripciones.get('est.e3');
    if (!idInsE2 || !idInsE3) {
      throw new Error('Inscripciones E2/E3 no encontradas');
    }

    await findOrCreate(
      manager,
      Alerta,
      { idInscripcion: idInsE2, nivel: 4 },
      {
        nivel: 4,
        fecha: FECHAS.alertaE2,
        estado: true,
        motivo:
          'Promedio crítico y faltas reiteradas — alerta roja (dato de prueba)',
        idInscripcion: idInsE2,
      },
    );

    await findOrCreate(
      manager,
      Alerta,
      { idInscripcion: idInsE3, nivel: 2 },
      {
        nivel: 2,
        fecha: FECHAS.alertaE3,
        estado: true,
        motivo: 'Rendimiento en zona de atención intermedia — dato de prueba',
        idInscripcion: idInsE3,
      },
    );
  },
};
