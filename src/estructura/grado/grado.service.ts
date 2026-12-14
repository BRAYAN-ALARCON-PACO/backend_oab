import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Nivel } from '../nivel/entities/nivel.entity';
import { ActualizarGradoDto, CrearGradoDto } from './dto/grado.dto';
import { gradoPublico, RELACIONES_GRADO } from './dto/grado-publico';
import { Grado } from './entities/grado.entity';

@Injectable()
export class GradoService {
  constructor(
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
  ) {}

  async crear(dto: CrearGradoDto) {
    await this.assertNivel(dto.idNivel);
    const grado = this.gradoRepo.create({
      nombre: dto.nombre.trim(),
      descripcion: dto.descripcion,
      numero: dto.numero,
      idNivel: dto.idNivel,
    });
    const guardado = await this.gradoRepo.save(grado);
    return this.obtener(guardado.idGrado);
  }

  async listar() {
    const grados = await this.gradoRepo.find({
      relations: RELACIONES_GRADO,
      order: { idNivel: 'ASC', numero: 'ASC', idGrado: 'ASC' },
    });
    return grados.map((grado) => gradoPublico(grado));
  }

  async listarPorNivel(idNivel: number) {
    await this.assertNivel(idNivel);
    const grados = await this.gradoRepo.find({
      where: { idNivel },
      relations: RELACIONES_GRADO,
      order: { numero: 'ASC', idGrado: 'ASC' },
    });
    return grados.map((grado) => gradoPublico(grado));
  }

  async obtener(idGrado: number) {
    const grado = await this.buscar(idGrado);
    return gradoPublico(grado);
  }

  async actualizar(idGrado: number, dto: ActualizarGradoDto) {
    const grado = await this.gradoRepo.findOne({ where: { idGrado } });
    if (!grado) {
      throw new NotFoundException('Grado no encontrado');
    }

    if (dto.idNivel !== undefined) {
      await this.assertNivel(dto.idNivel);
      grado.idNivel = dto.idNivel;
    }
    if (dto.nombre !== undefined) {
      grado.nombre = dto.nombre.trim();
    }
    if (dto.descripcion !== undefined) {
      grado.descripcion = dto.descripcion;
    }
    if (dto.numero !== undefined) {
      grado.numero = dto.numero;
    }

    await this.gradoRepo.save(grado);
    return this.obtener(idGrado);
  }

  private async buscar(idGrado: number): Promise<Grado> {
    const grado = await this.gradoRepo.findOne({
      where: { idGrado },
      relations: RELACIONES_GRADO,
    });
    if (!grado) {
      throw new NotFoundException('Grado no encontrado');
    }
    return grado;
  }

  private async assertNivel(idNivel: number): Promise<void> {
    const existe = await this.nivelRepo.exist({ where: { idNivel } });
    if (!existe) {
      throw new NotFoundException('Nivel no encontrado');
    }
  }
}
