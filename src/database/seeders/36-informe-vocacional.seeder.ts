import { InformeVocacional } from '../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { EstadoInformeVocacional } from '../../orientacion/informe_vocacional/enums/estado-informe-vocacional.enum';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const informeVocacionalSeeder: Seeder = {
  name: '36-informe-vocacional.seeder.ts',
  async run(manager, ctx) {
    const idPsicologo = ctx.usuarioId('admin.psicologo');
    const idE1 = ctx.usuarioId('est.e1');
    const idE4 = ctx.usuarioId('est.e4');

    await findOrCreate(
      manager,
      InformeVocacional,
      { idUsuarioEstudiante: idE1 },
      {
        fecha: FECHAS.informeE1,
        estado: EstadoInformeVocacional.APROBADO,
        resultados: JSON.stringify({
          fuente: 'seed',
          perfilRiasec: { dominante: 'C', secundario: 'I' },
          promedioAcademico: 'alto',
          observacion: 'Perfil coherente con rendimiento — dato de prueba',
        }),
        contenido:
          'Informe vocacional aprobado para E1 — texto ficticio generado por el seeder.',
        urlPdf: null,
        idUsuarioEstudiante: idE1,
        idUsuarioAdministrador: idPsicologo,
      },
    );

    await findOrCreate(
      manager,
      InformeVocacional,
      {
        idUsuarioEstudiante: idE4,
        estado: EstadoInformeVocacional.EN_REVISION,
      },
      {
        fecha: FECHAS.informeE4,
        estado: EstadoInformeVocacional.EN_REVISION,
        resultados: JSON.stringify({
          fuente: 'seed',
          perfilRiasec: { dominante: 'I', secundario: 'A' },
          promedioAcademico: 'bajo en ciencias naturales',
          observacion: 'Contraste intereses–notas en CN — dato de prueba',
        }),
        contenido:
          'Borrador de informe vocacional E4 — pendiente de revisión por psicólogo.',
        urlPdf: null,
        idUsuarioEstudiante: idE4,
        idUsuarioAdministrador: idPsicologo,
      },
    );
  },
};
