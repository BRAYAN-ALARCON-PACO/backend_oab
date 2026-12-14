import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Test } from '../test/entities/test.entity';
import { ActualizarDimensionDto, CrearDimensionDto } from './dto/dimension.dto';
import {
  dimensionPublico,
  RELACIONES_DIMENSION,
} from './dto/dimension-publico';
import { Dimension } from './entities/dimension.entity';

@Injectable()
export class DimensionService {
  constructor(
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
    @InjectRepository(Test)
    private readonly testRepo: Repository<Test>,
  ) {}

  async crear(dto: CrearDimensionDto) {
    await this.assertTest(dto.idTest);
    await this.assertCodigoUnico(dto.idTest, dto.codigo);

    const guardado = await this.dimensionRepo.save(
      this.dimensionRepo.create({
        descripcion: dto.descripcion,
        codigo: dto.codigo,
        nombre: dto.nombre,
        idTest: dto.idTest,
      }),
    );
    return this.obtener(guardado.idDimension);
  }

  async listar() {
    const registros = await this.dimensionRepo.find({
      relations: RELACIONES_DIMENSION,
      order: { idTest: 'ASC', nombre: 'ASC', idDimension: 'ASC' },
    });
    return registros.map((item) => dimensionPublico(item));
  }

  async listarPorTest(idTest: number) {
    await this.assertTest(idTest);
    return this.listarFiltrado({ idTest });
  }

  async obtener(idDimension: number) {
    const registro = await this.buscar(idDimension);
    return dimensionPublico(registro);
  }

  async actualizar(idDimension: number, dto: ActualizarDimensionDto) {
    const dimension = await this.dimensionRepo.findOne({
      where: { idDimension },
    });
    if (!dimension) {
      throw new NotFoundException('Dimensión no encontrada');
    }

    const idTest = dto.idTest ?? dimension.idTest;
    if (dto.idTest !== undefined) {
      await this.assertTest(idTest);
      dimension.idTest = idTest;
    }

    const codigo = dto.codigo ?? dimension.codigo;
    if (dto.codigo !== undefined && codigo !== dimension.codigo) {
      await this.assertCodigoUnico(idTest, codigo, idDimension);
      dimension.codigo = codigo;
    } else if (dto.idTest !== undefined && codigo === dimension.codigo) {
      await this.assertCodigoUnico(idTest, codigo, idDimension);
    }

    if (dto.nombre !== undefined) {
      dimension.nombre = dto.nombre;
    }
    if (dto.descripcion !== undefined) {
      dimension.descripcion = dto.descripcion;
    }

    await this.dimensionRepo.save(dimension);
    return this.obtener(idDimension);
  }

  async eliminar(idDimension: number) {
    const dimension = await this.buscar(idDimension);
    await this.dimensionRepo.remove(dimension);
    return { message: 'Dimensión eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Dimension>) {
    const registros = await this.dimensionRepo.find({
      where,
      relations: RELACIONES_DIMENSION,
      order: { nombre: 'ASC', idDimension: 'ASC' },
    });
    return registros.map((item) => dimensionPublico(item));
  }

  private async buscar(idDimension: number): Promise<Dimension> {
    const registro = await this.dimensionRepo.findOne({
      where: { idDimension },
      relations: RELACIONES_DIMENSION,
    });
    if (!registro) {
      throw new NotFoundException('Dimensión no encontrada');
    }
    return registro;
  }

  private async assertTest(idTest: number): Promise<void> {
    const existe = await this.testRepo.exist({ where: { idTest } });
    if (!existe) {
      throw new NotFoundException('Test no encontrado');
    }
  }

  private async assertCodigoUnico(
    idTest: number,
    codigo: string,
    excluirIdDimension?: number,
  ): Promise<void> {
    const existente = await this.dimensionRepo.findOne({
      where: { idTest, codigo },
    });
    if (
      existente &&
      (excluirIdDimension === undefined ||
        existente.idDimension !== excluirIdDimension)
    ) {
      throw new ConflictException(
        'Ya existe una dimensión con ese código en el test indicado',
      );
    }
  }
}
