import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Not, Repository } from 'typeorm';
import { AccionLog } from '../../common/enums/accion-log.enum';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { esViolacionUnica } from '../../common/utils/db-error';
import { UsuarioService } from '../usuario.service';
import { perfilEstudiante } from '../usuario-publico';
import {
  ActualizarEstudianteDto,
  CrearEstudianteDto,
} from './dto/estudiante.dto';
import { Estudiante } from './entities/estudiante.entity';

@Injectable()
export class EstudianteService {
  constructor(
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
    private readonly usuarioService: UsuarioService,
    private readonly dataSource: DataSource,
    private readonly logActividad: LogActividadService,
  ) {}

  async crear(dto: CrearEstudianteDto) {
    const fecNaci = this.validarFecha(dto.fecNaci);
    const rude = dto.rude.trim();
    try {
      const { idUsuario, passwordTemporal } = await this.dataSource.transaction(
        async (manager) => {
          await this.assertRudeLibre(manager, rude);
          const { usuario, passwordTemporal: temporal } =
            await this.usuarioService.crearUsuario(
              manager,
              dto,
              NombreRol.ESTUDIANTE,
            );
          await manager.save(
            manager.create(Estudiante, {
              idUsuarioEstudiante: usuario.idUsuario,
              usuario,
              fecNaci,
              direccion: dto.direccion.trim(),
              rude,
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
        detalle: `Registro de estudiante ${dto.username.trim().toLowerCase()}`,
      });
      const perfil = await this.obtener(idUsuario);
      return { ...perfil, passwordTemporal };
    } catch (error) {
      if (esViolacionUnica(error)) {
        throw new ConflictException(
          'El username, el CI o el RUDE ya están registrados',
        );
      }
      throw error;
    }
  }

  async listar() {
    const estudiantes = await this.estudianteRepo.find({
      relations: { usuario: { rol: true } },
      order: { idUsuarioEstudiante: 'ASC' },
    });
    return estudiantes.map((estudiante) => perfilEstudiante(estudiante));
  }

  async obtener(id: number) {
    return perfilEstudiante(await this.buscar(id));
  }

  async actualizar(id: number, dto: ActualizarEstudianteDto) {
    await this.dataSource.transaction(async (manager) => {
      const estudiante = await manager.findOne(Estudiante, {
        where: { idUsuarioEstudiante: id },
        relations: { usuario: { rol: true } },
      });
      if (!estudiante) {
        throw new NotFoundException('Estudiante no encontrado');
      }
      await this.usuarioService.aplicarCambios(
        manager,
        estudiante.usuario,
        dto,
      );
      if (dto.fecNaci !== undefined) {
        estudiante.fecNaci = this.validarFecha(dto.fecNaci);
      }
      if (dto.direccion !== undefined) {
        estudiante.direccion = dto.direccion.trim();
      }
      if (dto.rude !== undefined) {
        const rude = dto.rude.trim();
        await this.assertRudeLibre(manager, rude, id);
        estudiante.rude = rude;
      }
      await manager.save(estudiante);
    });
    return this.obtener(id);
  }

  private async buscar(id: number): Promise<Estudiante> {
    const estudiante = await this.estudianteRepo.findOne({
      where: { idUsuarioEstudiante: id },
      relations: { usuario: { rol: true } },
    });
    if (!estudiante) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return estudiante;
  }

  private validarFecha(fecNaci: string): string {
    const fecha = new Date(`${fecNaci.slice(0, 10)}T00:00:00`);
    if (Number.isNaN(fecha.getTime())) {
      throw new BadRequestException('La fecha de nacimiento no es válida');
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    if (fecha >= hoy) {
      throw new BadRequestException(
        'La fecha de nacimiento debe ser anterior a hoy',
      );
    }
    return fecNaci.slice(0, 10);
  }

  private async assertRudeLibre(
    manager: EntityManager,
    rude: string,
    idIgnorado?: number,
  ): Promise<void> {
    const otro = await manager.findOne(Estudiante, {
      where: idIgnorado
        ? { rude, idUsuarioEstudiante: Not(idIgnorado) }
        : { rude },
    });
    if (otro) {
      throw new ConflictException('El RUDE ya está registrado');
    }
  }
}
