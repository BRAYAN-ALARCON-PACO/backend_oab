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
import { perfilDocente } from '../usuario-publico';
import { ActualizarDocenteDto, CrearDocenteDto } from './dto/docente.dto';
import { Docente } from './entities/docente.entity';

@Injectable()
export class DocenteService {
  constructor(
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
    private readonly usuarioService: UsuarioService,
    private readonly dataSource: DataSource,
    private readonly logActividad: LogActividadService,
  ) {}

  async crear(dto: CrearDocenteDto) {
    try {
      const { idUsuario, passwordTemporal } = await this.dataSource.transaction(
        async (manager) => {
          const { usuario, passwordTemporal: temporal } =
            await this.usuarioService.crearUsuario(
              manager,
              dto,
              NombreRol.DOCENTE,
            );
          await manager.save(
            manager.create(Docente, {
              idUsuarioDocente: usuario.idUsuario,
              usuario,
              titulo: dto.titulo.trim(),
              especialidad: dto.especialidad.trim(),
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
        detalle: `Registro de docente ${dto.username.trim().toLowerCase()}`,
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
    const docentes = await this.docenteRepo.find({
      relations: { usuario: { rol: true } },
      order: { idUsuarioDocente: 'ASC' },
    });
    return docentes.map((docente) => perfilDocente(docente));
  }

  async obtener(id: number) {
    return perfilDocente(await this.buscar(id));
  }

  async actualizar(id: number, dto: ActualizarDocenteDto) {
    await this.dataSource.transaction(async (manager) => {
      const docente = await manager.findOne(Docente, {
        where: { idUsuarioDocente: id },
        relations: { usuario: { rol: true } },
      });
      if (!docente) {
        throw new NotFoundException('Docente no encontrado');
      }
      await this.usuarioService.aplicarCambios(manager, docente.usuario, dto);
      if (dto.titulo !== undefined) {
        docente.titulo = dto.titulo.trim();
      }
      if (dto.especialidad !== undefined) {
        docente.especialidad = dto.especialidad.trim();
      }
      await manager.save(docente);
    });
    return this.obtener(id);
  }

  private async buscar(id: number): Promise<Docente> {
    const docente = await this.docenteRepo.findOne({
      where: { idUsuarioDocente: id },
      relations: { usuario: { rol: true } },
    });
    if (!docente) {
      throw new NotFoundException('Docente no encontrado');
    }
    return docente;
  }
}
