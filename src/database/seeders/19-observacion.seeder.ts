import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { TipoObservacion } from '../../comunicacion/observacion/enums/tipo-observacion.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const observacionSeeder: Seeder = {
  name: '19-observacion.seeder.ts',
  async run(manager, ctx) {
    const ref = ctx.paraleloRef('6A');
    const idMateria = ctx.materias.get('lenguaje');
    if (!idMateria) throw new Error('Materia lenguaje no encontrada');

    const idEstE1 = ctx.usuarioId('est.e1');
    const idDocLenguaje = ctx.usuarioId('doc.lenguaje');

    await findOrCreate(
      manager,
      Observacion,
      {
        idUsuarioEstudiante: idEstE1,
        fecha: FECHAS.observacion,
        tipo: TipoObservacion.FELICITACION,
      },
      {
        descripcion:
          'Participación destacada en lectura — dato de prueba del seeder',
        motivo: 'Reconocimiento académico',
        tipo: TipoObservacion.FELICITACION,
        fecha: FECHAS.observacion,
        idUsuarioEstudiante: idEstE1,
        idUsuarioDocente: idDocLenguaje,
        idMateria,
      },
    );

    const idEstE2 = ctx.usuarioId('est.e2');
    const idMateriaMat = ctx.materias.get('matematica');
    if (!idMateriaMat) throw new Error('Materia matemática no encontrada');
    const idDocMate = ctx.usuarioId('doc.matematica');

    await findOrCreate(
      manager,
      Observacion,
      {
        idUsuarioEstudiante: idEstE2,
        fecha: FECHAS.asistenciaE2Falta3,
        tipo: TipoObservacion.GRAVE,
      },
      {
        descripcion:
          'Reiteradas faltas y bajo rendimiento — dato de prueba del seeder',
        motivo: 'Seguimiento académico',
        tipo: TipoObservacion.GRAVE,
        fecha: FECHAS.asistenciaE2Falta3,
        idUsuarioEstudiante: idEstE2,
        idUsuarioDocente: idDocMate,
        idMateria: idMateriaMat,
      },
    );

    void ref;
  },
};
