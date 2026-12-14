import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { ActualizarTestDto, CrearTestDto } from './dto/test.dto';
import { testPublico } from './dto/test-publico';
import { Test } from './entities/test.entity';

@Injectable()
export class TestService {
  constructor(
    @InjectRepository(Test)
    private readonly testRepo: Repository<Test>,
  ) {}

  async crear(dto: CrearTestDto) {
    const guardado = await this.testRepo.save(
      this.testRepo.create({
        nombre: dto.nombre,
        tipo: dto.tipo,
        descripcion: dto.descripcion,
      }),
    );
    return this.obtener(guardado.idTest);
  }

  async listar() {
    const registros = await this.testRepo.find({
      order: { nombre: 'ASC', idTest: 'ASC' },
    });
    return registros.map((item) => testPublico(item));
  }

  async listarPorTipo(tipo: string) {
    return this.listarFiltrado({ tipo: tipo.trim() });
  }

  async obtener(idTest: number) {
    const registro = await this.buscar(idTest);
    return testPublico(registro);
  }

  async actualizar(idTest: number, dto: ActualizarTestDto) {
    const registro = await this.testRepo.findOne({
      where: { idTest },
    });
    if (!registro) {
      throw new NotFoundException('Test no encontrado');
    }
    if (dto.nombre !== undefined) {
      registro.nombre = dto.nombre;
    }
    if (dto.tipo !== undefined) {
      registro.tipo = dto.tipo;
    }
    if (dto.descripcion !== undefined) {
      registro.descripcion = dto.descripcion;
    }
    await this.testRepo.save(registro);
    return this.obtener(idTest);
  }

  async eliminar(idTest: number) {
    const registro = await this.buscar(idTest);
    await this.testRepo.remove(registro);
    return { message: 'Test eliminado' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Test>) {
    const registros = await this.testRepo.find({
      where,
      order: { nombre: 'ASC', idTest: 'ASC' },
    });
    return registros.map((item) => testPublico(item));
  }

  private async buscar(idTest: number): Promise<Test> {
    const registro = await this.testRepo.findOne({
      where: { idTest },
    });
    if (!registro) {
      throw new NotFoundException('Test no encontrado');
    }
    return registro;
  }
}
