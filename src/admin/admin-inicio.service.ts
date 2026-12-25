import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { anioActualEnZonaLaPaz, anioDeCadenaFecha } from '../common/utils/fecha-la-paz.util';
import { Alerta } from '../comunicacion/alerta/entities/alerta.entity';
import { Permiso } from '../comunicacion/permiso/entities/permiso.entity';
import { EstadoPermiso } from '../comunicacion/permiso/enums/estado-permiso.enum';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { EstadoInformeVocacional } from '../orientacion/informe_vocacional/enums/estado-informe-vocacional.enum';
import { InformeVocacional } from '../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';

@Injectable()
export class AdminInicioService {
  constructor(
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(InformeVocacional)
    private readonly informeRepo: Repository<InformeVocacional>,
  ) {}

  async miInicio(usuario: UsuarioAutenticado) {
    const gestion = anioActualEnZonaLaPaz();
    const cargo = usuario.cargoAdministrador;

    const trimestres = await this.trimestreRepo.find({ order: { numero: 'ASC' } });
    const deGestion = trimestres.filter(
      (t) => anioDeCadenaFecha(t.fechaIni) === gestion,
    );
    const trimestreVigente = deGestion.find((t) => t.estado) ?? null;
    const permisosPendientes = await this.permisoRepo.count({
      where: { estado: EstadoPermiso.PENDIENTE },
    });
    const alertasActivas = await this.alertaRepo.count({
      where: { estado: true },
    });

    return {
      cargo,
      gestion,
      trimestreVigente: trimestreVigente
        ? {
            idTrimestre: trimestreVigente.idTrimestre,
            numero: trimestreVigente.numero,
            fechaFin: trimestreVigente.fechaFin,
          }
        : null,
      permisosPendientes,
      alertasActivas,
    };
  }
}