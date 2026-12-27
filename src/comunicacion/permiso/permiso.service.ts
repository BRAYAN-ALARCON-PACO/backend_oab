import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  fechaCadenaHoyEnZonaLaPaz,
} from '../../common/utils/fecha-la-paz.util';
import { Asistencia } from '../asistencia/entities/asistencia.entity';
import {
  buscarInscripcionVigente,
  listarInscripcionesParaleloGestion,
} from '../../common/utils/inscripcion-vigente.util';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICACION_EVENTOS,
  type PermisoResueltoPayload,
  type PermisoSolicitadoPayload,
} from '../../aviso/notificacion/notificacion.events';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { ActualizarPermisoDto, CrearPermisoDto } from './dto/permiso.dto';
import { permisoPublico, RELACIONES_PERMISO } from './dto/permiso-publico';
import type {
  ListaPermisosTutorEstudiantePublico,
  PermisoTutorEstudiantePublico,
  VinculacionPermisoTutor,
} from './dto/permiso-tutor-publico';
import { EstadoPermiso } from './enums/estado-permiso.enum';
import { Permiso } from './entities/permiso.entity';
import { EstadoAsistencia } from '../asistencia/enums/estado-asistencia.enum';
import {
  enumerarFechasRango,
  fechasPermisoEnGestionActual,
  permisoIntersectaGestion,
} from './utils/permiso-gestion.util';

/** @see Permiso — TODO: persistir estudiante/inscripción del permiso tras migración */
@Injectable()
export class PermisoService {
  constructor(
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(Tutor)
    private readonly tutorRepo: Repository<Tutor>,
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    private readonly supervisaService: SupervisaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async crear(dto: CrearPermisoDto, usuario: UsuarioAutenticado) {
    const idUsuarioTutor = this.resolverIdTutor(dto, usuario);
    await this.assertTutor(idUsuarioTutor);
    this.assertRangoFechas(dto.fechaInicio, dto.fechaFin);
    this.assertFechasEnGestionActual(dto.fechaInicio, dto.fechaFin);

    const esAdmin = usuario.rol === NombreRol.ADMINISTRADOR;
    if (esAdmin) {
      await this.assertPermisoAdminAlcance(usuario, idUsuarioTutor);
    }
    const guardado = await this.permisoRepo.save(
      this.permisoRepo.create({
        motivo: dto.motivo,
        urlEvidencia: dto.urlEvidencia,
        fechaInicio: dto.fechaInicio,
        fechaFin: dto.fechaFin,
        estado: esAdmin ? EstadoPermiso.APROBADO : EstadoPermiso.PENDIENTE,
        idUsuarioTutor,
        idUsuarioAdministrador: esAdmin ? usuario.idUsuario : null,
        fechaResolucion: esAdmin ? fechaCadenaHoyEnZonaLaPaz() : null,
      }),
    );
    if (esAdmin) {
      await this.sincronizarAsistenciasPermisoAprobado(guardado);
      const tutores = await this.tutoresVinculadosPermiso(guardado);
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.PERMISO_RESUELTO, {
        idPermiso: guardado.idPermiso,
        idUsuarioTutor,
        motivo: dto.motivo,
        aprobado: true,
        idsUsuario: tutores.length ? tutores : [idUsuarioTutor],
      } satisfies PermisoResueltoPayload);
    } else {
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.PERMISO_SOLICITADO, {
        idPermiso: guardado.idPermiso,
        motivo: dto.motivo,
      } satisfies PermisoSolicitadoPayload);
    }
    return this.obtener(guardado.idPermiso, usuario);
  }

  async listar() {
    const permisos = await this.permisoRepo.find({
      relations: RELACIONES_PERMISO,
      order: {
        fechaInicio: 'DESC',
        idPermiso: 'DESC',
      },
    });
    return permisos.map((permiso) => permisoPublico(permiso));
  }

  async permisosTutorPorEstudiante(
    idUsuarioTutor: number,
    idUsuarioEstudiante: number,
  ): Promise<ListaPermisosTutorEstudiantePublico> {
    const anioVigente = anioActualEnZonaLaPaz();
    const asistenciasEstudiante = await this.asistenciaRepo.find({
      where: { idUsuarioEstudiante },
    });
    const asistenciasGestion = asistenciasEstudiante.filter(
      (item) =>
        anioDeCadenaFecha(item.fecha) === anioVigente && item.idPermiso != null,
    );

    const fechasPorPermisoEstudiante = new Map<number, string[]>();
    const idsPermisoEstudiante = new Set<number>();
    for (const fila of asistenciasGestion) {
      const idPermiso = fila.idPermiso!;
      idsPermisoEstudiante.add(idPermiso);
      const fechas = fechasPorPermisoEstudiante.get(idPermiso) ?? [];
      fechas.push(fila.fecha);
      fechasPorPermisoEstudiante.set(idPermiso, fechas);
    }

    const permisosPropios = await this.permisoRepo.find({
      where: { idUsuarioTutor },
      order: { fechaInicio: 'DESC', idPermiso: 'DESC' },
    });
    const propiosGestion = permisosPropios.filter((permiso) =>
      permisoIntersectaGestion(
        permiso.fechaInicio,
        permiso.fechaFin,
        anioVigente,
      ),
    );

    const idsPropios = propiosGestion.map((item) => item.idPermiso);
    let asistenciasPorPermisoPropios: Asistencia[] = [];
    if (idsPropios.length) {
      asistenciasPorPermisoPropios = await this.asistenciaRepo.find({
        where: { idPermiso: In(idsPropios) },
      });
    }
    const estudiantesPorPermiso = new Map<number, Set<number>>();
    for (const fila of asistenciasPorPermisoPropios) {
      if (fila.idPermiso == null) continue;
      const conjunto =
        estudiantesPorPermiso.get(fila.idPermiso) ?? new Set<number>();
      conjunto.add(fila.idUsuarioEstudiante);
      estudiantesPorPermiso.set(fila.idPermiso, conjunto);
    }

    const permisosPropiosVisibles = propiosGestion.filter((permiso) => {
      const estudiantes = estudiantesPorPermiso.get(permiso.idPermiso);
      if (!estudiantes || estudiantes.size === 0) {
        return true;
      }
      return estudiantes.has(idUsuarioEstudiante);
    });

    const idsIncluir = new Set<number>(idsPermisoEstudiante);
    for (const permiso of permisosPropiosVisibles) {
      idsIncluir.add(permiso.idPermiso);
    }

    if (!idsIncluir.size) {
      return { items: [] };
    }

    const permisos = await this.permisoRepo.find({
      where: { idPermiso: In([...idsIncluir]) },
      order: { fechaInicio: 'DESC', idPermiso: 'DESC' },
    });

    const supervisados =
      await this.supervisaService.estudiantesDeTutor(idUsuarioTutor);
    const cantidadSupervisados = supervisados.length;

    const items: PermisoTutorEstudiantePublico[] = permisos.map((permiso) => {
      const enlazadoAlEstudiante = idsPermisoEstudiante.has(permiso.idPermiso);
      let vinculacion: VinculacionPermisoTutor;
      let fechasAsistencia: string[] = [];
      if (enlazadoAlEstudiante) {
        vinculacion = 'ESTUDIANTE';
        fechasAsistencia = [
          ...(fechasPorPermisoEstudiante.get(permiso.idPermiso) ?? []),
        ].sort();
      } else if (cantidadSupervisados === 1) {
        vinculacion = 'TUTOR_UNICO';
      } else {
        vinculacion = 'PENDIENTE_ASIGNACION';
      }
      return {
        idPermiso: permiso.idPermiso,
        motivo: permiso.motivo,
        urlEvidencia: permiso.urlEvidencia,
        fechaInicio: permiso.fechaInicio,
        fechaFin: permiso.fechaFin,
        estado: permiso.estado,
        vinculacion,
        esPropio: permiso.idUsuarioTutor === idUsuarioTutor,
        fechasAsistencia,
      };
    });

    return { items };
  }

  private permisoCoincideFiltro(
    permiso: {
      fechaInicio: string;
      fechaFin: string;
      fechasAsistencia: string[];
    },
    filtro?: {
      fecha?: string;
      desde?: string;
      hasta?: string;
      alcance?: 'todos' | 'vigentes';
    },
    hoy?: string,
  ): boolean {
    if (filtro?.alcance === 'todos') {
      return true;
    }
    const refHoy = hoy ?? fechaCadenaHoyEnZonaLaPaz();
    if (!filtro?.fecha && !filtro?.desde && !filtro?.hasta) {
      if (permiso.fechaFin >= refHoy) return true;
      return permiso.fechasAsistencia.some((f) => f >= refHoy);
    }
    if (filtro.fecha) {
      if (permiso.fechasAsistencia.includes(filtro.fecha)) return true;
      return (
        filtro.fecha >= permiso.fechaInicio && filtro.fecha <= permiso.fechaFin
      );
    }
    const desde = filtro.desde ?? permiso.fechaInicio;
    const hasta = filtro.hasta ?? permiso.fechaFin;
    if (permiso.fechaFin < desde || permiso.fechaInicio > hasta) {
      return false;
    }
    if (permiso.fechasAsistencia.length) {
      return permiso.fechasAsistencia.some((f) => f >= desde && f <= hasta);
    }
    return true;
  }

  async permisosDocentePorParalelo(
    idGrado: number,
    idParalelo: number,
    gestion: number,
    filtro?: {
      fecha?: string;
      desde?: string;
      hasta?: string;
      alcance?: 'todos' | 'vigentes';
    },
  ) {
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    const items: {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      permisos: {
        idPermiso: number;
        motivo: string;
        estado: string;
        fechaInicio: string;
        fechaFin: string;
        fechasAsistencia: string[];
      }[];
    }[] = [];
    for (const ins of inscripciones) {
      const asistencias = await this.asistenciaRepo.find({
        where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
      });
      const conPermiso = asistencias.filter(
        (a) => anioDeCadenaFecha(a.fecha) === gestion && a.idPermiso != null,
      );
      const idsPermiso = [
        ...new Set(conPermiso.map((a) => a.idPermiso!).filter(Boolean)),
      ];
      let permisosDetalle: {
        idPermiso: number;
        motivo: string;
        estado: string;
        fechaInicio: string;
        fechaFin: string;
        fechasAsistencia: string[];
        administrador: {
          nombre: string;
          paterno: string;
          materno: string;
        } | null;
      }[] = [];
      if (idsPermiso.length) {
        const permisos = await this.permisoRepo.find({
          where: { idPermiso: In(idsPermiso) },
          relations: { administrador: { usuario: true } },
        });
        permisosDetalle = permisos
          .map((p) => {
            const adminUser = p.administrador?.usuario;
            return {
              idPermiso: p.idPermiso,
              motivo: p.motivo,
              estado: p.estado,
              fechaInicio: p.fechaInicio,
              fechaFin: p.fechaFin,
              fechasAsistencia: conPermiso
                .filter((a) => a.idPermiso === p.idPermiso)
                .map((a) => a.fecha)
                .sort(),
              administrador: adminUser
                ? {
                    nombre: adminUser.nombre,
                    paterno: adminUser.paterno,
                    materno: adminUser.materno ?? '',
                  }
                : null,
            };
          })
          .filter((p) => p.estado === EstadoPermiso.APROBADO)
          .filter((p) => this.permisoCoincideFiltro(p, filtro));
      }
      if (!permisosDetalle.length) {
        continue;
      }
      const usuario = ins.estudiante?.usuario;
      items.push({
        idInscripcion: ins.idInscripcion,
        idUsuarioEstudiante: ins.idUsuarioEstudiante,
        nombre: usuario
          ? [usuario.paterno, usuario.materno, usuario.nombre]
              .filter(Boolean)
              .join(' ')
              .trim()
          : '',
        permisos: permisosDetalle,
      });
    }
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
      relations: { grado: true },
    });
    return {
      gestion,
      idGrado,
      idParalelo,
      curso: paralelo
        ? {
            idGrado,
            idParalelo,
            grado: paralelo.grado?.nombre ?? '',
            paralelo: paralelo.nombre,
          }
        : { idGrado, idParalelo, grado: '', paralelo: '' },
      items,
    };
  }

  async listarPorTutor(idUsuarioTutor: number, usuario: UsuarioAutenticado) {
    await this.assertTutor(idUsuarioTutor);
    this.assertTutorPuedeConsultar(idUsuarioTutor, usuario);
    const permisos = await this.permisoRepo.find({
      where: { idUsuarioTutor },
      relations: RELACIONES_PERMISO,
      order: {
        fechaInicio: 'DESC',
        idPermiso: 'DESC',
      },
    });
    return permisos.map((permiso) => permisoPublico(permiso));
  }

  async obtener(idPermiso: number, usuario: UsuarioAutenticado) {
    const permiso = await this.buscar(idPermiso);
    this.assertTutorPuedeConsultar(permiso.idUsuarioTutor, usuario);
    return permisoPublico(permiso);
  }

  async actualizar(
    idPermiso: number,
    dto: ActualizarPermisoDto,
    usuario: UsuarioAutenticado,
  ) {
    const permiso = await this.permisoRepo.findOne({
      where: { idPermiso },
    });
    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado');
    }

    const estadoAnterior = permiso.estado;

    const fechaInicio = dto.fechaInicio ?? permiso.fechaInicio;
    const fechaFin = dto.fechaFin ?? permiso.fechaFin;
    this.assertRangoFechas(fechaInicio, fechaFin);

    if (dto.motivo !== undefined) {
      permiso.motivo = dto.motivo;
    }
    if (dto.urlEvidencia !== undefined) {
      permiso.urlEvidencia = dto.urlEvidencia;
    }
    if (dto.fechaInicio !== undefined) {
      permiso.fechaInicio = dto.fechaInicio;
    }
    if (dto.fechaFin !== undefined) {
      permiso.fechaFin = dto.fechaFin;
    }
    if (dto.estado !== undefined) {
      if (
        dto.estado === EstadoPermiso.RECHAZADO &&
        !(dto.motivoRechazo?.trim() || permiso.motivoRechazo?.trim())
      ) {
        throw new BadRequestException(
          'Debe indicar el motivo de rechazo del permiso',
        );
      }
      permiso.estado = dto.estado;
      if (
        dto.estado === EstadoPermiso.APROBADO ||
        dto.estado === EstadoPermiso.RECHAZADO
      ) {
        await this.assertAdministrador(usuario.idUsuario);
        permiso.idUsuarioAdministrador = usuario.idUsuario;
        permiso.fechaResolucion = new Date().toISOString().slice(0, 10);
        if (dto.estado === EstadoPermiso.RECHAZADO && dto.motivoRechazo) {
          permiso.motivoRechazo = dto.motivoRechazo.trim();
        }
      } else if (dto.estado === EstadoPermiso.PENDIENTE) {
        permiso.idUsuarioAdministrador = null;
        permiso.fechaResolucion = null;
        permiso.motivoRechazo = null;
      }
    }
    if (dto.motivoRechazo !== undefined && dto.estado === undefined) {
      permiso.motivoRechazo = dto.motivoRechazo?.trim() || null;
    }

    await this.permisoRepo.save(permiso);
    if (
      dto.estado === EstadoPermiso.APROBADO &&
      estadoAnterior !== EstadoPermiso.APROBADO
    ) {
      await this.sincronizarAsistenciasPermisoAprobado(permiso);
    }
    if (
      (dto.estado === EstadoPermiso.APROBADO ||
        dto.estado === EstadoPermiso.RECHAZADO) &&
      estadoAnterior !== dto.estado
    ) {
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.PERMISO_RESUELTO, {
        idPermiso: permiso.idPermiso,
        idUsuarioTutor: permiso.idUsuarioTutor,
        motivo: permiso.motivo,
        aprobado: dto.estado === EstadoPermiso.APROBADO,
      } satisfies PermisoResueltoPayload);
    }
    return this.obtener(idPermiso, usuario);
  }

  async eliminar(idPermiso: number, usuario: UsuarioAutenticado) {
    const permiso = await this.buscar(idPermiso);
    if (usuario.rol === NombreRol.TUTOR) {
      this.assertTutorPuedeConsultar(permiso.idUsuarioTutor, usuario);
      if (permiso.estado !== EstadoPermiso.PENDIENTE) {
        throw new BadRequestException(
          'Solo puede eliminar permisos en estado PENDIENTE',
        );
      }
    }
    await this.permisoRepo.remove(permiso);
    return { message: 'Permiso eliminado' };
  }

  private async sincronizarAsistenciasPermisoAprobado(
    permiso: Permiso,
  ): Promise<void> {
    if (permiso.estado !== EstadoPermiso.APROBADO) {
      return;
    }
    const estudiantes = await this.supervisaService.idsEstudiantesDeTutor(
      permiso.idUsuarioTutor,
    );
    const fechas = enumerarFechasRango(permiso.fechaInicio, permiso.fechaFin);
    for (const idUsuarioEstudiante of estudiantes) {
      for (const fecha of fechas) {
        let fila = await this.asistenciaRepo.findOne({
          where: { idUsuarioEstudiante, fecha },
        });
        if (fila) {
          fila.estado = EstadoAsistencia.PERMISO;
          fila.idPermiso = permiso.idPermiso;
        } else {
          fila = this.asistenciaRepo.create({
            fecha,
            estado: EstadoAsistencia.PERMISO,
            idUsuarioEstudiante,
            idPermiso: permiso.idPermiso,
          });
        }
        await this.asistenciaRepo.save(fila);
      }
    }
  }

  private resolverIdTutor(
    dto: CrearPermisoDto,
    usuario: UsuarioAutenticado,
  ): number {
    if (usuario.rol === NombreRol.TUTOR) {
      return usuario.idUsuario;
    }
    if (dto.idUsuarioTutor === undefined) {
      throw new BadRequestException(
        'Debe indicar el tutor al registrar el permiso',
      );
    }
    return dto.idUsuarioTutor;
  }

  private assertTutorPuedeConsultar(
    idUsuarioTutor: number,
    usuario: UsuarioAutenticado,
  ): void {
    if (
      usuario.rol === NombreRol.TUTOR &&
      usuario.idUsuario !== idUsuarioTutor
    ) {
      throw new ForbiddenException(
        'No tiene permiso para consultar solicitudes de otro tutor',
      );
    }
  }

  private async buscar(idPermiso: number): Promise<Permiso> {
    const permiso = await this.permisoRepo.findOne({
      where: { idPermiso },
      relations: RELACIONES_PERMISO,
    });
    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado');
    }
    return permiso;
  }

  private async tutoresVinculadosPermiso(permiso: Permiso): Promise<number[]> {
    const tutores = new Set<number>([permiso.idUsuarioTutor]);
    const asis = await this.asistenciaRepo.find({
      where: { idPermiso: permiso.idPermiso },
      select: ['idUsuarioEstudiante'],
    });
    for (const a of asis) {
      const ids = await this.supervisaService.idsTutoresDeEstudiante(
        a.idUsuarioEstudiante,
      );
      ids.forEach((id) => tutores.add(id));
    }
    return [...tutores];
  }

  private async assertTutor(idUsuarioTutor: number): Promise<void> {
    const tutor = await this.tutorRepo.findOne({
      where: { idUsuarioTutor },
    });
    if (!tutor) {
      throw new NotFoundException('Tutor no encontrado');
    }
  }

  private async assertPermisoAdminAlcance(
    usuario: UsuarioAutenticado,
    idUsuarioTutor: number,
  ): Promise<void> {
    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: usuario.idUsuario },
      select: ['idNivel'],
    });
    if (admin?.idNivel == null) {
      throw new ForbiddenException(
        'Tu cuenta de administrador no tiene un nivel asignado',
      );
    }
    const estudiantes =
      await this.supervisaService.idsEstudiantesDeTutor(idUsuarioTutor);
    if (estudiantes.length === 0) {
      throw new BadRequestException(
        'El tutor indicado no tiene estudiantes a su cargo',
      );
    }
    for (const idEst of estudiantes) {
      const vigente = await buscarInscripcionVigente(
        this.inscripcionRepo,
        idEst,
      );
      if (!vigente) {
        throw new ForbiddenException(
          'El estudiante del tutor no tiene inscripción activa en la gestión actual',
        );
      }
      const grado = await this.gradoRepo.findOne({
        where: { idGrado: vigente.idGrado },
        select: ['idNivel'],
      });
      if (grado?.idNivel !== admin.idNivel) {
        throw new ForbiddenException(
          'No puede registrar permisos para tutores con estudiantes fuera de su nivel',
        );
      }
    }
  }

  private async assertAdministrador(idUsuario: number): Promise<void> {
    const administrador = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: idUsuario },
    });
    if (!administrador) {
      throw new NotFoundException('Administrador no encontrado');
    }
  }

  private assertRangoFechas(fechaInicio: string, fechaFin: string): void {
    if (fechaFin < fechaInicio) {
      throw new BadRequestException(
        'La fecha de fin no puede ser anterior a la fecha de inicio',
      );
    }
  }

  private assertFechasEnGestionActual(
    fechaInicio: string,
    fechaFin: string,
  ): void {
    const anioVigente = anioActualEnZonaLaPaz();
    if (!fechasPermisoEnGestionActual(fechaInicio, fechaFin, anioVigente)) {
      throw new BadRequestException(
        'Las fechas del permiso deben pertenecer a la gestión escolar actual',
      );
    }
  }
}
