import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICACION_EVENTOS,
  type CitacionProgramadaPayload,
} from '../../aviso/notificacion/notificacion.events';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { ActualizarCitacionDto, CrearCitacionDto } from './dto/citacion.dto';
import { citacionPublico, RELACIONES_CITACION } from './dto/citacion-publico';
import {
  citacionTutorItem,
  RELACIONES_CITACION_TUTOR,
  type CitacionTutorPublico,
} from './dto/citacion-tutor-publico';
import { Citacion } from './entities/citacion.entity';
import { EstadoCitacion } from './enums/estado-citacion.enum';

@Injectable()
export class CitacionService {
  private readonly mensajeRecursoNoEncontrado = 'Recurso no encontrado';

  constructor(
    @InjectRepository(Citacion)
    private readonly citacionRepo: Repository<Citacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    private readonly supervisaService: SupervisaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private emitCitacionProgramada(
    idCitacion: number,
    idInscripcion: number,
    objetivo: string,
    motivo: string,
    idUsuarioEmisor: number,
    reprogramada: boolean,
  ) {
    this.eventEmitter.emit(NOTIFICACION_EVENTOS.CITACION_PROGRAMADA, {
      idCitacion,
      idInscripcion,
      objetivo,
      motivo,
      idUsuarioEmisor,
      reprogramada,
    } satisfies CitacionProgramadaPayload);
  }

  async crear(dto: CrearCitacionDto, usuario: UsuarioAutenticado) {
    const idUsuarioEmisor = this.resolverIdEmisor(dto, usuario);
    const inscripcion = await this.assertInscripcionActiva(dto.idInscripcion);
    if (usuario.rol === NombreRol.DOCENTE) {
      await this.assertDocenteDictaEnParalelo(
        usuario.idUsuario,
        inscripcion.idGrado,
        inscripcion.idParalelo,
      );
    }
    await this.assertEmisor(idUsuarioEmisor);
    this.assertRangoFechas(dto.fechaEmision, dto.fechaCita);

    const guardado = await this.citacionRepo.save(
      this.citacionRepo.create({
        objetivo: dto.objetivo,
        motivo: dto.motivo,
        fechaEmision: dto.fechaEmision,
        fechaCita: dto.fechaCita,
        estado: dto.estado ?? EstadoCitacion.PROGRAMADA,
        idInscripcion: dto.idInscripcion,
        idUsuarioEmisor,
      }),
    );
    this.emitCitacionProgramada(
      guardado.idCitacion,
      dto.idInscripcion,
      dto.objetivo,
      dto.motivo,
      idUsuarioEmisor,
      false,
    );
    return this.obtener(guardado.idCitacion, usuario);
  }

  async listar() {
    const registros = await this.citacionRepo.find({
      relations: RELACIONES_CITACION,
      order: { fechaCita: 'DESC', idCitacion: 'DESC' },
    });
    return registros.map((item) => citacionPublico(item));
  }

  async citacionesTutorPorEstudiante(
    idUsuarioEstudiante: number,
    estado?: EstadoCitacion,
  ): Promise<CitacionTutorPublico> {
    if (
      estado !== undefined &&
      !Object.values(EstadoCitacion).includes(estado)
    ) {
      throw new BadRequestException('Estado de citación no válido');
    }

    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idUsuarioEstudiante,
    );
    if (!inscripcion) {
      return { items: [] };
    }

    const anioVigente = anioActualEnZonaLaPaz();
    const where: FindOptionsWhere<Citacion> = {
      idInscripcion: inscripcion.idInscripcion,
    };
    if (estado) {
      where.estado = estado;
    }

    const registros = await this.citacionRepo.find({
      where,
      relations: RELACIONES_CITACION_TUTOR,
      order: { fechaCita: 'DESC', idCitacion: 'DESC' },
    });

    const items = registros
      .filter(
        (item) =>
          anioDeCadenaFecha(item.fechaCita) === anioVigente ||
          anioDeCadenaFecha(item.fechaEmision) === anioVigente,
      )
      .map((item) => citacionTutorItem(item));

    return { items };
  }

  async listarPorInscripcion(
    idInscripcion: number,
    usuario?: UsuarioAutenticado,
  ) {
    const inscripcion = await this.assertInscripcion(idInscripcion);
    await this.assertLecturaPorEstudiante(
      inscripcion.idUsuarioEstudiante,
      usuario,
    );
    return this.listarFiltrado({ idInscripcion });
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ) {
    await this.assertLecturaPorEstudiante(idUsuarioEstudiante, usuario);
    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuarioEstudiante },
      select: ['idInscripcion'],
    });
    if (inscripciones.length === 0) {
      return [];
    }
    const ids = inscripciones.map((item) => item.idInscripcion);
    return this.listarFiltrado({ idInscripcion: In(ids) });
  }

  async listarPorDocente(
    idUsuarioEmisor: number,
    usuario?: UsuarioAutenticado,
  ) {
    await this.assertEmisor(idUsuarioEmisor);
    if (usuario?.rol === NombreRol.DOCENTE) {
      if (usuario.idUsuario !== idUsuarioEmisor) {
        throw new ForbiddenException(
          'No puede consultar citaciones de otro docente',
        );
      }
    }
    return this.listarFiltrado({ idUsuarioEmisor });
  }

  async listarPorFechaCita(fechaCita: string) {
    return this.listarFiltrado({ fechaCita });
  }

  async obtener(idCitacion: number, usuario?: UsuarioAutenticado) {
    const citacion = await this.buscar(idCitacion);
    if (usuario) {
      this.assertEmisorPuedeGestionar(citacion.idUsuarioEmisor, usuario, {
        lectura: true,
      });
      const inscripcion = await this.assertInscripcion(citacion.idInscripcion);
      await this.assertLecturaPorEstudiante(
        inscripcion.idUsuarioEstudiante,
        usuario,
      );
    }
    return citacionPublico(citacion);
  }

  async actualizar(
    idCitacion: number,
    dto: ActualizarCitacionDto,
    usuario: UsuarioAutenticado,
  ) {
    const citacion = await this.citacionRepo.findOne({
      where: { idCitacion },
    });
    if (!citacion) {
      throw new NotFoundException('Citación no encontrada');
    }
    this.assertEmisorPuedeGestionar(citacion.idUsuarioEmisor, usuario);

    const fechaEmision = dto.fechaEmision ?? citacion.fechaEmision;
    const fechaCita = dto.fechaCita ?? citacion.fechaCita;
    this.assertRangoFechas(fechaEmision, fechaCita);

    if (dto.objetivo !== undefined) {
      citacion.objetivo = dto.objetivo;
    }
    if (dto.motivo !== undefined) {
      citacion.motivo = dto.motivo;
    }
    if (dto.fechaEmision !== undefined) {
      citacion.fechaEmision = dto.fechaEmision;
    }
    const fechaCitaAnterior = citacion.fechaCita;
    if (dto.fechaCita !== undefined) {
      citacion.fechaCita = dto.fechaCita;
    }
    if (dto.estado !== undefined) {
      citacion.estado = dto.estado;
    }

    await this.citacionRepo.save(citacion);
    if (dto.fechaCita !== undefined && dto.fechaCita !== fechaCitaAnterior) {
      this.emitCitacionProgramada(
        citacion.idCitacion,
        citacion.idInscripcion,
        citacion.objetivo,
        citacion.motivo,
        citacion.idUsuarioEmisor,
        true,
      );
    }
    return this.obtener(idCitacion, usuario);
  }

  async eliminar(idCitacion: number, usuario: UsuarioAutenticado) {
    const citacion = await this.buscar(idCitacion);
    this.assertEmisorPuedeGestionar(citacion.idUsuarioEmisor, usuario);
    await this.citacionRepo.remove(citacion);
    return { message: 'Citación eliminada' };
  }

  private async listarFiltrado(
    where: FindOptionsWhere<Citacion> | FindOptionsWhere<Citacion>[],
  ) {
    const registros = await this.citacionRepo.find({
      where,
      relations: RELACIONES_CITACION,
      order: { fechaCita: 'DESC', idCitacion: 'DESC' },
    });
    return registros.map((item) => citacionPublico(item));
  }

  private async buscar(idCitacion: number): Promise<Citacion> {
    const citacion = await this.citacionRepo.findOne({
      where: { idCitacion },
      relations: RELACIONES_CITACION,
    });
    if (!citacion) {
      throw new NotFoundException('Citación no encontrada');
    }
    return citacion;
  }

  private resolverIdEmisor(
    _dto: CrearCitacionDto,
    usuario: UsuarioAutenticado,
  ): number {
    if (
      usuario.rol === NombreRol.DOCENTE ||
      usuario.rol === NombreRol.ADMINISTRADOR ||
      usuario.rol === NombreRol.PSICOLOGO
    ) {
      return usuario.idUsuario;
    }
    throw new ForbiddenException('No tiene permiso para registrar citaciones');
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
    }
  }

  private assertEmisorPuedeGestionar(
    idUsuarioEmisor: number,
    usuario: UsuarioAutenticado,
    opciones: { lectura?: boolean } = {},
  ): void {
    if (
      usuario.rol === NombreRol.ADMINISTRADOR ||
      usuario.rol === NombreRol.PSICOLOGO
    ) {
      return;
    }
    if (usuario.rol === NombreRol.DOCENTE) {
      if (usuario.idUsuario !== idUsuarioEmisor) {
        throw new ForbiddenException(
          opciones.lectura
            ? 'No tiene permiso para consultar citaciones de otro docente'
            : 'Solo puede modificar citaciones registradas por usted',
        );
      }
    }
  }

  private async assertInscripcion(idInscripcion: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    return inscripcion;
  }

  private async assertInscripcionActiva(
    idInscripcion: number,
  ): Promise<Inscripcion> {
    const inscripcion = await this.assertInscripcion(idInscripcion);
    if (!inscripcion.estado) {
      throw new BadRequestException(
        'La inscripción no está activa; no se puede registrar la citación',
      );
    }
    return inscripcion;
  }

  private async assertDocenteDictaEnParalelo(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
  ): Promise<void> {
    const gestion = anioActualEnZonaLaPaz();
    const dictas = await this.dictaRepo.find({
      where: {
        idUsuarioDocente,
        idGrado,
        idParalelo,
      },
      select: ['fecha'],
    });
    const dictaEnGestion = dictas.some(
      (d) => anioDeCadenaFecha(d.fecha) === gestion,
    );
    if (!dictaEnGestion) {
      throw new ForbiddenException(
        'No puede citar a estudiantes de un paralelo donde no dicta en la gestión vigente',
      );
    }
  }

  private async assertEmisor(idUsuarioEmisor: number): Promise<void> {
    const u = await this.usuarioRepo.findOne({
      where: { idUsuario: idUsuarioEmisor, estado: true },
    });
    if (!u) {
      throw new NotFoundException('Usuario emisor no encontrado');
    }
  }

  private assertRangoFechas(fechaEmision: string, fechaCita: string): void {
    if (fechaCita < fechaEmision) {
      throw new BadRequestException(
        'La fecha de la cita no puede ser anterior a la fecha de emisión',
      );
    }
  }
}
