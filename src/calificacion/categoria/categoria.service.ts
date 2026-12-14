import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarCategoriaDto, CrearCategoriaDto } from './dto/categoria.dto';
import { categoriaPublico } from './dto/categoria-publico';
import { Categoria } from './entities/categoria.entity';

@Injectable()
export class CategoriaService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepo: Repository<Categoria>,
  ) {}

  async crear(dto: CrearCategoriaDto) {
    const guardado = await this.categoriaRepo.save(
      this.categoriaRepo.create({
        nombre: dto.nombre.trim(),
        puntajeMax: dto.puntajeMax.toFixed(2),
        descripcion: dto.descripcion,
        fecha: dto.fecha,
      }),
    );
    return this.obtener(guardado.idCategoria);
  }

  async listar() {
    const categorias = await this.categoriaRepo.find({
      order: { fecha: 'DESC', nombre: 'ASC', idCategoria: 'ASC' },
    });
    return categorias.map((categoria) => categoriaPublico(categoria));
  }

  async obtener(idCategoria: number) {
    const categoria = await this.buscar(idCategoria);
    return categoriaPublico(categoria);
  }

  async actualizar(idCategoria: number, dto: ActualizarCategoriaDto) {
    const categoria = await this.categoriaRepo.findOne({
      where: { idCategoria },
    });
    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }
    if (dto.nombre !== undefined) {
      categoria.nombre = dto.nombre.trim();
    }
    if (dto.puntajeMax !== undefined) {
      categoria.puntajeMax = dto.puntajeMax.toFixed(2);
    }
    if (dto.descripcion !== undefined) {
      categoria.descripcion = dto.descripcion;
    }
    if (dto.fecha !== undefined) {
      categoria.fecha = dto.fecha;
    }
    await this.categoriaRepo.save(categoria);
    return this.obtener(idCategoria);
  }

  async eliminar(idCategoria: number) {
    const categoria = await this.buscar(idCategoria);
    await this.categoriaRepo.remove(categoria);
    return { message: 'Categoría eliminada' };
  }

  private async buscar(idCategoria: number): Promise<Categoria> {
    const categoria = await this.categoriaRepo.findOne({
      where: { idCategoria },
    });
    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }
    return categoria;
  }
}
