import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Carrera } from '../carrera/entities/carrera.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import {
  ActualizarAsociaDto,
  ClaveAsociaDto,
  CrearAsociaDto,
} from './dto/asocia.dto';
import { asociaPublico, RELACIONES_ASOCIA } from './dto/asocia-publico';
import { Asocia } from './entities/asocia.entity';

@Injectable()
export class AsociaService {
  constructor(
    @InjectRepository(Asocia)
    private readonly asociaRepo: Repository<Asocia>,
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
    @InjectRepository(Carrera)
    private readonly carreraRepo: Repository<Carrera>,
  ) {}

  async crear(dto: CrearAsociaDto) {
    await this.assertDimension(dto.idDimension);
    await this.assertCarrera(dto.idCarrera);

    const existente = await this.asociaRepo.findOne({
      where: this.claveWhere(dto),
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe un peso de carrera para esa dimensión',
      );
    }

    await this.asociaRepo.save(
      this.asociaRepo.create({
        idDimension: dto.idDimension,
        idCarrera: dto.idCarrera,
        peso: dto.peso,
      }),
    );
    return this.obtenerPorClave(dto);
  }

  async listar() {
    const registros = await this.asociaRepo.find({
      relations: RELACIONES_ASOCIA,
      order: {
        idDimension: 'ASC',
        idCarrera: 'ASC',
      },
    });
    return registros.map((registro) => asociaPublico(registro));
  }

  async listarPorDimension(idDimension: number) {
    await this.assertDimension(idDimension);
    return this.listarFiltrado({ idDimension });
  }

  async listarPorCarrera(idCarrera: number) {
    await this.assertCarrera(idCarrera);
    return this.listarFiltrado({ idCarrera });
  }

  async obtenerPorClave(clave: ClaveAsociaDto) {
    const registro = await this.buscar(clave);
    return asociaPublico(registro);
  }

  async actualizar(clave: ClaveAsociaDto, dto: ActualizarAsociaDto) {
    const registro = await this.buscar(clave);
    registro.peso = dto.peso;
    await this.asociaRepo.save(registro);
    return this.obtenerPorClave(clave);
  }

  async eliminar(clave: ClaveAsociaDto) {
    const registro = await this.buscar(clave);
    await this.asociaRepo.remove(registro);
    return { message: 'Relación dimensión-carrera eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Asocia>) {
    const registros = await this.asociaRepo.find({
      where,
      relations: RELACIONES_ASOCIA,
      order: {
        idDimension: 'ASC',
        idCarrera: 'ASC',
      },
    });
    return registros.map((registro) => asociaPublico(registro));
  }

  private claveWhere(clave: ClaveAsociaDto): FindOptionsWhere<Asocia> {
    return {
      idDimension: clave.idDimension,
      idCarrera: clave.idCarrera,
    };
  }

  private async buscar(clave: ClaveAsociaDto): Promise<Asocia> {
    const registro = await this.asociaRepo.findOne({
      where: this.claveWhere(clave),
      relations: RELACIONES_ASOCIA,
    });
    if (!registro) {
      throw new NotFoundException(
        'No existe relación entre la dimensión y la carrera indicadas',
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

  private async assertCarrera(idCarrera: number): Promise<void> {
    const existe = await this.carreraRepo.exist({ where: { idCarrera } });
    if (!existe) {
      throw new NotFoundException('Carrera no encontrada');
    }
  }
}
