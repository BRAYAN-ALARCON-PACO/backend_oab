import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { carreraPublico } from './dto/carrera-publico';
import { ActualizarCarreraDto, CrearCarreraDto } from './dto/carrera.dto';
import { Carrera } from './entities/carrera.entity';

@Injectable()
export class CarreraService {
  constructor(
    @InjectRepository(Carrera)
    private readonly carreraRepo: Repository<Carrera>,
  ) {}

  async crear(dto: CrearCarreraDto) {
    const guardado = await this.carreraRepo.save(
      this.carreraRepo.create({
        nombre: dto.nombre,
        descripcion: dto.descripcion,
      }),
    );
    return this.obtener(guardado.idCarrera);
  }

  async listar() {
    const registros = await this.carreraRepo.find({
      order: { nombre: 'ASC', idCarrera: 'ASC' },
    });
    return registros.map((item) => carreraPublico(item));
  }

  async obtener(idCarrera: number) {
    const registro = await this.buscar(idCarrera);
    return carreraPublico(registro);
  }

  async actualizar(idCarrera: number, dto: ActualizarCarreraDto) {
    const registro = await this.carreraRepo.findOne({
      where: { idCarrera },
    });
    if (!registro) {
      throw new NotFoundException('Carrera no encontrada');
    }
    if (dto.nombre !== undefined) {
      registro.nombre = dto.nombre;
    }
    if (dto.descripcion !== undefined) {
      registro.descripcion = dto.descripcion;
    }
    await this.carreraRepo.save(registro);
    return this.obtener(idCarrera);
  }

  async eliminar(idCarrera: number) {
    const registro = await this.buscar(idCarrera);
    await this.carreraRepo.remove(registro);
    return { message: 'Carrera eliminada' };
  }

  private async buscar(idCarrera: number): Promise<Carrera> {
    const registro = await this.carreraRepo.findOne({
      where: { idCarrera },
    });
    if (!registro) {
      throw new NotFoundException('Carrera no encontrada');
    }
    return registro;
  }
}
