import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { ActualizarSupervisaDto, CrearSupervisaDto } from './dto/supervisa.dto';
import { Supervisa } from './entities/supervisa.entity';
import {
  RELACIONES_SUPERVISA,
  supervisaPublico,
} from './dto/supervisa-publico';

@Injectable()
export class SupervisaService {
  constructor(
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    private readonly dataSource: DataSource,
  ) {}

  async crear(dto: CrearSupervisaDto) {
    await this.dataSource.transaction(async (manager) => {
      await this.assertPerfiles(manager, dto.idUsuarioEstudiante, dto.idUsuarioTutor);
      const existente = await manager.findOne(Supervisa, {
        where: {
          idUsuarioEstudiante: dto.idUsuarioEstudiante,
          idUsuarioTutor: dto.idUsuarioTutor,
        },
      });
      if (existente) {
        throw new ConflictException(
          'Ya existe una supervisión entre ese estudiante y ese tutor',
        );
      }
      const esPrincipal = dto.esPrincipal ?? false;
      if (esPrincipal) {
        await this.quitarPrincipalDeEstudiante(
          manager,
          dto.idUsuarioEstudiante,
        );
      }
      await manager.save(
        manager.create(Supervisa, {
          idUsuarioEstudiante: dto.idUsuarioEstudiante,
          idUsuarioTutor: dto.idUsuarioTutor,
          parentesco: dto.parentesco.trim(),
          esPrincipal,
        }),
      );
    });
    return this.obtener(dto.idUsuarioEstudiante, dto.idUsuarioTutor);
  }

  async listar() {
    const registros = await this.supervisaRepo.find({
      relations: RELACIONES_SUPERVISA,
      order: {
        idUsuarioEstudiante: 'ASC',
        idUsuarioTutor: 'ASC',
      },
    });
    return registros.map((registro) => supervisaPublico(registro));
  }

  listarPorEstudiante(idUsuarioEstudiante: number) {
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  listarPorTutor(idUsuarioTutor: number) {
    return this.listarFiltrado({ idUsuarioTutor });
  }

  async obtener(idUsuarioEstudiante: number, idUsuarioTutor: number) {
    const registro = await this.buscar(idUsuarioEstudiante, idUsuarioTutor);
    return supervisaPublico(registro);
  }

  async actualizar(
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
    dto: ActualizarSupervisaDto,
  ) {
    await this.dataSource.transaction(async (manager) => {
      const registro = await manager.findOne(Supervisa, {
        where: { idUsuarioEstudiante, idUsuarioTutor },
      });
      if (!registro) {
        throw new NotFoundException('Supervisión no encontrada');
      }
      if (dto.parentesco !== undefined) {
        registro.parentesco = dto.parentesco.trim();
      }
      if (dto.esPrincipal !== undefined) {
        if (dto.esPrincipal && !registro.esPrincipal) {
          await this.quitarPrincipalDeEstudiante(
            manager,
            idUsuarioEstudiante,
          );
        }
        registro.esPrincipal = dto.esPrincipal;
      }
      await manager.save(registro);
    });
    return this.obtener(idUsuarioEstudiante, idUsuarioTutor);
  }

  async eliminar(idUsuarioEstudiante: number, idUsuarioTutor: number) {
    const registro = await this.buscar(idUsuarioEstudiante, idUsuarioTutor);
    await this.supervisaRepo.remove(registro);
    return { message: 'Supervisión eliminada' };
  }

  private async listarFiltrado(where: {
    idUsuarioEstudiante?: number;
    idUsuarioTutor?: number;
  }) {
    const registros = await this.supervisaRepo.find({
      where,
      relations: RELACIONES_SUPERVISA,
      order: {
        idUsuarioEstudiante: 'ASC',
        idUsuarioTutor: 'ASC',
      },
    });
    return registros.map((registro) => supervisaPublico(registro));
  }

  private async buscar(
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
  ): Promise<Supervisa> {
    const registro = await this.supervisaRepo.findOne({
      where: { idUsuarioEstudiante, idUsuarioTutor },
      relations: RELACIONES_SUPERVISA,
    });
    if (!registro) {
      throw new NotFoundException('Supervisión no encontrada');
    }
    return registro;
  }

  private async assertPerfiles(
    manager: EntityManager,
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
  ): Promise<void> {
    const estudiante = await manager.findOne(Estudiante, {
      where: { idUsuarioEstudiante },
    });
    if (!estudiante) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    const tutor = await manager.findOne(Tutor, {
      where: { idUsuarioTutor },
    });
    if (!tutor) {
      throw new NotFoundException('Tutor no encontrado');
    }
  }

  private async quitarPrincipalDeEstudiante(
    manager: EntityManager,
    idUsuarioEstudiante: number,
  ): Promise<void> {
    await manager.update(
      Supervisa,
      { idUsuarioEstudiante, esPrincipal: true },
      { esPrincipal: false },
    );
  }
}