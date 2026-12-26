import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron } from '@nestjs/schedule';
import { In, Repository } from 'typeorm';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import type { DetalleNotasTrimestre } from '../../calificacion/evaluacion/dto/evaluacion-tutor-publico';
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

type ClaveParalelo = `${number}:${number}`;

type CandidatoAlerta = {
  inscripcion: Inscripcion;
  nivel: number;
  promedio: number;
};

type ActividadPeor = {
  materia: string;
  descripcion: string;
  nota: number | null;
  puntajeMax: number;
  fecha: string;
};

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
    const trimestreVigente = await this.resolverTrimestreVigente(hoy);
    if (!trimestreVigente) {
      return { procesadas: 0, creadas: 0 };
    }

    const umbralCritico = Number(
      this.config.get('ALERTA_UMBRAL_CRITICO') ?? 40,
    );
    const margenPrecaucion = Number(
      this.config.get('ALERTA_MARGEN_PRECAUCION') ?? 10,
    );
    const topePrecaucion = Number(
      this.config.get('ALERTA_TOPE_PRECAUCION') ?? 4,
    );
    const topeBand = umbralCritico + margenPrecaucion;

    const vigentes = await this.inscripcionRepo.find({
      where: { estado: EstadoInscripcion.ACTIVA },
    });
    const inscripcionesGestion = vigentes.filter((i) =>
      String(i.fecha).startsWith(`${gestion}-`),
    );

    const porParalelo = new Map<ClaveParalelo, Inscripcion[]>();
    for (const ins of inscripcionesGestion) {
      const clave = `${ins.idGrado}:${ins.idParalelo}`;
      const lista = porParalelo.get(clave) ?? [];
      lista.push(ins);
      porParalelo.set(clave, lista);
    }

    let creadas = 0;
    let procesadas = 0;

    for (const lista of porParalelo.values()) {
      if (!lista.length) continue;
      const { idGrado, idParalelo } = lista[0];
      const candidatos: CandidatoAlerta[] = [];
      const enBandaTres: { ins: Inscripcion; promedio: number }[] = [];

      for (const ins of lista) {
        procesadas += 1;
        const resumen =
          await this.evaluacionService.resumenNotasInscripcionTrimestre(
            ins.idInscripcion,
            idGrado,
            idParalelo,
            trimestreVigente.idTrimestre,
          );
        const promedio = resumen.promedioGeneral;
        if (promedio == null) continue;

        if (promedio <= umbralCritico) {
          candidatos.push({ inscripcion: ins, nivel: 4, promedio });
        } else if (promedio > umbralCritico && promedio <= topeBand) {
          enBandaTres.push({ ins, promedio });
        }
      }

      enBandaTres.sort((a, b) => {
        if (a.promedio !== b.promedio) return a.promedio - b.promedio;
        return a.ins.idInscripcion - b.ins.idInscripcion;
      });
      for (const item of enBandaTres.slice(0, topePrecaucion)) {
        candidatos.push({
          inscripcion: item.ins,
          nivel: 3,
          promedio: item.promedio,
        });
      }

      if (!candidatos.length) continue;

      const ids = candidatos.map((c) => c.inscripcion.idInscripcion);
      const alertasActivas = await this.alertaRepo.find({
        where: { idInscripcion: In(ids), estado: true },
        order: { idAlerta: 'DESC' },
      });
      const autoPorInscripcion = new Map<number, Alerta>();
      for (const alerta of alertasActivas) {
        if (!alerta.motivo.startsWith(MOTIVO_AUTO_PREFIJO)) continue;
        if (!autoPorInscripcion.has(alerta.idInscripcion)) {
          autoPorInscripcion.set(alerta.idInscripcion, alerta);
        }
      }

      for (const candidato of candidatos) {
        const ins = candidato.inscripcion;
        const existente = autoPorInscripcion.get(ins.idInscripcion);
        if (existente?.fecha === hoy) {
          continue;
        }

        const detalle =
          await this.evaluacionService.detalleNotasTrimestreInscripcion(
            ins.idInscripcion,
            idGrado,
            idParalelo,
            trimestreVigente.idTrimestre,
          );
        const motivo = this.armarMotivoAutomatico(
          candidato.promedio,
          detalle,
          hoy,
        );

        let alerta: Alerta;
        if (existente) {
          existente.nivel = candidato.nivel;
          existente.motivo = motivo;
          existente.fecha = hoy;
          alerta = await this.alertaRepo.save(existente);
        } else {
          alerta = await this.alertaRepo.save(
            this.alertaRepo.create({
              nivel: candidato.nivel,
              fecha: hoy,
              estado: true,
              motivo,
              idInscripcion: ins.idInscripcion,
            }),
          );
          creadas += 1;
        }

        this.eventEmitter.emit(NOTIFICACION_EVENTOS.ALERTA_GENERADA, {
          idAlerta: alerta.idAlerta,
          idInscripcion: ins.idInscripcion,
          motivo,
        } satisfies AlertaGeneradaPayload);
      }
    }

    return { procesadas, creadas };
  }

  private async resolverTrimestreVigente(
    hoy: string,
  ): Promise<Trimestre | undefined> {
    const trimestres = await this.trimestreRepo.find({
      where: { estado: true },
    });
    return trimestres.find((t) => t.fechaIni <= hoy && hoy <= t.fechaFin);
  }

  private armarMotivoAutomatico(
    promedio: number,
    detalle: DetalleNotasTrimestre,
    hoy: string,
  ): string {
    const limiteSemana = this.restarDiasCadena(hoy, 7);
    const partes: string[] = [
      MOTIVO_AUTO_PREFIJO,
      `Promedio del trimestre: ${promedio.toFixed(1)}.`,
    ];

    const actividades = this.peoresActividades(detalle, 5);
    for (const act of actividades) {
      const sufijoSemana =
        act.fecha >= limiteSemana && act.fecha <= hoy ? ' (última semana)' : '';
      const notaTxt =
        act.nota === 0
          ? 'no realizó'
          : act.nota != null
            ? `${act.nota}/${act.puntajeMax}`
            : 'sin nota';
      partes.push(
        ` ${act.materia} — ${act.descripcion}: ${notaTxt}${sufijoSemana}.`,
      );
    }

    return partes.join('').trim();
  }

  private peoresActividades(
    detalle: DetalleNotasTrimestre,
    limite: number,
  ): ActividadPeor[] {
    const todas: ActividadPeor[] = [];
    for (const materia of detalle.materias) {
      for (const cat of materia.categorias) {
        for (const act of cat.actividades) {
          if (act.nota == null) continue;
          todas.push({
            materia: materia.nombre,
            descripcion: act.descripcion,
            nota: act.nota,
            puntajeMax: act.puntajeMax,
            fecha: act.fecha,
          });
        }
      }
    }
    todas.sort((a, b) => {
      const ratioA =
        a.puntajeMax > 0 ? (a.nota ?? 0) / a.puntajeMax : Number.MAX_VALUE;
      const ratioB =
        b.puntajeMax > 0 ? (b.nota ?? 0) / b.puntajeMax : Number.MAX_VALUE;
      if (ratioA !== ratioB) return ratioA - ratioB;
      return a.descripcion.localeCompare(b.descripcion, 'es');
    });
    return todas.slice(0, limite);
  }

  private restarDiasCadena(fecha: string, dias: number): string {
    const [y, m, d] = fecha.split('-').map(Number);
    const utc = Date.UTC(y, m - 1, d);
    const anterior = new Date(utc - dias * 86_400_000);
    const yy = anterior.getUTCFullYear();
    const mm = String(anterior.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(anterior.getUTCDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }
}
