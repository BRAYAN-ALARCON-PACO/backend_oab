import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccionLog } from '../common/enums/accion-log.enum';
import { LogActividad } from './entities/log-actividad.entity';

export interface RegistrarLogActividad {
  idUsuario: number;
  accion: AccionLog;
  detalle?: string | null;
}

@Injectable()
export class LogActividadService {
  constructor(
    @InjectRepository(LogActividad)
    private readonly logRepo: Repository<LogActividad>,
  ) {}

  registrar(datos: RegistrarLogActividad): void {
    const log = this.logRepo.create({
      idUsuario: datos.idUsuario,
      accion: datos.accion,
      detalle: datos.detalle?.slice(0, 2000) ?? null,
    });
    void this.logRepo.save(log).catch(() => undefined);
  }
}
