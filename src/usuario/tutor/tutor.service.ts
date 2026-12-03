import {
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
      const idUsuario = await this.dataSource.transaction(async (manager) => {
        const usuario = await this.usuarioService.crearUsuario(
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
        return usuario.idUsuario;
      });
      this.logActividad.registrar({
        idUsuario,
        accion: AccionLog.REGISTRO,
        detalle: `Registro de tutor ${dto.username.trim().toLowerCase()}`,
      });
      return this.obtener(idUsuario);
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
