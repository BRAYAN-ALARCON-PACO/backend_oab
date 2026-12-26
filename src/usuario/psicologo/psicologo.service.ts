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
import { perfilPsicologo } from '../usuario-publico';
import { ActualizarPsicologoDto, CrearPsicologoDto } from './dto/psicologo.dto';
import { Psicologo } from './entities/psicologo.entity';

@Injectable()
export class PsicologoService {
  constructor(
    @InjectRepository(Psicologo)
    private readonly psicologoRepo: Repository<Psicologo>,
    private readonly usuarioService: UsuarioService,
    private readonly dataSource: DataSource,
    private readonly logActividad: LogActividadService,
  ) {}

  async crear(dto: CrearPsicologoDto) {
    try {
      const { idUsuario, passwordTemporal } = await this.dataSource.transaction(
        async (manager) => {
          const { usuario, passwordTemporal: temporal } =
            await this.usuarioService.crearUsuario(
              manager,
              dto,
              NombreRol.PSICOLOGO,
            );
          await manager.save(
            manager.create(Psicologo, {
              idUsuarioPsicologo: usuario.idUsuario,
              usuario,
              especialidad: dto.especialidad.trim(),
            }),
          );
          return { idUsuario: usuario.idUsuario, passwordTemporal: temporal };
        },
      );
      this.logActividad.registrar({
        idUsuario,
        accion: AccionLog.REGISTRO,
        detalle: `Registro de psicólogo ${dto.username.trim().toLowerCase()}`,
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
    const registros = await this.psicologoRepo.find({
      relations: { usuario: { rol: true } },
      order: { idUsuarioPsicologo: 'ASC' },
    });
    return registros.map((item) => perfilPsicologo(item));
  }

  async obtener(id: number) {
    return perfilPsicologo(await this.buscar(id));
  }

  async actualizar(id: number, dto: ActualizarPsicologoDto) {
    await this.dataSource.transaction(async (manager) => {
      const psicologo = await manager.findOne(Psicologo, {
        where: { idUsuarioPsicologo: id },
        relations: { usuario: { rol: true } },
      });
      if (!psicologo) {
        throw new NotFoundException('Psicólogo no encontrado');
      }
      await this.usuarioService.aplicarCambios(manager, psicologo.usuario, dto);
      if (dto.especialidad !== undefined) {
        psicologo.especialidad = dto.especialidad.trim();
        await manager.save(psicologo);
      }
    });
    return this.obtener(id);
  }

  private async buscar(id: number): Promise<Psicologo> {
    const psicologo = await this.psicologoRepo.findOne({
      where: { idUsuarioPsicologo: id },
      relations: { usuario: { rol: true } },
    });
    if (!psicologo) {
      throw new NotFoundException('Psicólogo no encontrado');
    }
    return psicologo;
  }
}
