import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { ClaveAsesoraDto, CrearAsesoraDto } from './dto/asesora.dto';
import { asesoraPublico, RELACIONES_ASESORA } from './dto/asesora-publico';
import { Asesora } from './entities/asesora.entity';

@Injectable()
export class AsesoraService {
  constructor(
    @InjectRepository(Asesora)
    private readonly asesoraRepo: Repository<Asesora>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
  ) {}

  async crear(dto: CrearAsesoraDto) {
    await this.assertReferencias(dto);
    const existente = await this.asesoraRepo.findOne({
      where: this.claveWhere(dto),
    });
    if (existente) {
      throw new ConflictException('Ya existe esa asignación de asesoría');
    }
    await this.asesoraRepo.save(this.asesoraRepo.create(dto));
    return this.obtenerPorClave(dto);
  }

  async listar() {
    const registros = await this.asesoraRepo.find({
      relations: RELACIONES_ASESORA,
      order: {
        fecha: 'ASC',
        idGrado: 'ASC',
        idParalelo: 'ASC',
        idUsuarioDocente: 'ASC',
      },
    });
    return registros.map((registro) => asesoraPublico(registro));
  }

  listarPorDocente(idUsuarioDocente: number) {
    return this.listarFiltrado({ idUsuarioDocente });
  }

  listarPorParalelo(idGrado: number, idParalelo: number) {
    return this.listarFiltrado({ idGrado, idParalelo });
  }

  async obtenerPorClave(clave: ClaveAsesoraDto) {
    const registro = await this.buscar(clave);
    return asesoraPublico(registro);
  }

  async eliminar(clave: ClaveAsesoraDto) {
    const registro = await this.buscar(clave);
    await this.asesoraRepo.remove(registro);
    return { message: 'Asignación de asesoría eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Asesora>) {
    const registros = await this.asesoraRepo.find({
      where,
      relations: RELACIONES_ASESORA,
      order: {
        fecha: 'ASC',
        idGrado: 'ASC',
        idParalelo: 'ASC',
        idUsuarioDocente: 'ASC',
      },
    });
    return registros.map((registro) => asesoraPublico(registro));
  }

  private async buscar(clave: ClaveAsesoraDto): Promise<Asesora> {
    const registro = await this.asesoraRepo.findOne({
      where: this.claveWhere(clave),
      relations: RELACIONES_ASESORA,
    });
    if (!registro) {
      throw new NotFoundException('Asignación de asesoría no encontrada');
    }
    return registro;
  }

  private claveWhere(clave: ClaveAsesoraDto): FindOptionsWhere<Asesora> {
    return {
      idUsuarioDocente: clave.idUsuarioDocente,
      idGrado: clave.idGrado,
      idParalelo: clave.idParalelo,
      fecha: clave.fecha,
    };
  }

  private async assertReferencias(dto: CrearAsesoraDto): Promise<void> {
    const docente = await this.docenteRepo.exist({
      where: { idUsuarioDocente: dto.idUsuarioDocente },
    });
    if (!docente) {
      throw new NotFoundException('Docente no encontrado');
    }
    const paralelo = await this.paraleloRepo.exist({
      where: { idGrado: dto.idGrado, idParalelo: dto.idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
  }
}
