import {
  BadRequestException,
  ConflictException,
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
import { perfilTutor } from '../usuario-publico';
import type { ActualizarContactoTutorDto } from '../../auth/dto/actualizar-contacto-tutor.dto';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { ActualizarTutorDto, CrearTutorDto } from './dto/tutor.dto';
import { Tutor } from './entities/tutor.entity';

@Injectable()
export class TutorService {
  constructor(
    @InjectRepository(Tutor)
    private readonly tutorRepo: Repository<Tutor>,
    private readonly usuarioService: UsuarioService,
    private readonly dataSource: DataSource,
    private readonly logActividad: LogActividadService,
  ) {}

  async crear(dto: CrearTutorDto) {
    try {
      const { idUsuario, passwordTemporal } = await this.dataSource.transaction(
        async (manager) => {
          const { usuario, passwordTemporal: temporal } =
            await this.usuarioService.crearUsuario(
              manager,
              dto,
              NombreRol.TUTOR,
            );
          await manager.save(
            manager.create(Tutor, {
              idUsuarioTutor: usuario.idUsuario,
              usuario,
              telefono: dto.telefono.trim(),
              direccion: dto.direccion.trim(),
              contactoAdicional: dto.contactoAdicional?.trim() || null,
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
        detalle: `Registro de tutor ${dto.username.trim().toLowerCase()}`,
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
    const tutores = await this.tutorRepo.find({
      relations: { usuario: { rol: true } },
      order: { idUsuarioTutor: 'ASC' },
    });
    return tutores.map((tutor) => perfilTutor(tutor));
  }

  async obtener(id: number) {
    return perfilTutor(await this.buscar(id));
  }

  async actualizarMiContacto(
    usuario: UsuarioAutenticado,
    dto: ActualizarContactoTutorDto,
  ) {
    const campos = ['telefono', 'direccion', 'contactoAdicional'] as const;
    const cambiados = campos.filter((c) => dto[c] !== undefined);
    if (cambiados.length === 0) {
      throw new BadRequestException(
        'Debe enviar al menos un campo de contacto',
      );
    }
    await this.actualizar(usuario.idUsuario, {
      telefono: dto.telefono,
      direccion: dto.direccion,
      contactoAdicional: dto.contactoAdicional,
    });
    this.logActividad.registrar({
      idUsuario: usuario.idUsuario,
      accion: AccionLog.CAMBIO_PERFIL,
      detalle: `Campos: ${cambiados.join(', ')}`,
    });
    return this.obtener(usuario.idUsuario);
  }

  async actualizar(id: number, dto: ActualizarTutorDto) {
    await this.dataSource.transaction(async (manager) => {
      const tutor = await manager.findOne(Tutor, {
        where: { idUsuarioTutor: id },
        relations: { usuario: { rol: true } },
      });
      if (!tutor) {
        throw new NotFoundException('Tutor no encontrado');
      }
      await this.usuarioService.aplicarCambios(manager, tutor.usuario, dto);
      if (dto.telefono !== undefined) {
        tutor.telefono = dto.telefono.trim();
      }
      if (dto.direccion !== undefined) {
        tutor.direccion = dto.direccion.trim();
      }
      if (dto.contactoAdicional !== undefined) {
        tutor.contactoAdicional = dto.contactoAdicional?.trim() || null;
      }
      await manager.save(tutor);
    });
    return this.obtener(id);
  }

  private async buscar(id: number): Promise<Tutor> {
    const tutor = await this.tutorRepo.findOne({
      where: { idUsuarioTutor: id },
      relations: { usuario: { rol: true } },
    });
    if (!tutor) {
      throw new NotFoundException('Tutor no encontrado');
    }
    return tutor;
  }
}
