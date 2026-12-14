import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarTrimestreDto, CrearTrimestreDto } from './dto/trimestre.dto';
import { trimestrePublico } from './dto/trimestre-publico';
import { Trimestre } from './entities/trimestre.entity';

@Injectable()
export class TrimestreService {
  constructor(
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  async crear(dto: CrearTrimestreDto) {
    this.assertRangoFechas(dto.fechaIni, dto.fechaFin);
    const guardado = await this.trimestreRepo.save(
      this.trimestreRepo.create({
        fechaIni: dto.fechaIni,
        fechaFin: dto.fechaFin,
        estado: dto.estado ?? false,
        observacion: dto.observacion,
        numero: dto.numero,
      }),
    );
    return this.obtener(guardado.idTrimestre);
  }

  async listar() {
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC', idTrimestre: 'ASC' },
    });
    return trimestres.map((trimestre) => trimestrePublico(trimestre));
  }

  async obtener(idTrimestre: number) {
    const trimestre = await this.buscar(idTrimestre);
    return trimestrePublico(trimestre);
  }

  async actualizar(idTrimestre: number, dto: ActualizarTrimestreDto) {
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }

    const fechaIni = dto.fechaIni ?? trimestre.fechaIni;
    const fechaFin = dto.fechaFin ?? trimestre.fechaFin;
    this.assertRangoFechas(fechaIni, fechaFin);

    if (dto.fechaIni !== undefined) {
      trimestre.fechaIni = dto.fechaIni;
    }
    if (dto.fechaFin !== undefined) {
      trimestre.fechaFin = dto.fechaFin;
    }
    if (dto.estado !== undefined) {
      trimestre.estado = dto.estado;
    }
    if (dto.observacion !== undefined) {
      trimestre.observacion = dto.observacion;
    }
    if (dto.numero !== undefined) {
      trimestre.numero = dto.numero;
    }

    await this.trimestreRepo.save(trimestre);
    return this.obtener(idTrimestre);
  }

  private async buscar(idTrimestre: number): Promise<Trimestre> {
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    return trimestre;
  }

  private assertRangoFechas(fechaIni: string, fechaFin: string): void {
    if (fechaFin < fechaIni) {
      throw new BadRequestException(
        'La fecha de fin no puede ser anterior a la fecha de inicio',
      );
    }
  }
}
