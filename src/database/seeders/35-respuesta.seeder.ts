import { Respuesta } from '../../orientacion/respuesta/entities/respuesta.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

const EST_6TO = ['est.e1', 'est.e2', 'est.e3', 'est.e4', 'est.e5'] as const;

function valorPara(estKey: string, dimKey: string): number {
  if (estKey === 'est.e4' && dimKey === 'RIASEC-I') return 95;
  if (estKey === 'est.e4' && dimKey.startsWith('RIASEC-')) return 55;
  if (estKey === 'est.e1') return 70;
  if (estKey === 'est.e2') return 40;
  if (estKey === 'est.e3') return 55;
  if (estKey === 'est.e5') return 50;
  return 60;
}

export const respuestaSeeder: Seeder = {
  name: '35-respuesta.seeder.ts',
  async run(manager, ctx) {
    const preguntas = [...ctx.preguntas.entries()];

    for (const estKey of EST_6TO) {
      const idEst = ctx.usuarioId(estKey);
      const esIncompleto = estKey === 'est.e5';

      for (const [pregKey, idPregunta] of preguntas) {
        if (esIncompleto && pregKey.startsWith('HEXACO-')) {
          continue;
        }
        const dimKey = pregKey.replace(/-p\d+$/, '');
        const valor = valorPara(estKey, dimKey);

        await findOrCreate(
          manager,
          Respuesta,
          { idPregunta, idUsuarioEstudiante: idEst },
          {
            valor,
            fecha: FECHAS.respuesta,
            texto: null,
            idPregunta,
            idUsuarioEstudiante: idEst,
          },
        );
      }
    }
  },
};
