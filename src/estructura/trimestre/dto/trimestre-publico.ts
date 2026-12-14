import { Trimestre } from '../entities/trimestre.entity';

export function trimestrePublico(trimestre: Trimestre) {
  return {
    idTrimestre: trimestre.idTrimestre,
    fechaIni: trimestre.fechaIni,
    fechaFin: trimestre.fechaFin,
    estado: trimestre.estado,
    observacion: trimestre.observacion,
    numero: trimestre.numero,
  };
}
