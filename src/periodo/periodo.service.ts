import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  fechaCadenaHoyEnZonaLaPaz,
} from '../common/utils/fecha-la-paz.util';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';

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

    return {
      gestion,
      trimestre: elegido
        ? {
            idTrimestre: elegido.idTrimestre,
            numero: elegido.numero,
            fechaIni: elegido.fechaIni,
            fechaFin: elegido.fechaFin,
          }
        : null,
    };
  }
}
