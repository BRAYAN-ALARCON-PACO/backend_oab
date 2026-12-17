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
} from '../../common/utils/fecha-la-paz.util';
import { Asistencia } from '../asistencia/entities/asistencia.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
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
import {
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
    private readonly supervisaService: SupervisaService,
  ) {}

  async crear(dto: CrearPermisoDto, usuario: UsuarioAutenticado) {
    const idUsuarioTutor = this.resolverIdTutor(dto, usuario);
    await this.assertTutor(idUsuarioTutor);
    this.assertRangoFechas(dto.fechaInicio, dto.fechaFin);
    this.assertFechasEnGestionActual(dto.fechaInicio, dto.fechaFin);

    const guardado = await this.permisoRepo.save(
      this.permisoRepo.create({
        motivo: dto.motivo,
        urlEvidencia: dto.urlEvidencia,
        fechaInicio: dto.fechaInicio,
        fechaFin: dto.fechaFin,
        estado: EstadoPermiso.PENDIENTE,
        idUsuarioTutor,
        idUsuarioAdministrador: null,
      }),
    );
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
      permiso.estado = dto.estado;
      if (
        dto.estado === EstadoPermiso.APROBADO ||
        dto.estado === EstadoPermiso.RECHAZADO
      ) {
        await this.assertAdministrador(usuario.idUsuario);
        permiso.idUsuarioAdministrador = usuario.idUsuario;
      } else if (dto.estado === EstadoPermiso.PENDIENTE) {
        permiso.idUsuarioAdministrador = null;
      }
    }

    await this.permisoRepo.save(permiso);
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

  private async assertTutor(idUsuarioTutor: number): Promise<void> {
    const tutor = await this.tutorRepo.findOne({
      where: { idUsuarioTutor },
    });
    if (!tutor) {
      throw new NotFoundException('Tutor no encontrado');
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
