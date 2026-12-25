import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Estudiante } from '../usuario/estudiante/entities/estudiante.entity';
import {
  ActualizarInscripcionDto,
  CrearInscripcionDto,
} from './dto/inscripcion.dto';
import {
  inscripcionPublico,
  RELACIONES_INSCRIPCION,
} from './dto/inscripcion-publico';
import { Inscripcion } from './entities/inscripcion.entity';
import { EstadoInscripcion } from './enums/estado-inscripcion.enum';

@Injectable()
export class InscripcionService {
  constructor(
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
  ) {}

  async crear(dto: CrearInscripcionDto) {
    await this.assertEstudiante(dto.idUsuarioEstudiante);
    await this.assertParalelo(dto.idGrado, dto.idParalelo);
    const guardado = await this.inscripcionRepo.save(
      this.inscripcionRepo.create({
        fecha: dto.fecha,
        estado: dto.estado ?? EstadoInscripcion.ACTIVA,
        idUsuarioEstudiante: dto.idUsuarioEstudiante,
        idGrado: dto.idGrado,
        idParalelo: dto.idParalelo,
      }),
    );
    return this.obtener(guardado.idInscripcion);
  }

  async listar() {
    const inscripciones = await this.inscripcionRepo.find({
      relations: RELACIONES_INSCRIPCION,
      order: {
        fecha: 'DESC',
        idInscripcion: 'DESC',
      },
    });
    return inscripciones.map((item) => inscripcionPublico(item));
  }

  async listarPorEstudiante(idUsuarioEstudiante: number) {
    await this.assertEstudiante(idUsuarioEstudiante);
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  async listarPorParalelo(idGrado: number, idParalelo: number) {
    await this.assertParalelo(idGrado, idParalelo);
    return this.listarFiltrado({ idGrado, idParalelo });
  }

  async obtener(idInscripcion: number) {
    const inscripcion = await this.buscar(idInscripcion);
    return inscripcionPublico(inscripcion);
  }

  async actualizar(idInscripcion: number, dto: ActualizarInscripcionDto) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }

    const idGrado = dto.idGrado ?? inscripcion.idGrado;
    const idParalelo = dto.idParalelo ?? inscripcion.idParalelo;
    if (dto.idGrado !== undefined || dto.idParalelo !== undefined) {
      await this.assertParalelo(idGrado, idParalelo);
      inscripcion.idGrado = idGrado;
      inscripcion.idParalelo = idParalelo;
    }
    if (dto.idUsuarioEstudiante !== undefined) {
      await this.assertEstudiante(dto.idUsuarioEstudiante);
      inscripcion.idUsuarioEstudiante = dto.idUsuarioEstudiante;
    }
    if (dto.fecha !== undefined) {
      inscripcion.fecha = dto.fecha;
    }
    if (dto.estado !== undefined) {
      inscripcion.estado = dto.estado;
    }

    await this.inscripcionRepo.save(inscripcion);
    return this.obtener(idInscripcion);
  }

  private async listarFiltrado(where: FindOptionsWhere<Inscripcion>) {
    const inscripciones = await this.inscripcionRepo.find({
      where,
      relations: RELACIONES_INSCRIPCION,
      order: {
        fecha: 'DESC',
        idInscripcion: 'DESC',
      },
    });
    return inscripciones.map((item) => inscripcionPublico(item));
  }

  private async buscar(idInscripcion: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: RELACIONES_INSCRIPCION,
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    return inscripcion;
  }

  private async assertEstudiante(idUsuarioEstudiante: number): Promise<void> {
    const existe = await this.estudianteRepo.exist({
      where: { idUsuarioEstudiante },
    });
    if (!existe) {
      throw new NotFoundException('Estudiante no encontrado');
    }
  }

  private async assertParalelo(
    idGrado: number,
    idParalelo: number,
  ): Promise<void> {
    const existe = await this.paraleloRepo.exist({
      where: { idGrado, idParalelo },
    });
    if (!existe) {
      throw new NotFoundException('Paralelo no encontrado');
    }
  }
}
