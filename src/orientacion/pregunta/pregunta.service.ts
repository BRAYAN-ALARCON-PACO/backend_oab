import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import { ActualizarPreguntaDto, CrearPreguntaDto } from './dto/pregunta.dto';
import {
  preguntaPublico,
  RELACIONES_PREGUNTA,
} from './dto/pregunta-publico';
import { Pregunta } from './entities/pregunta.entity';

@Injectable()
export class PreguntaService {
  constructor(
    @InjectRepository(Pregunta)
    private readonly preguntaRepo: Repository<Pregunta>,
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
  ) {}

  async crear(dto: CrearPreguntaDto) {
    await this.assertDimension(dto.idDimension);
    await this.assertOrdenUnico(dto.idDimension, dto.orden);

    const guardado = await this.preguntaRepo.save(
      this.preguntaRepo.create({
        enunciado: dto.enunciado,
        esInvertida: dto.esInvertida ?? false,
        orden: dto.orden,
        activa: dto.activa ?? true,
        idDimension: dto.idDimension,
      }),
    );
    return this.obtener(guardado.idPregunta);
  }

  async listar() {
    const registros = await this.preguntaRepo.find({
      relations: RELACIONES_PREGUNTA,
      order: {
        idDimension: 'ASC',
        orden: 'ASC',
        idPregunta: 'ASC',
      },
    });
    return registros.map((item) => preguntaPublico(item));
  }

  async listarPorDimension(idDimension: number) {
    await this.assertDimension(idDimension);
    return this.listarFiltrado({ idDimension });
  }

  async obtener(idPregunta: number) {
    const registro = await this.buscar(idPregunta);
    return preguntaPublico(registro);
  }

  async actualizar(idPregunta: number, dto: ActualizarPreguntaDto) {
    const pregunta = await this.preguntaRepo.findOne({
      where: { idPregunta },
    });
    if (!pregunta) {
      throw new NotFoundException('Pregunta no encontrada');
    }

    const idDimension = dto.idDimension ?? pregunta.idDimension;
    const orden = dto.orden ?? pregunta.orden;

    if (dto.idDimension !== undefined) {
      await this.assertDimension(idDimension);
    }
    if (
      dto.orden !== undefined ||
      (dto.idDimension !== undefined &&
        (idDimension !== pregunta.idDimension || orden !== pregunta.orden))
    ) {
      if (orden !== pregunta.orden || idDimension !== pregunta.idDimension) {
        await this.assertOrdenUnico(idDimension, orden, idPregunta);
      }
      pregunta.orden = orden;
      pregunta.idDimension = idDimension;
    }

    if (dto.enunciado !== undefined) {
      pregunta.enunciado = dto.enunciado;
    }
    if (dto.esInvertida !== undefined) {
      pregunta.esInvertida = dto.esInvertida;
    }
    if (dto.activa !== undefined) {
      pregunta.activa = dto.activa;
    }

    await this.preguntaRepo.save(pregunta);
    return this.obtener(idPregunta);
  }

  async eliminar(idPregunta: number) {
    const pregunta = await this.buscar(idPregunta);
    await this.preguntaRepo.remove(pregunta);
    return { message: 'Pregunta eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Pregunta>) {
    const registros = await this.preguntaRepo.find({
      where,
      relations: RELACIONES_PREGUNTA,
      order: { orden: 'ASC', idPregunta: 'ASC' },
    });
    return registros.map((item) => preguntaPublico(item));
  }

  private async buscar(idPregunta: number): Promise<Pregunta> {
    const registro = await this.preguntaRepo.findOne({
      where: { idPregunta },
      relations: RELACIONES_PREGUNTA,
    });
    if (!registro) {
      throw new NotFoundException('Pregunta no encontrada');
    }
    return registro;
  }

  private async assertDimension(idDimension: number): Promise<void> {
    const existe = await this.dimensionRepo.exist({ where: { idDimension } });
    if (!existe) {
      throw new NotFoundException('Dimensión no encontrada');
    }
  }

  private async assertOrdenUnico(
    idDimension: number,
    orden: number,
    excluirIdPregunta?: number,
  ): Promise<void> {
    const existente = await this.preguntaRepo.findOne({
      where: { idDimension, orden },
    });
    if (
      existente &&
      (excluirIdPregunta === undefined ||
        existente.idPregunta !== excluirIdPregunta)
    ) {
      throw new ConflictException(
        'Ya existe una pregunta con ese orden en la dimensión indicada',
      );
    }
  }
}