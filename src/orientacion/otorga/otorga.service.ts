import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import {
  ActualizarOtorgaDto,
  ClaveOtorgaDto,
  CrearOtorgaDto,
} from './dto/otorga.dto';
import { otorgaPublico, RELACIONES_OTORGA } from './dto/otorga-publico';
import { Otorga } from './entities/otorga.entity';

@Injectable()
export class OtorgaService {
  constructor(
    @InjectRepository(Otorga)
    private readonly otorgaRepo: Repository<Otorga>,
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
  ) {}

  async crear(dto: CrearOtorgaDto) {
    await this.assertDimension(dto.idDimension);
    await this.assertMateria(dto.idMateria);

    const existente = await this.otorgaRepo.findOne({
      where: this.claveWhere(dto),
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe un peso de materia para esa dimensión',
      );
    }

    await this.otorgaRepo.save(
      this.otorgaRepo.create({
        idDimension: dto.idDimension,
        idMateria: dto.idMateria,
        peso: dto.peso,
      }),
    );
    return this.obtenerPorClave(dto);
  }

  async listar() {
    const registros = await this.otorgaRepo.find({
      relations: RELACIONES_OTORGA,
      order: {
        idDimension: 'ASC',
        idMateria: 'ASC',
      },
    });
    return registros.map((registro) => otorgaPublico(registro));
  }

  async listarPorDimension(idDimension: number) {
    await this.assertDimension(idDimension);
    return this.listarFiltrado({ idDimension });
  }

  async listarPorMateria(idMateria: number) {
    await this.assertMateria(idMateria);
    return this.listarFiltrado({ idMateria });
  }

  async obtenerPorClave(clave: ClaveOtorgaDto) {
    const registro = await this.buscar(clave);
    return otorgaPublico(registro);
  }

  async actualizar(clave: ClaveOtorgaDto, dto: ActualizarOtorgaDto) {
    const registro = await this.buscar(clave);
    registro.peso = dto.peso;
    await this.otorgaRepo.save(registro);
    return this.obtenerPorClave(clave);
  }

  async eliminar(clave: ClaveOtorgaDto) {
    const registro = await this.buscar(clave);
    await this.otorgaRepo.remove(registro);
    return { message: 'Relación dimensión-materia eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Otorga>) {
    const registros = await this.otorgaRepo.find({
      where,
      relations: RELACIONES_OTORGA,
      order: {
        idDimension: 'ASC',
        idMateria: 'ASC',
      },
    });
    return registros.map((registro) => otorgaPublico(registro));
  }

  private claveWhere(clave: ClaveOtorgaDto): FindOptionsWhere<Otorga> {
    return {
      idDimension: clave.idDimension,
      idMateria: clave.idMateria,
    };
  }

  private async buscar(clave: ClaveOtorgaDto): Promise<Otorga> {
    const registro = await this.otorgaRepo.findOne({
      where: this.claveWhere(clave),
      relations: RELACIONES_OTORGA,
    });
    if (!registro) {
      throw new NotFoundException(
        'No existe relación entre la dimensión y la materia indicadas',
      );
    }
    return registro;
  }

  private async assertDimension(idDimension: number): Promise<void> {
    const existe = await this.dimensionRepo.exist({ where: { idDimension } });
    if (!existe) {
      throw new NotFoundException('Dimensión no encontrada');
    }
  }

  private async assertMateria(idMateria: number): Promise<void> {
    const existe = await this.materiaRepo.exist({ where: { idMateria } });
    if (!existe) {
      throw new NotFoundException('Materia no encontrada');
    }
  }
}
