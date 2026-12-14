import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { ActualizarPermisoDto, CrearPermisoDto } from './dto/permiso.dto';
import { permisoPublico, RELACIONES_PERMISO } from './dto/permiso-publico';
import { EstadoPermiso } from './enums/estado-permiso.enum';
import { Permiso } from './entities/permiso.entity';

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
  ) {}

  async crear(dto: CrearPermisoDto, usuario: UsuarioAutenticado) {
    const idUsuarioTutor = this.resolverIdTutor(dto, usuario);
    await this.assertTutor(idUsuarioTutor);
    this.assertRangoFechas(dto.fechaInicio, dto.fechaFin);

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
}
