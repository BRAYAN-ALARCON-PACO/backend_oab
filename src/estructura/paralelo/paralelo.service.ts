import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Grado } from '../grado/entities/grado.entity';
import { ActualizarParaleloDto, CrearParaleloDto } from './dto/paralelo.dto';
import { paraleloPublico, RELACIONES_PARALELO } from './dto/paralelo-publico';
import { Paralelo } from './entities/paralelo.entity';

@Injectable()
export class ParaleloService {
  constructor(
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
  ) {}

  async crear(dto: CrearParaleloDto) {
    await this.assertGrado(dto.idGrado);
    const existente = await this.paraleloRepo.findOne({
      where: { idGrado: dto.idGrado, idParalelo: dto.idParalelo },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe un paralelo con ese id en el grado indicado',
      );
    }
    await this.paraleloRepo.save(
      this.paraleloRepo.create({
        idGrado: dto.idGrado,
        idParalelo: dto.idParalelo,
        nombre: dto.nombre.trim(),
        descripcion: dto.descripcion,
      }),
    );
    return this.obtener(dto.idGrado, dto.idParalelo);
  }

  async listar() {
    const paralelos = await this.paraleloRepo.find({
      relations: RELACIONES_PARALELO,
      order: {
        idGrado: 'ASC',
        idParalelo: 'ASC',
      },
    });
    return paralelos.map((paralelo) => paraleloPublico(paralelo));
  }

  async listarPorGrado(idGrado: number) {
    await this.assertGrado(idGrado);
    const paralelos = await this.paraleloRepo.find({
      where: { idGrado },
      relations: RELACIONES_PARALELO,
      order: { idParalelo: 'ASC' },
    });
    return paralelos.map((paralelo) => paraleloPublico(paralelo));
  }

  async obtener(idGrado: number, idParalelo: number) {
    const paralelo = await this.buscar(idGrado, idParalelo);
    return paraleloPublico(paralelo);
  }

  async actualizar(
    idGrado: number,
    idParalelo: number,
    dto: ActualizarParaleloDto,
  ) {
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
    if (dto.nombre !== undefined) {
      paralelo.nombre = dto.nombre.trim();
    }
    if (dto.descripcion !== undefined) {
      paralelo.descripcion = dto.descripcion;
    }
    await this.paraleloRepo.save(paralelo);
    return this.obtener(idGrado, idParalelo);
  }

  async eliminar(idGrado: number, idParalelo: number) {
    const paralelo = await this.buscar(idGrado, idParalelo);
    await this.paraleloRepo.remove(paralelo);
    return { message: 'Paralelo eliminado' };
  }

  private async buscar(idGrado: number, idParalelo: number): Promise<Paralelo> {
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
      relations: RELACIONES_PARALELO,
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
    return paralelo;
  }

  private async assertGrado(idGrado: number): Promise<void> {
    const existe = await this.gradoRepo.exist({ where: { idGrado } });
    if (!existe) {
      throw new NotFoundException('Grado no encontrado');
    }
  }
}
