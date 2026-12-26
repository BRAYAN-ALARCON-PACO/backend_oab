import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { EvaluacionService } from '../calificacion/evaluacion/evaluacion.service';
import { anioDeCadenaFecha } from '../common/utils/fecha-la-paz.util';
import { Actividad } from '../calificacion/actividad/entities/actividad.entity';
import { Evaluacion } from '../calificacion/evaluacion/entities/evaluacion.entity';
import { Nivel } from '../estructura/nivel/entities/nivel.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../inscripcion/enums/estado-inscripcion.enum';
import { Grado } from '../estructura/grado/entities/grado.entity';

const UMBRAL_APROBACION = 51;

function nombreEsPrimaria(nombre: string): boolean {
  return nombre.toLowerCase().includes('primaria');
}

function nombreEsSecundaria(nombre: string): boolean {
  return nombre.toLowerCase().includes('secundaria');
}

type ResultadoPromocion = 'aprobado' | 'reprobado' | 'revision';

@Injectable()
export class GestionEscolarService {
  constructor(
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Actividad)
    private readonly actividadRepo: Repository<Actividad>,
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepo: Repository<Evaluacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    private readonly evaluacionService: EvaluacionService,
    private readonly dataSource: DataSource,
  ) {}

  async cerrarTrimestre(
    idTrimestre: number,
    opciones: { forzar?: boolean; observacion?: string },
  ) {
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    if (!trimestre.estado) {
      throw new BadRequestException('El trimestre ya está cerrado');
    }

    const gestion = anioDeCadenaFecha(trimestre.fechaIni);
    const actividades = await this.actividadRepo.find({
      where: { idTrimestre },
    });
    const pendientes: string[] = [];
    for (const act of actividades) {
      const inscripciones = await this.inscripcionRepo.find({
        where: {
          idGrado: act.idGrado,
          idParalelo: act.idParalelo,
          estado: EstadoInscripcion.ACTIVA,
        },
      });
      const vigentes = inscripciones.filter(
        (i) => anioDeCadenaFecha(i.fecha) === gestion,
      );
      for (const ins of vigentes) {
        const ev = await this.evaluacionRepo.findOne({
          where: {
            idActividad: act.idActividad,
            idInscripcion: ins.idInscripcion,
          },
        });
        if (!ev) {
          pendientes.push(
            `Actividad ${act.idActividad} — inscripción ${ins.idInscripcion}`,
          );
        }
      }
    }
    if (pendientes.length && !opciones.forzar) {
      return {
        ok: false,
        pendientes: pendientes.slice(0, 50),
        totalPendientes: pendientes.length,
      };
    }

    trimestre.estado = false;
    trimestre.observacion =
      opciones.observacion?.trim() ||
      trimestre.observacion ||
      'Cierre de trimestre';
    await this.trimestreRepo.save(trimestre);
    return { ok: true, idTrimestre, estado: trimestre.estado };
  }

  async reabrirTrimestre(idTrimestre: number, motivo: string) {
    if (!motivo?.trim()) {
      throw new BadRequestException('El motivo de reapertura es obligatorio');
    }
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    const gestion = anioDeCadenaFecha(trimestre.fechaIni);
    const otros = await this.trimestreRepo.find();
    for (const otro of otros) {
      if (
        otro.idTrimestre !== idTrimestre &&
        otro.estado &&
        anioDeCadenaFecha(otro.fechaIni) === gestion
      ) {
        otro.estado = false;
        await this.trimestreRepo.save(otro);
      }
    }
    trimestre.estado = true;
    trimestre.observacion = motivo.trim().slice(0, 2000);
    await this.trimestreRepo.save(trimestre);
    return { ok: true, idTrimestre };
  }

  assertTrimestreAbiertoParaNotas(idTrimestre: number): Promise<void> {
    return this.trimestreRepo.findOne({ where: { idTrimestre } }).then((t) => {
      if (t && !t.estado) {
        throw new BadRequestException(
          'El trimestre está cerrado; no se pueden modificar notas',
        );
      }
    });
  }

  private async resultadoPromocionAnual(
    inscripcion: Inscripcion,
    trimestres: Trimestre[],
  ): Promise<ResultadoPromocion> {
    const notasPorMateria = new Map<number, number[]>();
    const materiasVistas = new Set<number>();

    for (const tri of trimestres) {
      const detalle =
        await this.evaluacionService.detalleNotasTrimestreInscripcion(
          inscripcion.idInscripcion,
          inscripcion.idGrado,
          inscripcion.idParalelo,
          tri.idTrimestre,
        );
      for (const materia of detalle.materias) {
        const tieneActividad = materia.categorias.some((c) =>
          c.actividades.some((a) => a.nota != null),
        );
        if (!tieneActividad && materia.notaTrimestre == null) {
          continue;
        }
        materiasVistas.add(materia.idMateria);
        if (materia.notaTrimestre == null) {
          return 'revision';
        }
        const lista = notasPorMateria.get(materia.idMateria) ?? [];
        lista.push(materia.notaTrimestre);
        notasPorMateria.set(materia.idMateria, lista);
      }
    }

    if (materiasVistas.size === 0) {
      return 'revision';
    }

    for (const idMateria of materiasVistas) {
      const notas = notasPorMateria.get(idMateria);
      if (!notas?.length) {
        return 'revision';
      }
      const final =
        notas.reduce((acc, n) => acc + n, 0) / Math.max(notas.length, 1);
      if (final < UMBRAL_APROBACION) {
        return 'reprobado';
      }
    }
    return 'aprobado';
  }

  private async resolverParaleloDestino(
    idGradoDestino: number,
    nombreParaleloOrigen: string,
    idParaleloOrigen: number,
  ): Promise<number> {
    const porNombre = await this.paraleloRepo.findOne({
      where: { idGrado: idGradoDestino, nombre: nombreParaleloOrigen },
    });
    if (porNombre) {
      return porNombre.idParalelo;
    }
    const porId = await this.paraleloRepo.findOne({
      where: { idGrado: idGradoDestino, idParalelo: idParaleloOrigen },
    });
    if (porId) {
      return porId.idParalelo;
    }
    throw new BadRequestException(
      `No existe paralelo «${nombreParaleloOrigen}» en el grado destino ${idGradoDestino}`,
    );
  }

  private async gradoDestinoPromocion(
    gradoActual: Grado,
    nivelActual: Nivel,
  ): Promise<{ idGrado: number; egresa: boolean } | null> {
    if (gradoActual.numero < 6) {
      const siguiente = await this.gradoRepo.findOne({
        where: { idNivel: gradoActual.idNivel, numero: gradoActual.numero + 1 },
      });
      if (!siguiente) {
        throw new BadRequestException(
          `Falta grado ${gradoActual.numero + 1} en el nivel ${nivelActual.nombre}`,
        );
      }
      return { idGrado: siguiente.idGrado, egresa: false };
    }

    if (nombreEsPrimaria(nivelActual.nombre)) {
      const nivelSec = await this.nivelRepo.find();
      const secundaria = nivelSec.find((n) => nombreEsSecundaria(n.nombre));
      if (!secundaria) {
        throw new BadRequestException('No hay nivel secundaria configurado');
      }
      const primero = await this.gradoRepo.findOne({
        where: { idNivel: secundaria.idNivel, numero: 1 },
      });
      if (!primero) {
        throw new BadRequestException(
          'Falta primer grado de secundaria para el pase desde 6° primaria',
        );
      }
      return { idGrado: primero.idGrado, egresa: false };
    }

    if (nombreEsSecundaria(nivelActual.nombre)) {
      return null;
    }

    throw new BadRequestException(
      `Nivel «${nivelActual.nombre}» no reconocido para promoción`,
    );
  }

  async cerrarAnual(
    gestion: number,
    dryRun: boolean,
    alcance?: { idGrado?: number; idParalelo?: number },
  ) {
    const trimestres = (await this.trimestreRepo.find())
      .filter((t) => anioDeCadenaFecha(t.fechaIni) === gestion)
      .sort((a, b) => a.numero - b.numero);
    if (trimestres.length < 3) {
      throw new BadRequestException(
        'La gestión no tiene los tres trimestres configurados',
      );
    }
    if (trimestres.some((t) => t.estado)) {
      throw new BadRequestException(
        'Todos los trimestres de la gestión deben estar cerrados',
      );
    }

    let inscripciones = await this.inscripcionRepo.find({
      relations: { paralelo: true },
    });
    inscripciones = inscripciones.filter(
      (i) =>
        i.estado === EstadoInscripcion.ACTIVA &&
        anioDeCadenaFecha(i.fecha) === gestion,
    );
    if (alcance?.idGrado != null) {
      inscripciones = inscripciones.filter(
        (i) =>
          i.idGrado === alcance.idGrado &&
          (alcance.idParalelo == null || i.idParalelo === alcance.idParalelo),
      );
    }

    const resumen = {
      gestion,
      total: inscripciones.length,
      promovidos: 0,
      reprobados: 0,
      egresados: 0,
      revision: 0,
    };
    const detalle: {
      idInscripcion: number;
      resultado: ResultadoPromocion | 'egresado';
    }[] = [];

    const gestionSiguiente = gestion + 1;
    const fechaNueva = `${gestionSiguiente}-02-01`;

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      for (const ins of inscripciones) {
        const resultado = await this.resultadoPromocionAnual(ins, trimestres);
        const grado = await this.gradoRepo.findOne({
          where: { idGrado: ins.idGrado },
        });
        if (!grado) {
          throw new BadRequestException(`Grado ${ins.idGrado} no encontrado`);
        }
        const nivel = await this.nivelRepo.findOne({
          where: { idNivel: grado.idNivel },
        });
        if (!nivel) {
          throw new BadRequestException(`Nivel ${grado.idNivel} no encontrado`);
        }
        const nombreParalelo = ins.paralelo?.nombre ?? 'A';

        if (resultado === 'revision') {
          resumen.revision += 1;
          detalle.push({ idInscripcion: ins.idInscripcion, resultado });
          continue;
        }

        if (resultado === 'reprobado') {
          resumen.reprobados += 1;
          detalle.push({ idInscripcion: ins.idInscripcion, resultado });
          if (!dryRun) {
            ins.estado = EstadoInscripcion.REPROBADO;
            await runner.manager.save(ins);
            await runner.manager.save(
              runner.manager.create(Inscripcion, {
                fecha: fechaNueva,
                estado: EstadoInscripcion.ACTIVA,
                idUsuarioEstudiante: ins.idUsuarioEstudiante,
                idGrado: ins.idGrado,
                idParalelo: ins.idParalelo,
              }),
            );
          }
          continue;
        }

        const destino = await this.gradoDestinoPromocion(grado, nivel);
        if (destino === null) {
          resumen.egresados += 1;
          detalle.push({
            idInscripcion: ins.idInscripcion,
            resultado: 'egresado',
          });
          if (!dryRun) {
            ins.estado = EstadoInscripcion.EGRESADO;
            await runner.manager.save(ins);
          }
          continue;
        }

        const idParaleloDestino = await this.resolverParaleloDestino(
          destino.idGrado,
          nombreParalelo,
          ins.idParalelo,
        );

        resumen.promovidos += 1;
        detalle.push({
          idInscripcion: ins.idInscripcion,
          resultado: 'aprobado',
        });
        if (!dryRun) {
          ins.estado = EstadoInscripcion.PROMOVIDO;
          await runner.manager.save(ins);
          await runner.manager.save(
            runner.manager.create(Inscripcion, {
              fecha: fechaNueva,
              estado: EstadoInscripcion.ACTIVA,
              idUsuarioEstudiante: ins.idUsuarioEstudiante,
              idGrado: destino.idGrado,
              idParalelo: idParaleloDestino,
            }),
          );
        }
      }

      if (dryRun) {
        await runner.rollbackTransaction();
        return {
          dryRun: true,
          resumen,
          detalle: detalle.slice(0, 100),
          mensaje: 'Simulación sin cambios persistidos',
        };
      }

      await runner.commitTransaction();
      return { dryRun: false, resumen, detalle: detalle.slice(0, 100) };
    } catch (e) {
      await runner.rollbackTransaction();
      throw e;
    } finally {
      await runner.release();
    }
  }
}
