import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dicta } from '../asignacion/dicta/entities/dicta.entity';
import { EvaluacionService } from '../calificacion/evaluacion/evaluacion.service';
import {
  anioDeCadenaFecha,
  fechaCadenaHoyEnZonaLaPaz,
} from '../common/utils/fecha-la-paz.util';
import { In } from 'typeorm';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../inscripcion/enums/estado-inscripcion.enum';
import { UMBRAL_CONSEJO } from './consejo.constants';
import {
  ActualizarConsejoReporteDto,
  GenerarConsejoDto,
} from './dto/consejo.dto';
import {
  consejoDetallePublico,
  consejoReportePublico,
  RELACIONES_CONSEJO_DETALLE,
  RELACIONES_CONSEJO_REPORTE,
} from './dto/consejo-publico';
import { ConsejoDetalle } from './entities/consejo-detalle.entity';
import { ConsejoReporte } from './entities/consejo-reporte.entity';

@Injectable()
export class ConsejoService {
  constructor(
    @InjectRepository(ConsejoReporte)
    private readonly reporteRepo: Repository<ConsejoReporte>,
    @InjectRepository(ConsejoDetalle)
    private readonly detalleRepo: Repository<ConsejoDetalle>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    private readonly evaluacionService: EvaluacionService,
  ) {}

  async listarReportes() {
    const reportes = await this.reporteRepo.find({
      relations: { trimestre: true },
      order: { fechaGeneracion: 'DESC', idConsejoReporte: 'DESC' },
    });
    return reportes.map((item) => consejoReportePublico(item));
  }

  async obtenerReporte(idConsejoReporte: number) {
    const reporte = await this.reporteRepo.findOne({
      where: { idConsejoReporte },
      relations: RELACIONES_CONSEJO_REPORTE,
    });
    if (!reporte) {
      throw new NotFoundException('Reporte de consejo no encontrado');
    }
    return {
      ...consejoReportePublico(reporte),
      detalles: (reporte.detalles ?? []).map((d) => consejoDetallePublico(d)),
    };
  }

  async generar(dto: GenerarConsejoDto, idUsuarioAdministrador: number) {
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre: dto.idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    if (anioDeCadenaFecha(trimestre.fechaIni) !== dto.gestion) {
      throw new BadRequestException(
        'El trimestre no pertenece a la gestión indicada',
      );
    }

    const todasInscripciones = await this.inscripcionRepo.find({
      where: { estado: EstadoInscripcion.ACTIVA },
      relations: { estudiante: { usuario: true } },
    });
    const inscripcionesGestion = todasInscripciones.filter(
      (item) => anioDeCadenaFecha(item.fecha) === dto.gestion,
    );

    const paresCurso = new Map<
      string,
      { idGrado: number; idParalelo: number }
    >();
    for (const ins of inscripcionesGestion) {
      paresCurso.set(`${ins.idGrado}:${ins.idParalelo}`, {
        idGrado: ins.idGrado,
        idParalelo: ins.idParalelo,
      });
    }

    const reporte = await this.reporteRepo.save(
      this.reporteRepo.create({
        fechaGeneracion: fechaCadenaHoyEnZonaLaPaz(),
        gestion: dto.gestion,
        visibleDocentes: true,
        idTrimestre: dto.idTrimestre,
        idUsuarioAdministrador,
        ocultoAt: null,
      }),
    );

    const filasDetalle: Partial<ConsejoDetalle>[] = [];

    for (const ins of inscripcionesGestion) {
      const detalle =
        await this.evaluacionService.detalleNotasTrimestreInscripcion(
          ins.idInscripcion,
          ins.idGrado,
          ins.idParalelo,
          dto.idTrimestre,
        );
      for (const materia of detalle.materias) {
        if (materia.notaTrimestre >= UMBRAL_CONSEJO) {
          continue;
        }
        const idDocente = await this.resolverDocenteMateria(
          ins.idGrado,
          ins.idParalelo,
          materia.idMateria,
          dto.gestion,
        );
        if (idDocente == null) {
          continue;
        }
        filasDetalle.push({
          idConsejoReporte: reporte.idConsejoReporte,
          idInscripcion: ins.idInscripcion,
          idMateria: materia.idMateria,
          promedioMateria: materia.notaTrimestre.toFixed(2),
          idUsuarioDocente: idDocente,
        });
      }
    }

    if (filasDetalle.length) {
      await this.detalleRepo.save(
        filasDetalle.map((item) => this.detalleRepo.create(item)),
      );
    }

    return this.obtenerReporte(reporte.idConsejoReporte);
  }

  async actualizarReporte(
    idConsejoReporte: number,
    dto: ActualizarConsejoReporteDto,
  ) {
    const reporte = await this.reporteRepo.findOne({
      where: { idConsejoReporte },
    });
    if (!reporte) {
      throw new NotFoundException('Reporte de consejo no encontrado');
    }
    if (dto.visibleDocentes !== undefined) {
      reporte.visibleDocentes = dto.visibleDocentes;
      reporte.ocultoAt = dto.visibleDocentes ? null : new Date();
    }
    await this.reporteRepo.save(reporte);
    return this.obtenerReporte(idConsejoReporte);
  }

  async consejoVisibleDocente(
    idUsuarioDocente: number,
    gestion: number,
    opciones?: {
      idGrado?: number;
      idParalelo?: number;
      soloAsesor?: boolean;
    },
  ) {
    const reportes = await this.reporteRepo.find({
      where: { gestion, visibleDocentes: true },
      relations: { trimestre: true },
      order: { fechaGeneracion: 'DESC' },
    });
    if (!reportes.length) {
      return { reportes: [], detalles: [] };
    }
    const idsReporte = reportes.map((r) => r.idConsejoReporte);
    const detalles = await this.detalleRepo.find({
      where: { idConsejoReporte: In(idsReporte) },
      relations: RELACIONES_CONSEJO_DETALLE,
    });

    const filtrados = detalles.filter((detalle) => {
      if (opciones?.soloAsesor) {
        if (opciones.idGrado == null || opciones.idParalelo == null) {
          return false;
        }
        return (
          detalle.inscripcion?.idGrado === opciones.idGrado &&
          detalle.inscripcion?.idParalelo === opciones.idParalelo
        );
      }
      if (detalle.idUsuarioDocente !== idUsuarioDocente) {
        return false;
      }
      if (opciones?.idGrado != null && opciones?.idParalelo != null) {
        return (
          detalle.inscripcion?.idGrado === opciones.idGrado &&
          detalle.inscripcion?.idParalelo === opciones.idParalelo
        );
      }
      return true;
    });

    return {
      reportes: reportes.map((r) => consejoReportePublico(r)),
      detalles: filtrados.map((d) => consejoDetallePublico(d)),
    };
  }

  private async resolverDocenteMateria(
    idGrado: number,
    idParalelo: number,
    idMateria: number,
    gestion: number,
  ): Promise<number | null> {
    const registros = await this.dictaRepo.find({
      where: { idGrado, idParalelo, idMateria },
    });
    const vigente = registros.find(
      (item) => anioDeCadenaFecha(item.fecha) === gestion,
    );
    return vigente?.idUsuarioDocente ?? null;
  }
}
