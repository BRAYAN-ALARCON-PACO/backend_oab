import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

const TRIMESTRES = [
  {
    numero: 1,
    fechaIni: FECHAS.trimestre1Ini,
    fechaFin: FECHAS.trimestre1Fin,
    estado: false,
    observacion: 'Primer trimestre 2026 — cerrado (seed)',
  },
  {
    numero: 2,
    fechaIni: FECHAS.trimestre2Ini,
    fechaFin: FECHAS.trimestre2Fin,
    estado: false,
    observacion: 'Segundo trimestre 2026 — cerrado (seed)',
  },
  {
    numero: 3,
    fechaIni: FECHAS.trimestre3Ini,
    fechaFin: FECHAS.trimestre3Fin,
    estado: true,
    observacion: 'Tercer trimestre 2026 — vigente (seed)',
  },
] as const;

export const trimestreSeeder: Seeder = {
  name: '11-trimestre.seeder.ts',
  async run(manager, ctx) {
    for (const tri of TRIMESTRES) {
      const guardado = await findOrCreate(
        manager,
        Trimestre,
        { numero: tri.numero },
        {
          numero: tri.numero,
          fechaIni: tri.fechaIni,
          fechaFin: tri.fechaFin,
          estado: tri.estado,
          observacion: tri.observacion,
        },
      );
      ctx.trimestres.set(tri.numero, guardado.idTrimestre);
    }
  },
};
