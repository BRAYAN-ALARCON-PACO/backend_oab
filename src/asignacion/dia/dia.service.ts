import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarDiaDto, CrearDiaDto } from './dto/dia.dto';
import { diaPublico } from './dto/dia-publico';
import { Dia } from './entities/dia.entity';

@Injectable()
export class DiaService {
  constructor(
    @InjectRepository(Dia)
    private readonly diaRepo: Repository<Dia>,
  ) {}

  async crear(dto: CrearDiaDto) {
    const nombre = dto.nombre.trim();
    await this.assertNombreDisponible(nombre);
    const guardado = await this.diaRepo.save(
      this.diaRepo.create({ nombre }),
    );
    return this.obtener(guardado.idDia);
  }

  async listar() {
    const dias = await this.diaRepo.find({
      order: { idDia: 'ASC' },
    });
    return dias.map((dia) => diaPublico(dia));
  }

  async obtener(idDia: number) {
    const dia = await this.buscar(idDia);
    return diaPublico(dia);
  }

  async actualizar(idDia: number, dto: ActualizarDiaDto) {
    const dia = await this.diaRepo.findOne({ where: { idDia } });
    if (!dia) {
      throw new NotFoundException('Día no encontrado');
    }
    if (dto.nombre !== undefined) {
      const nombre = dto.nombre.trim();
      if (nombre !== dia.nombre) {
        await this.assertNombreDisponible(nombre);
        dia.nombre = nombre;
      }
    }
    await this.diaRepo.save(dia);
    return this.obtener(idDia);
  }

  private async buscar(idDia: number): Promise<Dia> {
    const dia = await this.diaRepo.findOne({ where: { idDia } });
    if (!dia) {
      throw new NotFoundException('Día no encontrado');
    }
    return dia;
  }

  private async assertNombreDisponible(nombre: string): Promise<void> {
    const existente = await this.diaRepo.findOne({ where: { nombre } });
    if (existente) {
      throw new ConflictException('Ya existe un día con ese nombre');
    }
  }
}