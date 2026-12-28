import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  fechaCadenaHoyEnZonaLaPaz,
} from '../common/utils/fecha-la-paz.util';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';

type TrimestreResumen = {
  idTrimestre: number;
  numero: number;
  fechaIni: string;
  fechaFin: string;
};

type UltimoTrimestre = {
  numero: number;
  fechaIni: string;
  fechaFin: string;
};

@Injectable()
export class PeriodoService {
  constructor(
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  async actual() {
    const gestion = anioActualEnZonaLaPaz();
    const hoy = fechaCadenaHoyEnZonaLaPaz();
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC' },
    });
    const deGestion = trimestres.filter(
      (t) => anioDeCadenaFecha(t.fechaIni) === gestion,
    );

    let elegido =
      deGestion.find((t) => hoy >= t.fechaIni && hoy <= t.fechaFin) ?? null;
    if (!elegido) {
      elegido = deGestion.find((t) => t.estado === true) ?? null;
    }

    const trimestre: TrimestreResumen | null = elegido
      ? {
          idTrimestre: elegido.idTrimestre,
          numero: elegido.numero,
          fechaIni: elegido.fechaIni,
          fechaFin: elegido.fechaFin,
        }
      : null;

    const enFechas =
      trimestre != null &&
      hoy >= trimestre.fechaIni &&
      hoy <= trimestre.fechaFin;

    let ultimoTrimestre: UltimoTrimestre | null = null;
    if (trimestre == null) {
      const cerrados = deGestion.filter((t) => t.fechaFin < hoy);
      if (cerrados.length > 0) {
        const ult = cerrados.reduce((a, b) =>
          a.fechaFin >= b.fechaFin ? a : b,
        );
        ultimoTrimestre = {
          numero: ult.numero,
          fechaIni: ult.fechaIni,
          fechaFin: ult.fechaFin,
        };
      }
    }

    return {
      gestion,
      trimestre,
      enFechas,
      ultimoTrimestre,
    };
  }
}
