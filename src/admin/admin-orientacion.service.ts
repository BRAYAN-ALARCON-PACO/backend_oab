import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Dicta } from '../asignacion/dicta/entities/dicta.entity';
import { CrearCitacionDto } from '../comunicacion/citacion/dto/citacion.dto';
import { CitacionService } from '../comunicacion/citacion/citacion.service';
import { Citacion } from '../comunicacion/citacion/entities/citacion.entity';
import { anioDeCadenaFecha } from '../common/utils/fecha-la-paz.util';
import { resolverGestionConsultada } from '../common/utils/gestion.util';
import { listarInscripcionesParaleloGestion } from '../common/utils/inscripcion-vigente.util';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { EstadoInformeVocacional } from '../orientacion/informe_vocacional/enums/estado-informe-vocacional.enum';
import { InformeVocacional } from '../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { OrientacionEstudianteService } from '../orientacion/orientacion-estudiante.service';

export type EstadoTestOrientacion = 'COMPLETO' | 'PARCIAL' | 'SIN_INICIAR';

const REL_INSCRIPCION_PANEL = {
  estudiante: { usuario: true },
  paralelo: true,
} as const;

@Injectable()
export class AdminOrientacionService {
  constructor(
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(InformeVocacional)
    private readonly informeRepo: Repository<InformeVocacional>,
    @InjectRepository(Citacion)
    private readonly citacionRepo: Repository<Citacion>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    private readonly orientacionEstudianteService: OrientacionEstudianteService,
    private readonly citacionService: CitacionService,
  ) {}

  async panelSextoSecundaria(gestionParam?: number) {
    const gestion = resolverGestionConsultada(gestionParam);
    const { idGrado, etiquetaGrado } =
      await this.resolverGradoSextoSecundaria();
    const paralelos = await this.paraleloRepo.find({
      where: { idGrado, activo: true },
      order: { idParalelo: 'ASC' },
    });

    const inscripciones: Inscripcion[] = [];
    for (const p of paralelos) {
      const lista = await listarInscripcionesParaleloGestion(
        this.inscripcionRepo,
        idGrado,
        p.idParalelo,
        gestion,
        REL_INSCRIPCION_PANEL,
      );
      inscripciones.push(...lista);
    }

    const idsUsuario = inscripciones.map((i) => i.idUsuarioEstudiante);
    const informes = idsUsuario.length
      ? await this.informeRepo.find({
          where: { idUsuarioEstudiante: In(idsUsuario) },
          order: { fecha: 'DESC', idInforme: 'DESC' },
        })
      : [];
    const informePorEstudiante = new Map<number, InformeVocacional>();
    for (const inf of informes) {
      if (!informePorEstudiante.has(inf.idUsuarioEstudiante)) {
        informePorEstudiante.set(inf.idUsuarioEstudiante, inf);
      }
    }

    const estudiantes = await Promise.all(
      inscripciones.map(async (ins) => {
        const u = ins.estudiante?.usuario;
        const nombre = u
          ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(' ')
          : '';
        const resultados = await this.orientacionEstudianteService
          .resultados(ins.idUsuarioEstudiante)
          .catch(() => null);

        const progreso = resultados?.progreso ?? [];
        const totalItems = progreso.reduce((a, p) => a + p.total, 0);
        const respondidas = progreso.reduce((a, p) => a + p.respondidas, 0);
        const estadoTest = this.estadoDesdeProgreso(
          progreso,
          totalItems,
          respondidas,
        );
        const informe = informePorEstudiante.get(ins.idUsuarioEstudiante);

        return {
          idInscripcion: ins.idInscripcion,
          idUsuarioEstudiante: ins.idUsuarioEstudiante,
          nombre,
          rude: ins.estudiante?.rude ?? '',
          paralelo: ins.paralelo?.nombre ?? '',
          idParalelo: ins.idParalelo,
          estadoTest,
          progresoGeneral:
            totalItems > 0
              ? Math.round((respondidas / totalItems) * 1000) / 10
              : 0,
          progreso,
          dimensiones: resultados?.dimensiones ?? [],
          materias: resultados?.materias ?? [],
          carreras: resultados?.carreras ?? [],
          informe: informe
            ? {
                idInforme: informe.idInforme,
                estado: informe.estado,
                fecha: informe.fecha,
              }
            : null,
        };
      }),
    );

    estudiantes.sort((a, b) => {
      const cmpPar = a.paralelo.localeCompare(b.paralelo);
      if (cmpPar !== 0) return cmpPar;
      return a.nombre.localeCompare(b.nombre, 'es');
    });

    const completaron = estudiantes.filter(
      (e) => e.estadoTest === 'COMPLETO',
    ).length;
    const pendientes = estudiantes.length - completaron;

    return {
      gestion,
      idGrado,
      etiquetaGrado,
      paralelos: paralelos.map((p) => ({
        idParalelo: p.idParalelo,
        nombre: p.nombre,
      })),
      resumen: {
        total: estudiantes.length,
        completaron,
        pendientes,
        parciales: estudiantes.filter((e) => e.estadoTest === 'PARCIAL').length,
        sinIniciar: estudiantes.filter((e) => e.estadoTest === 'SIN_INICIAR')
          .length,
        informesEnRevision: estudiantes.filter(
          (e) => e.informe?.estado === EstadoInformeVocacional.EN_REVISION,
        ).length,
      },
      estudiantes,
    };
  }

  async listarCitacionesSexto(gestionParam?: number) {
    const panel = await this.panelSextoSecundaria(gestionParam);
    const idsInscripcion = new Set(
      panel.estudiantes.map((e) => e.idInscripcion),
    );
    if (idsInscripcion.size === 0) {
      return { gestion: panel.gestion, citaciones: [] as const };
    }

    const citaciones = await this.citacionRepo.find({
      where: { idInscripcion: In([...idsInscripcion]) },
      relations: {
        inscripcion: { estudiante: { usuario: true }, paralelo: true },
        emisor: true,
      },
      order: { fechaCita: 'DESC', idCitacion: 'DESC' },
    });

    return {
      gestion: panel.gestion,
      citaciones: citaciones.map((c) => {
        const u = c.inscripcion?.estudiante?.usuario;
        const nombreEst = u
          ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(' ')
          : '';
        const ud = c.emisor;
        const nombreDocente = ud
          ? [ud.paterno, ud.materno, ud.nombre].filter(Boolean).join(' ')
          : '';
        return {
          idCitacion: c.idCitacion,
          objetivo: c.objetivo,
          motivo: c.motivo,
          fechaEmision: c.fechaEmision,
          fechaCita: c.fechaCita,
          estado: c.estado,
          idInscripcion: c.idInscripcion,
          nombreEstudiante: nombreEst,
          paralelo: c.inscripcion?.paralelo?.nombre ?? '',
          docenteCitador: nombreDocente,
        };
      }),
    };
  }

  async crearCitacionSexto(dto: CrearCitacionDto, usuario: UsuarioAutenticado) {
    await this.assertInscripcionSextoSecundaria(dto.idInscripcion);
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion: dto.idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    const idUsuarioDocente =
      dto.idUsuarioDocente ??
      (await this.resolverDocenteParaCitacion(
        inscripcion.idGrado,
        inscripcion.idParalelo,
        anioDeCadenaFecha(inscripcion.fecha),
      ));
    return this.citacionService.crear({ ...dto, idUsuarioDocente }, usuario);
  }

  private estadoDesdeProgreso(
    progreso: Array<{ porcentaje: number; respondidas: number }>,
    totalItems: number,
    respondidas: number,
  ): EstadoTestOrientacion {
    if (totalItems === 0) return 'SIN_INICIAR';
    if (respondidas === 0) return 'SIN_INICIAR';
    const todosCompletos =
      progreso.length > 0 && progreso.every((p) => p.porcentaje >= 100);
    if (todosCompletos && respondidas >= totalItems) return 'COMPLETO';
    return 'PARCIAL';
  }

  private async resolverGradoSextoSecundaria(): Promise<{
    idGrado: number;
    etiquetaGrado: string;
  }> {
    const grados = await this.gradoRepo.find({
      where: { activo: true, numero: 6 },
      relations: { nivel: true },
    });
    const grado = grados.find((g) =>
      (g.nivel?.nombre ?? '').toLowerCase().includes('secundaria'),
    );
    if (!grado) {
      throw new NotFoundException(
        'No se encontró el grado sexto de secundaria en la estructura escolar',
      );
    }
    return {
      idGrado: grado.idGrado,
      etiquetaGrado: grado.nombre,
    };
  }

  private async assertInscripcionSextoSecundaria(
    idInscripcion: number,
  ): Promise<void> {
    const { idGrado } = await this.resolverGradoSextoSecundaria();
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    if (inscripcion.idGrado !== idGrado) {
      throw new BadRequestException(
        'Solo se pueden citar estudiantes de sexto de secundaria',
      );
    }
  }

  private async resolverDocenteParaCitacion(
    idGrado: number,
    idParalelo: number,
    gestion: number,
  ): Promise<number> {
    const dictas = await this.dictaRepo.find({
      where: { idGrado, idParalelo },
      order: { idUsuarioDocente: 'ASC' },
    });
    const dicta = dictas.find((d) => anioDeCadenaFecha(d.fecha) === gestion);
    if (dicta) {
      return dicta.idUsuarioDocente;
    }
    const fallback = dictas[0];
    if (fallback) {
      return fallback.idUsuarioDocente;
    }
    throw new BadRequestException(
      'No hay docente asignado a este curso para registrar la citación. Contacte a secretaría.',
    );
  }
}
