import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { EstadoCitacion } from '../../comunicacion/citacion/enums/estado-citacion.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const citacionSeeder: Seeder = {
  name: '23-citacion.seeder.ts',
  async run(manager, ctx) {
    const idInsE2 = ctx.inscripciones.get('est.e2');
    const idInsE3 = ctx.inscripciones.get('est.e3');
    if (!idInsE2 || !idInsE3) {
      throw new Error('Inscripciones para citación no encontradas');
    }
    const idDocMate = ctx.usuarioId('doc.matematica');
    const idDocLen = ctx.usuarioId('doc.lenguaje');

    await findOrCreate(
      manager,
      Citacion,
      {
        idInscripcion: idInsE2,
        motivo:
          'Citación automática por alerta roja — dato de prueba del seeder',
      },
      {
        objetivo: 'Reunión con tutor y estudiante por rendimiento académico',
        motivo:
          'Citación automática por alerta roja — dato de prueba del seeder',
        fechaEmision: FECHAS.citacionE2Emision,
        fechaCita: FECHAS.citacionE2Emision,
        estado: EstadoCitacion.PROGRAMADA,
        idInscripcion: idInsE2,
        idUsuarioDocente: idDocMate,
      },
    );

    await findOrCreate(
      manager,
      Citacion,
      {
        idInscripcion: idInsE3,
        motivo: 'Citación manual programada — dato de prueba del seeder',
      },
      {
        objetivo: 'Seguimiento pedagógico por rendimiento medio',
        motivo: 'Citación manual programada — dato de prueba del seeder',
        fechaEmision: FECHAS.citacionE3Emision,
        fechaCita: FECHAS.citacionE3Cita,
        estado: EstadoCitacion.PROGRAMADA,
        idInscripcion: idInsE3,
        idUsuarioDocente: idDocLen,
      },
    );
  },
};
