import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { resolverGestionConsultada } from '../common/utils/gestion.util';
import { anioDeCadenaFecha } from '../common/utils/fecha-la-paz.util';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Nivel } from '../estructura/nivel/entities/nivel.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';

@Injectable()
export class AdminContextService {
  constructor(
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  async miContexto(gestionParam?: number) {
    const gestionConsultada = resolverGestionConsultada(gestionParam);
    const niveles = await this.nivelRepo.find({
      where: { activo: true },
      order: { idNivel: 'ASC' },
    });
    const grados = await this.gradoRepo.find({
      where: { activo: true },
      order: { idNivel: 'ASC', numero: 'ASC' },
    });
    const paralelos = await this.paraleloRepo.find({
      where: { activo: true },
      order: { idGrado: 'ASC', idParalelo: 'ASC' },
    });
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC' },
    });
    const trimestresGestion = trimestres.filter(
      (t) => anioDeCadenaFecha(t.fechaIni) === gestionConsultada,
    );

    const gestionesSet = new Set<number>();
    for (const t of trimestres) {
      gestionesSet.add(anioDeCadenaFecha(t.fechaIni));
    }
    gestionesSet.add(gestionConsultada);
    const gestionesDisponibles = [...gestionesSet].sort((a, b) => b - a);

    return {
      gestionConsultada,
      gestionesDisponibles,
      niveles: niveles.map((n) => ({
        idNivel: n.idNivel,
        nombre: n.nombre,
        turno: n.turno,
        grados: grados
          .filter((g) => g.idNivel === n.idNivel)
          .map((g) => ({
            idGrado: g.idGrado,
            nombre: g.nombre,
            numero: g.numero,
            paralelos: paralelos
              .filter((p) => p.idGrado === g.idGrado)
              .map((p) => ({
                idGrado: p.idGrado,
                idParalelo: p.idParalelo,
                nombre: p.nombre,
              })),
          })),
      })),
      trimestresGestion: trimestresGestion.map((t) => ({
        idTrimestre: t.idTrimestre,
        numero: t.numero,
        fechaIni: t.fechaIni,
        fechaFin: t.fechaFin,
        estado: t.estado,
        observacion: t.observacion,
      })),
    };
  }
}
