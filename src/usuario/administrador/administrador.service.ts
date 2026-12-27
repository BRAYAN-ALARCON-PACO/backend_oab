import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AccionLog } from '../../common/enums/accion-log.enum';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { esViolacionUnica } from '../../common/utils/db-error';
import { UsuarioService } from '../usuario.service';
import { perfilAdministrador } from '../usuario-publico';
import {
  ActualizarAdministradorDto,
  CrearAdministradorDto,
} from './dto/administrador.dto';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from './entities/administrador.entity';

@Injectable()
export class AdministradorService {
  constructor(
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
    private readonly usuarioService: UsuarioService,
    private readonly dataSource: DataSource,
    private readonly logActividad: LogActividadService,
  ) {}

  async crear(dto: CrearAdministradorDto, actor?: UsuarioAutenticado) {
    await this.validarIdNivel(dto.idNivel, actor);
    try {
      const { idUsuario, passwordTemporal } = await this.dataSource.transaction(
        async (manager) => {
          const { usuario, passwordTemporal: temporal } =
            await this.usuarioService.crearUsuario(
              manager,
              dto,
              NombreRol.ADMINISTRADOR,
            );
          await manager.save(
            manager.create(Administrador, {
              idUsuarioAdministrador: usuario.idUsuario,
              usuario,
              cargo: dto.cargo,
              descripcion: dto.descripcion?.trim() || null,
              idNivel: dto.idNivel,
            }),
          );
          return {
            idUsuario: usuario.idUsuario,
            passwordTemporal: temporal,
          };
        },
      );
      this.logActividad.registrar({
        idUsuario,
        accion: AccionLog.REGISTRO,
        detalle: `Registro de administrador ${dto.username.trim().toLowerCase()}`,
      });
      const perfil = await this.obtener(idUsuario);
      return { ...perfil, passwordTemporal };
    } catch (error) {
      if (esViolacionUnica(error)) {
        throw new ConflictException('El username o el CI ya están registrados');
      }
      throw error;
    }
  }

  async listar() {
    const admins = await this.administradorRepo.find({
      relations: { usuario: { rol: true }, nivel: true },
      order: { idUsuarioAdministrador: 'ASC' },
    });
    return admins.map((admin) => perfilAdministrador(admin));
  }

  async obtener(id: number) {
    const admin = await this.buscar(id);
    return perfilAdministrador(admin);
  }

  async actualizar(
    id: number,
    dto: ActualizarAdministradorDto,
    actor?: UsuarioAutenticado,
  ) {
    if (dto.idNivel !== undefined) {
      await this.validarIdNivel(dto.idNivel, actor);
    }
    await this.dataSource.transaction(async (manager) => {
      const admin = await manager.findOne(Administrador, {
        where: { idUsuarioAdministrador: id },
        relations: { usuario: { rol: true } },
      });
      if (!admin) {
        throw new NotFoundException('Administrador no encontrado');
      }
      await this.usuarioService.aplicarCambios(manager, admin.usuario, dto);
      if (dto.cargo !== undefined) {
        admin.cargo = dto.cargo;
      }
      if (dto.descripcion !== undefined) {
        admin.descripcion = dto.descripcion?.trim() || null;
      }
      if (dto.idNivel !== undefined) {
        admin.idNivel = dto.idNivel;
      }
      await manager.save(admin);
    });
    return this.obtener(id);
  }

  private async validarIdNivel(
    idNivel: number,
    actor?: UsuarioAutenticado,
  ): Promise<void> {
    const nivel = await this.nivelRepo.findOne({
      where: { idNivel, activo: true },
    });
    if (!nivel) {
      throw new BadRequestException(
        'El nivel indicado no existe o no está activo',
      );
    }
    if (!actor) return;
    const actorAdmin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: actor.idUsuario },
      select: ['idNivel'],
    });
    if (actorAdmin?.idNivel != null && actorAdmin.idNivel !== idNivel) {
      throw new ForbiddenException(
        'Solo puede asignar administradores a su propio nivel',
      );
    }
  }

  private async buscar(id: number): Promise<Administrador> {
    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: id },
      relations: { usuario: { rol: true }, nivel: true },
    });
    if (!admin) {
      throw new NotFoundException('Administrador no encontrado');
    }
    return admin;
  }
}
