import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

const ESTUDIANTES_CURSO: Array<{ key: string; paraleloKey: '6A' | '5A' }> = [
  { key: 'est.e1', paraleloKey: '6A' },
  { key: 'est.e2', paraleloKey: '6A' },
  { key: 'est.e3', paraleloKey: '6A' },
  { key: 'est.e4', paraleloKey: '6A' },
  { key: 'est.e5', paraleloKey: '6A' },
  { key: 'est.e6', paraleloKey: '5A' },
  { key: 'est.e7', paraleloKey: '5A' },
  { key: 'est.e8', paraleloKey: '5A' },
  { key: 'est.e9', paraleloKey: '6A' },
];

export const inscripcionSeeder: Seeder = {
  name: '15-inscripcion.seeder.ts',
  async run(manager, ctx) {
    for (const item of ESTUDIANTES_CURSO) {
      const idEst = ctx.usuarioId(item.key);
      const ref = ctx.paraleloRef(item.paraleloKey);
      const guardado = await findOrCreate(
        manager,
        Inscripcion,
        {
          idUsuarioEstudiante: idEst,
          estado: EstadoInscripcion.ACTIVA,
        },
        {
          fecha: FECHAS.inscripcion,
          estado: EstadoInscripcion.ACTIVA,
          idUsuarioEstudiante: idEst,
          idGrado: ref.idGrado,
          idParalelo: ref.idParalelo,
        },
      );
      ctx.inscripciones.set(item.key, guardado.idInscripcion);
    }
  },
};
