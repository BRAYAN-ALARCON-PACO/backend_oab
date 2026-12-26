import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { AccionLog } from '../../common/enums/accion-log.enum';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICACION_EVENTOS,
  type AsistenciaFaltaPayload,
} from '../../aviso/notificacion/notificacion.events';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { EstadoPermiso } from '../permiso/enums/estado-permiso.enum';
import { Permiso } from '../permiso/entities/permiso.entity';
import {
  ActualizarAsistenciaDto,
  CrearAsistenciaDto,
} from './dto/asistencia.dto';
import {
  asistenciaPublico,
  RELACIONES_ASISTENCIA,
} from './dto/asistencia-publico';
import {
  itemAsistenciaTutor,
  RELACIONES_ASISTENCIA_TUTOR,
  type AsistenciaTutorPublico,
  type TrimestreAsistenciaTutor,
} from './dto/asistencia-tutor-publico';
import { Asistencia } from './entities/asistencia.entity';
import { EstadoAsistencia } from './enums/estado-asistencia.enum';
import {
  filtrarRegistrosEnRango,
  periodoGestionDesdeTrimestres,
} from './utils/asistencia-gestion.util';
import { calcularResumenAsistencia } from './utils/asistencia-resumen.util';

@Injectable()
export class AsistenciaService {
  private readonly mensajeRecursoNoEncontrado = 'Recurso no encontrado';

  constructor(
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly supervisaService: SupervisaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly logActividad: LogActividadService,
  ) {}

  private emitAsistenciaFalta(
    idAsistencia: number,
    idUsuarioEstudiante: number,
    fecha: string,
  ) {
    this.eventEmitter.emit(NOTIFICACION_EVENTOS.ASISTENCIA_FALTA, {
      idAsistencia,
      idUsuarioEstudiante,
      fecha,
    } satisfies AsistenciaFaltaPayload);
  }

  async crear(dto: CrearAsistenciaDto, usuario?: UsuarioAutenticado) {
    if (
      usuario?.rol === NombreRol.DOCENTE &&
      dto.estado === EstadoAsistencia.PERMISO
    ) {
      throw new ForbiddenException(
        'Solo un administrador puede registrar asistencia con estado PERMISO',
      );
    }
    if (usuario?.rol === NombreRol.DOCENTE) {
      await this.assertDocenteDictaEstudiante(
        usuario.idUsuario,
        dto.idUsuarioEstudiante,
      );
    }
    await this.assertEstudiante(dto.idUsuarioEstudiante);
    const idPermiso = await this.resolverIdPermiso(
      dto.estado,
      dto.idPermiso,
      dto.idUsuarioEstudiante,
      dto.fecha,
    );

    const existente = await this.asistenciaRepo.findOne({
      where: {
        idUsuarioEstudiante: dto.idUsuarioEstudiante,
        fecha: dto.fecha,
      },
    });
    if (existente) {
      return this.actualizar(existente.idAsistencia, dto, usuario);
    }

    const guardado = await this.asistenciaRepo.save(
      this.asistenciaRepo.create({
        fecha: dto.fecha,
        estado: dto.estado,
        idUsuarioEstudiante: dto.idUsuarioEstudiante,
        idPermiso,
      }),
    );
    if (dto.estado === EstadoAsistencia.FALTA) {
      this.emitAsistenciaFalta(
        guardado.idAsistencia,
        dto.idUsuarioEstudiante,
        dto.fecha,
      );
    }
    if (usuario) {
      this.logActividad.registrar({
        idUsuario: usuario.idUsuario,
        accion: AccionLog.ACTUALIZACION,
        entidad: 'asistencia',
        idEntidad: guardado.idAsistencia,
        detalle: `Asistencia ${dto.estado} estudiante ${dto.idUsuarioEstudiante} ${dto.fecha}`,
      });
    }
    return this.obtener(guardado.idAsistencia);
  }

  async listar() {
    const registros = await this.asistenciaRepo.find({
      relations: RELACIONES_ASISTENCIA,
      order: { fecha: 'DESC', idAsistencia: 'DESC' },
    });
    return registros.map((item) => asistenciaPublico(item));
  }

  async asistenciaTutorPorEstudiante(
    idUsuarioEstudiante: number,
    mes?: string,
    estadoFiltro?: EstadoAsistencia,
  ): Promise<AsistenciaTutorPublico> {
    if (mes !== undefined && !/^\d{4}-\d{2}$/.test(mes)) {
      throw new BadRequestException('El filtro mes debe tener formato YYYY-MM');
    }
    if (
      estadoFiltro !== undefined &&
      !Object.values(EstadoAsistencia).includes(estadoFiltro)
    ) {
      throw new BadRequestException('Estado de asistencia no válido');
    }

    const anioVigente = anioActualEnZonaLaPaz();
    const registros = await this.asistenciaRepo.find({
      where: { idUsuarioEstudiante },
      relations: RELACIONES_ASISTENCIA_TUTOR,
      order: { fecha: 'DESC', idAsistencia: 'DESC' },
    });

    let delAnio = registros.filter(
      (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
    );
    if (mes) {
      delAnio = delAnio.filter((item) => item.fecha.startsWith(mes));
    }
    if (estadoFiltro) {
      delAnio = delAnio.filter((item) => item.estado === estadoFiltro);
    }

    const itemsNormalizados = registros.map((item) =>
      itemAsistenciaTutor(item),
    );

    const trimestres = await this.listarTrimestresGestionActual(anioVigente);
    const periodoGestion = periodoGestionDesdeTrimestres(trimestres);

    const itemsGestion = periodoGestion
      ? filtrarRegistrosEnRango(
          itemsNormalizados,
          periodoGestion.fechaIni,
          periodoGestion.fechaFin,
        )
      : itemsNormalizados.filter(
          (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
        );

    const resumen = calcularResumenAsistencia(itemsGestion);

    return {
      resumen,
      items: delAnio.map((item) => itemAsistenciaTutor(item)),
      itemsGestion,
      trimestres,
      periodoGestion,
    };
  }

  private async listarTrimestresGestionActual(
    anioVigente: number,
  ): Promise<TrimestreAsistenciaTutor[]> {
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC' },
    });
    return trimestres
      .filter((item) => anioDeCadenaFecha(item.fechaIni) === anioVigente)
      .map((item) => ({
        idTrimestre: item.idTrimestre,
        numero: item.numero,
        fechaIni: item.fechaIni,
        fechaFin: item.fechaFin,
      }));
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ) {
    await this.assertEstudiante(idUsuarioEstudiante);
    await this.assertLecturaPorEstudiante(idUsuarioEstudiante, usuario);
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  async listarPorFecha(fecha: string) {
    return this.listarFiltrado({ fecha });
  }

  async obtener(idAsistencia: number, usuario?: UsuarioAutenticado) {
    const asistencia = await this.buscar(idAsistencia);
    await this.assertLecturaPorEstudiante(
      asistencia.idUsuarioEstudiante,
      usuario,
    );
    return asistenciaPublico(asistencia);
  }

  async actualizar(
    idAsistencia: number,
    dto: ActualizarAsistenciaDto,
    usuario?: UsuarioAutenticado,
  ) {
    const asistencia = await this.asistenciaRepo.findOne({
      where: { idAsistencia },
    });
    if (!asistencia) {
      throw new NotFoundException('Asistencia no encontrada');
    }
    if (usuario?.rol === NombreRol.DOCENTE) {
      await this.assertDocenteDictaEstudiante(
        usuario.idUsuario,
        asistencia.idUsuarioEstudiante,
      );
    }

    const fecha = dto.fecha ?? asistencia.fecha;
    const estado = dto.estado ?? asistencia.estado;
    const estadoAnterior = asistencia.estado;
    if (
      usuario?.rol === NombreRol.DOCENTE &&
      estado === EstadoAsistencia.PERMISO
    ) {
      throw new ForbiddenException(
        'Solo un administrador puede asignar estado PERMISO',
      );
    }

    if (dto.fecha !== undefined && dto.fecha !== asistencia.fecha) {
      const conflicto = await this.asistenciaRepo.findOne({
        where: {
          idUsuarioEstudiante: asistencia.idUsuarioEstudiante,
          fecha: dto.fecha,
        },
      });
      if (conflicto && conflicto.idAsistencia !== idAsistencia) {
        throw new ConflictException(
          'Ya existe un registro de asistencia para ese estudiante en esa fecha',
        );
      }
      asistencia.fecha = dto.fecha;
    }

    const debeRevalidarPermiso =
      dto.estado !== undefined ||
      dto.idPermiso !== undefined ||
      (dto.fecha !== undefined && estado === EstadoAsistencia.PERMISO);

    if (debeRevalidarPermiso) {
      const idPermisoBody =
        dto.idPermiso !== undefined
          ? dto.idPermiso
          : (asistencia.idPermiso ?? undefined);
      asistencia.estado = estado;
      asistencia.idPermiso = await this.resolverIdPermiso(
        estado,
        idPermisoBody,
        asistencia.idUsuarioEstudiante,
        fecha,
      );
    }

    await this.asistenciaRepo.save(asistencia);
    if (
      estado === EstadoAsistencia.FALTA &&
      estadoAnterior !== EstadoAsistencia.FALTA
    ) {
      this.emitAsistenciaFalta(
        asistencia.idAsistencia,
        asistencia.idUsuarioEstudiante,
        asistencia.fecha,
      );
    }
    if (usuario && (dto.estado !== undefined || dto.fecha !== undefined)) {
      this.logActividad.registrar({
        idUsuario: usuario.idUsuario,
        accion: AccionLog.ACTUALIZACION,
        entidad: 'asistencia',
        idEntidad: asistencia.idAsistencia,
        detalle: `Asistencia ${estado} estudiante ${asistencia.idUsuarioEstudiante} ${asistencia.fecha}`,
      });
    }
    return this.obtener(idAsistencia);
  }

  async eliminar(idAsistencia: number) {
    const asistencia = await this.buscar(idAsistencia);
    await this.asistenciaRepo.remove(asistencia);
    return { message: 'Asistencia eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Asistencia>) {
    const registros = await this.asistenciaRepo.find({
      where,
      relations: RELACIONES_ASISTENCIA,
      order: { fecha: 'DESC', idAsistencia: 'DESC' },
    });
    return registros.map((item) => asistenciaPublico(item));
  }

  private async buscar(idAsistencia: number): Promise<Asistencia> {
    const asistencia = await this.asistenciaRepo.findOne({
      where: { idAsistencia },
      relations: RELACIONES_ASISTENCIA,
    });
    if (!asistencia) {
      throw new NotFoundException('Asistencia no encontrada');
    }
    return asistencia;
  }

  private async assertDocenteDictaEstudiante(
    idUsuarioDocente: number,
    idUsuarioEstudiante: number,
  ): Promise<void> {
    const gestion = anioActualEnZonaLaPaz();
    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuarioEstudiante, estado: EstadoInscripcion.ACTIVA },
    });
    const ins = inscripciones.find(
      (item) => anioDeCadenaFecha(item.fecha) === gestion,
    );
    if (!ins) {
      throw new ForbiddenException(
        'El estudiante no tiene inscripción activa en la gestión vigente',
      );
    }
    const dicta = await this.dictaRepo.findOne({
      where: {
        idUsuarioDocente,
        idGrado: ins.idGrado,
        idParalelo: ins.idParalelo,
      },
    });
    if (!dicta || anioDeCadenaFecha(dicta.fecha) !== gestion) {
      throw new ForbiddenException(
        'No dicta en el paralelo del estudiante en la gestión vigente',
      );
    }
  }

  private async assertEstudiante(idUsuarioEstudiante: number): Promise<void> {
    const estudiante = await this.estudianteRepo.findOne({
      where: { idUsuarioEstudiante },
    });
    if (!estudiante) {
      throw new NotFoundException('Estudiante no encontrado');
    }
  }

  private async assertLecturaPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ): Promise<void> {
    if (!usuario) {
      return;
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      if (usuario.idUsuario !== idUsuarioEstudiante) {
        throw new NotFoundException(this.mensajeRecursoNoEncontrado);
      }
      return;
    }
    if (usuario.rol === NombreRol.TUTOR) {
      await this.supervisaService.assertTutorSupervisa(
        usuario.idUsuario,
        idUsuarioEstudiante,
      );
      return;
    }
    if (usuario.rol === NombreRol.DOCENTE) {
      const gestion = anioActualEnZonaLaPaz();
      const inscripciones = await this.inscripcionRepo.find({
        where: { idUsuarioEstudiante, estado: EstadoInscripcion.ACTIVA },
      });
      const ins = inscripciones.find(
        (item) => anioDeCadenaFecha(item.fecha) === gestion,
      );
      if (!ins) {
        throw new NotFoundException(this.mensajeRecursoNoEncontrado);
      }
      const dicta = await this.dictaRepo.findOne({
        where: {
          idUsuarioDocente: usuario.idUsuario,
          idGrado: ins.idGrado,
          idParalelo: ins.idParalelo,
        },
      });
      if (!dicta || anioDeCadenaFecha(dicta.fecha) !== gestion) {
        throw new NotFoundException(this.mensajeRecursoNoEncontrado);
      }
    }
  }

  private async resolverIdPermiso(
    estado: EstadoAsistencia,
    idPermiso: number | undefined | null,
    idUsuarioEstudiante: number,
    fecha: string,
  ): Promise<number | null> {
    if (estado !== EstadoAsistencia.PERMISO) {
      if (idPermiso !== undefined && idPermiso !== null) {
        throw new BadRequestException(
          'No debe indicar permiso si el estado no es PERMISO',
        );
      }
      return null;
    }

    if (idPermiso === undefined || idPermiso === null) {
      throw new BadRequestException(
        'Debe indicar el permiso cuando el estado es PERMISO',
      );
    }

    const permiso = await this.permisoRepo.findOne({
      where: { idPermiso },
    });
    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado');
    }
    if (permiso.estado !== EstadoPermiso.APROBADO) {
      throw new BadRequestException(
        'Solo se puede vincular un permiso en estado APROBADO',
      );
    }
    if (fecha < permiso.fechaInicio || fecha > permiso.fechaFin) {
      throw new BadRequestException(
        'La fecha de asistencia debe estar dentro del rango del permiso',
      );
    }

    const vinculo = await this.supervisaRepo.findOne({
      where: {
        idUsuarioEstudiante,
        idUsuarioTutor: permiso.idUsuarioTutor,
      },
    });
    if (!vinculo) {
      throw new BadRequestException(
        'El permiso no corresponde a un tutor del estudiante',
      );
    }

    return idPermiso;
  }
}
