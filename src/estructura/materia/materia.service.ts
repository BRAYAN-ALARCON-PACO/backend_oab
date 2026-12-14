import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarMateriaDto, CrearMateriaDto } from './dto/materia.dto';
import { materiaPublico } from './dto/materia-publico';
import { Materia } from './entities/materia.entity';

@Injectable()
export class MateriaService {
  constructor(
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
  ) {}

  async crear(dto: CrearMateriaDto) {
    const guardado = await this.materiaRepo.save(
      this.materiaRepo.create({
        nombre: dto.nombre.trim(),
        descripcion: dto.descripcion,
        cargaHoraria: dto.cargaHoraria,
      }),
    );
    return this.obtener(guardado.idMateria);
  }

  async listar() {
    const materias = await this.materiaRepo.find({
      order: { nombre: 'ASC', idMateria: 'ASC' },
    });
    return materias.map((materia) => materiaPublico(materia));
  }

  async obtener(idMateria: number) {
    const materia = await this.buscar(idMateria);
    return materiaPublico(materia);
  }

  async actualizar(idMateria: number, dto: ActualizarMateriaDto) {
    const materia = await this.materiaRepo.findOne({ where: { idMateria } });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }
    if (dto.nombre !== undefined) {
      materia.nombre = dto.nombre.trim();
    }
    if (dto.descripcion !== undefined) {
      materia.descripcion = dto.descripcion;
    }
    if (dto.cargaHoraria !== undefined) {
      materia.cargaHoraria = dto.cargaHoraria;
    }
    await this.materiaRepo.save(materia);
    return this.obtener(idMateria);
  }

  private async buscar(idMateria: number): Promise<Materia> {
    const materia = await this.materiaRepo.findOne({ where: { idMateria } });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }
    return materia;
  }
}
