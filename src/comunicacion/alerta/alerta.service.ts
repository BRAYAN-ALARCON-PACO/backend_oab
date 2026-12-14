import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { ActualizarAlertaDto, CrearAlertaDto } from './dto/alerta.dto';
import { alertaPublico, RELACIONES_ALERTA } from './dto/alerta-publico';
import { Alerta } from './entities/alerta.entity';
@Injectable()
export class AlertaService {
  constructor(
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly supervisaService: SupervisaService,
  ) {}

  private readonly mensajeRecursoNoEncontrado = 'Recurso no encontrado';

  async crear(dto: CrearAlertaDto) {
    await this.assertInscripcionActiva(dto.idInscripcion);

    const guardado = await this.alertaRepo.save(
      this.alertaRepo.create({
        nivel: dto.nivel,
        fecha: dto.fecha,
        estado: dto.estado ?? true,
        motivo: dto.motivo,
        idInscripcion: dto.idInscripcion,
      }),
    );
    return this.obtener(guardado.idAlerta);
  }

  async listar() {
    const alertas = await this.alertaRepo.find({
      relations: RELACIONES_ALERTA,
      order: { fecha: 'DESC', idAlerta: 'DESC' },
    });
    return alertas.map((item) => alertaPublico(item));
  }

  async listarPorInscripcion(
    idInscripcion: number,
    usuario?: UsuarioAutenticado,
  ) {
    const inscripcion = await this.assertInscripcion(idInscripcion);
    await this.assertLecturaPorEstudiante(
      inscripcion.idUsuarioEstudiante,
      usuario,
    );
    return this.listarFiltrado({ idInscripcion });
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ) {
    await this.assertLecturaPorEstudiante(idUsuarioEstudiante, usuario);
    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuarioEstudiante },
      select: ['idInscripcion'],
    });
    if (inscripciones.length === 0) {
      return [];
    }
    const ids = inscripciones.map((item) => item.idInscripcion);
    return this.listarFiltrado({ idInscripcion: In(ids) });
  }

  async listarPorFecha(fecha: string) {
    return this.listarFiltrado({ fecha });
  }

  async listarPorNivel(nivel: number) {
    if (!Number.isInteger(nivel) || nivel < 1 || nivel > 4) {
      throw new BadRequestException('El nivel debe ser un entero entre 1 y 4');
    }
    return this.listarFiltrado({ nivel });
  }

  async obtener(idAlerta: number, usuario?: UsuarioAutenticado) {
    const alerta = await this.buscar(idAlerta);
    if (usuario) {
      const inscripcion = await this.assertInscripcion(alerta.idInscripcion);
      await this.assertLecturaPorEstudiante(
        inscripcion.idUsuarioEstudiante,
        usuario,
      );
    }
    return alertaPublico(alerta);
  }

  async actualizar(idAlerta: number, dto: ActualizarAlertaDto) {
    const alerta = await this.alertaRepo.findOne({
      where: { idAlerta },
    });
    if (!alerta) {
      throw new NotFoundException('Alerta no encontrada');
    }

    if (dto.nivel !== undefined) {
      alerta.nivel = dto.nivel;
    }
    if (dto.fecha !== undefined) {
      alerta.fecha = dto.fecha;
    }
    if (dto.estado !== undefined) {
      alerta.estado = dto.estado;
    }
    if (dto.motivo !== undefined) {
      alerta.motivo = dto.motivo;
    }

    await this.alertaRepo.save(alerta);
    return this.obtener(idAlerta);
  }

  async eliminar(idAlerta: number) {
    const alerta = await this.buscar(idAlerta);
    await this.alertaRepo.remove(alerta);
    return { message: 'Alerta eliminada' };
  }

  private async listarFiltrado(
    where: FindOptionsWhere<Alerta> | FindOptionsWhere<Alerta>[],
  ) {
    const alertas = await this.alertaRepo.find({
      where,
      relations: RELACIONES_ALERTA,
      order: { fecha: 'DESC', idAlerta: 'DESC' },
    });
    return alertas.map((item) => alertaPublico(item));
  }

  private async buscar(idAlerta: number): Promise<Alerta> {
    const alerta = await this.alertaRepo.findOne({
      where: { idAlerta },
      relations: RELACIONES_ALERTA,
    });
    if (!alerta) {
      throw new NotFoundException('Alerta no encontrada');
    }
    return alerta;
  }

  private async assertLecturaPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ): Promise<void> {
    if (!usuario) {
      return;
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      if (usuario.idUsuario !== idUsuarioEstudiante) {
        throw new NotFoundException(this.mensajeRecursoNoEncontrado);
      }
      return;
    }
    if (usuario.rol === NombreRol.TUTOR) {
      await this.supervisaService.assertTutorSupervisa(
        usuario.idUsuario,
        idUsuarioEstudiante,
      );
    }
  }

  private async assertInscripcion(idInscripcion: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    return inscripcion;
  }

  private async assertInscripcionActiva(idInscripcion: number): Promise<void> {
    const inscripcion = await this.assertInscripcion(idInscripcion);
    if (!inscripcion.estado) {
      throw new BadRequestException(
        'La inscripción no está activa; no se puede registrar la alerta',
      );
    }
  }
}
