import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import {
  fechaCadenaHoyEnZonaLaPaz,
  anioActualEnZonaLaPaz,
} from '../../common/utils/fecha-la-paz.util';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import {
  NOTIFICACION_EVENTOS,
  type AlertaGeneradaPayload,
} from '../../aviso/notificacion/notificacion.events';
import { Alerta } from './entities/alerta.entity';

export const MOTIVO_AUTO_PREFIJO = 'Seguimiento semanal: ';

@Injectable()
export class AlertaGeneracionAutomaticaService {
  private readonly logger = new Logger(AlertaGeneracionAutomaticaService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly evaluacionService: EvaluacionService,
    private readonly eventEmitter: EventEmitter2,
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  @Cron('0 18 * * 5', { timeZone: 'America/La_Paz' })
  async cronSemanal() {
    try {
      await this.generar();
    } catch (err) {
      this.logger.warn(`cronSemanal: ${err}`);
    }
  }

  async generar(): Promise<{ procesadas: number; creadas: number }> {
    const hoy = fechaCadenaHoyEnZonaLaPaz();
    const gestion = anioActualEnZonaLaPaz();
    const trimestres = await this.trimestreRepo.find({ where: { estado: true } });
    const trimestreVigente = trimestres.find(
      (t) => t.fechaIni <= hoy && hoy <= t.fechaFin,
    );
    if (!trimestreVigente) {
      return { procesadas: 0, creadas: 0 };
    }

    const umbralCritico = Number(
      this.config.get('ALERTA_UMBRAL_CRITICO') ?? 45,
    );
    const topePrecaucion = Number(
      this.config.get('ALERTA_TOPE_PRECAUCION') ?? 51,
    );

    const inscripciones = await this.inscripcionRepo.find({
      where: { estado: EstadoInscripcion.ACTIVA },
    });
    const vigentes = inscripciones.filter((i) =>
      String(i.fecha).startsWith(`${gestion}-`),
    );

    let creadas = 0;
    for (const ins of vigentes) {
      const resumen = await this.evaluacionService.resumenNotasInscripcionTrimestre(
        ins.idInscripcion,
        ins.idGrado,
        ins.idParalelo,
        trimestreVigente.idTrimestre,
      );
      const promedio = resumen.promedioGeneral;
      if (promedio == null) continue;

      const nivel = this.clasificarNivel(
        promedio,
        umbralCritico,
        topePrecaucion,
      );
      if (nivel == null) continue;

      const motivo = `${MOTIVO_AUTO_PREFIJO}Promedio trimestral ${promedio.toFixed(1)} (gestión ${gestion})`;
      const existente = await this.alertaRepo.findOne({
        where: {
          idInscripcion: ins.idInscripcion,
          estado: true,
        },
        order: { idAlerta: 'DESC' },
      });
      if (
        existente &&
        !existente.motivo.startsWith(MOTIVO_AUTO_PREFIJO)
      ) {
        continue;
      }

      let alerta: Alerta;
      if (existente?.motivo.startsWith(MOTIVO_AUTO_PREFIJO)) {
        existente.nivel = nivel;
        existente.motivo = motivo;
        existente.fecha = hoy;
        alerta = await this.alertaRepo.save(existente);
      } else {
        alerta = await this.alertaRepo.save(
          this.alertaRepo.create({
            nivel,
            fecha: hoy,
            estado: true,
            motivo,
            idInscripcion: ins.idInscripcion,
          }),
        );
        creadas += 1;
      }

      if (alerta.fecha === hoy) {
        this.eventEmitter.emit(NOTIFICACION_EVENTOS.ALERTA_GENERADA, {
          idAlerta: alerta.idAlerta,
          idInscripcion: ins.idInscripcion,
          motivo,
        } satisfies AlertaGeneradaPayload);
      }
    }

    return { procesadas: vigentes.length, creadas };
  }

  private clasificarNivel(
    promedio: number,
    umbralCritico: number,
    topePrecaucion: number,
  ): number | null {
    if (promedio < umbralCritico) return 4;
    if (promedio < topePrecaucion) return 3;
    return null;
  }
}