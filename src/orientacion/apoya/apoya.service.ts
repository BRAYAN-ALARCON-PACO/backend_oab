import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import {
  ActualizarApoyaDto,
  ClaveApoyaDto,
  CrearApoyaDto,
} from './dto/apoya.dto';
import { apoyaPublico, RELACIONES_APOYA } from './dto/apoya-publico';
import { Apoya } from './entities/apoya.entity';

const TIPO_TEST_HEXACO = 'HEXACO';
const TIPO_TEST_RIASEC = 'RIASEC';

@Injectable()
export class ApoyaService {
  constructor(
    @InjectRepository(Apoya)
    private readonly apoyaRepo: Repository<Apoya>,
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
  ) {}

  async crear(dto: CrearApoyaDto) {
    if (dto.idDimensionHexaco === dto.idDimensionRiasec) {
      throw new BadRequestException(
        'La dimensión HEXACO y la RIASEC deben ser distintas',
      );
    }
    await this.assertDimensionHexaco(dto.idDimensionHexaco);
    await this.assertDimensionRiasec(dto.idDimensionRiasec);

    const existente = await this.apoyaRepo.findOne({
      where: this.claveWhere(dto),
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe un peso entre esas dimensiones HEXACO y RIASEC',
      );
    }

    await this.apoyaRepo.save(
      this.apoyaRepo.create({
        idDimensionHexaco: dto.idDimensionHexaco,
        idDimensionRiasec: dto.idDimensionRiasec,
        peso: dto.peso,
      }),
    );
    return this.obtenerPorClave(dto);
  }

  async listar() {
    const registros = await this.apoyaRepo.find({
      relations: RELACIONES_APOYA,
      order: {
        idDimensionHexaco: 'ASC',
        idDimensionRiasec: 'ASC',
      },
    });
    return registros.map((registro) => apoyaPublico(registro));
  }

  async listarPorDimensionHexaco(idDimensionHexaco: number) {
    await this.assertDimensionHexaco(idDimensionHexaco);
    return this.listarFiltrado({ idDimensionHexaco });
  }

  async listarPorDimensionRiasec(idDimensionRiasec: number) {
    await this.assertDimensionRiasec(idDimensionRiasec);
    return this.listarFiltrado({ idDimensionRiasec });
  }

  async obtenerPorClave(clave: ClaveApoyaDto) {
    const registro = await this.buscar(clave);
    return apoyaPublico(registro);
  }

  async actualizar(clave: ClaveApoyaDto, dto: ActualizarApoyaDto) {
    const registro = await this.buscar(clave);
    registro.peso = dto.peso;
    await this.apoyaRepo.save(registro);
    return this.obtenerPorClave(clave);
  }

  async eliminar(clave: ClaveApoyaDto) {
    const registro = await this.buscar(clave);
    await this.apoyaRepo.remove(registro);
    return { message: 'Relación HEXACO-RIASEC eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Apoya>) {
    const registros = await this.apoyaRepo.find({
      where,
      relations: RELACIONES_APOYA,
      order: {
        idDimensionHexaco: 'ASC',
        idDimensionRiasec: 'ASC',
      },
    });
    return registros.map((registro) => apoyaPublico(registro));
  }

  private claveWhere(clave: ClaveApoyaDto): FindOptionsWhere<Apoya> {
    return {
      idDimensionHexaco: clave.idDimensionHexaco,
      idDimensionRiasec: clave.idDimensionRiasec,
    };
  }

  private async buscar(clave: ClaveApoyaDto): Promise<Apoya> {
    const registro = await this.apoyaRepo.findOne({
      where: this.claveWhere(clave),
      relations: RELACIONES_APOYA,
    });
    if (!registro) {
      throw new NotFoundException(
        'No existe relación entre las dimensiones HEXACO y RIASEC indicadas',
      );
    }
    return registro;
  }

  private async assertDimensionHexaco(
    idDimensionHexaco: number,
  ): Promise<void> {
    await this.assertDimensionDeTipo(
      idDimensionHexaco,
      TIPO_TEST_HEXACO,
      'HEXACO',
    );
  }

  private async assertDimensionRiasec(
    idDimensionRiasec: number,
  ): Promise<void> {
    await this.assertDimensionDeTipo(
      idDimensionRiasec,
      TIPO_TEST_RIASEC,
      'RIASEC',
    );
  }

  private async assertDimensionDeTipo(
    idDimension: number,
    tipoEsperado: string,
    etiqueta: string,
  ): Promise<void> {
    const dimension = await this.dimensionRepo.findOne({
      where: { idDimension },
      relations: { test: true },
    });
    if (!dimension) {
      throw new NotFoundException(`Dimensión ${etiqueta} no encontrada`);
    }
    const tipo = dimension.test?.tipo?.trim().toUpperCase();
    if (tipo !== tipoEsperado) {
      throw new BadRequestException(
        `La dimensión indicada como ${etiqueta} debe pertenecer a un test de tipo ${tipoEsperado}`,
      );
    }
  }
}
