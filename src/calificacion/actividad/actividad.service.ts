import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Categoria } from '../categoria/entities/categoria.entity';
import { ActualizarActividadDto, CrearActividadDto } from './dto/actividad.dto';
import {
  actividadPublico,
  RELACIONES_ACTIVIDAD,
} from './dto/actividad-publico';
import { Actividad } from './entities/actividad.entity';

@Injectable()
export class ActividadService {
  constructor(
    @InjectRepository(Actividad)
    private readonly actividadRepo: Repository<Actividad>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Categoria)
    private readonly categoriaRepo: Repository<Categoria>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
  ) {}

  async crear(dto: CrearActividadDto) {
    await this.assertReferencias(dto);
    const guardado = await this.actividadRepo.save(
      this.actividadRepo.create({
        descripcion: dto.descripcion,
        prioridad: dto.prioridad,
        puntajeMax: dto.puntajeMax.toFixed(2),
        pesoPorcentaje: dto.pesoPorcentaje.toFixed(2),
        fecha: dto.fecha,
        idMateria: dto.idMateria,
        idUsuarioDocente: dto.idUsuarioDocente,
        idTrimestre: dto.idTrimestre,
        idCategoria: dto.idCategoria,
        idGrado: dto.idGrado,
        idParalelo: dto.idParalelo,
      }),
    );
    return this.obtener(guardado.idActividad);
  }

  async listar() {
    const actividades = await this.actividadRepo.find({
      relations: RELACIONES_ACTIVIDAD,
      order: { fecha: 'DESC', idActividad: 'DESC' },
    });
    return actividades.map((item) => actividadPublico(item));
  }

  listarPorDocente(idUsuarioDocente: number) {
    return this.listarFiltrado({ idUsuarioDocente });
  }

  listarPorParalelo(idGrado: number, idParalelo: number) {
    return this.listarFiltrado({ idGrado, idParalelo });
  }

  listarPorMateria(idMateria: number) {
    return this.listarFiltrado({ idMateria });
  }

  listarPorTrimestre(idTrimestre: number) {
    return this.listarFiltrado({ idTrimestre });
  }

  listarPorCategoria(idCategoria: number) {
    return this.listarFiltrado({ idCategoria });
  }

  async obtener(idActividad: number) {
    const actividad = await this.buscar(idActividad);
    return actividadPublico(actividad);
  }

  async actualizar(idActividad: number, dto: ActualizarActividadDto) {
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }

    const refs: CrearActividadDto = {
      descripcion: actividad.descripcion,
      prioridad: actividad.prioridad,
      puntajeMax: Number(actividad.puntajeMax),
      pesoPorcentaje: Number(actividad.pesoPorcentaje),
      fecha: actividad.fecha,
      idMateria: dto.idMateria ?? actividad.idMateria,
      idUsuarioDocente: dto.idUsuarioDocente ?? actividad.idUsuarioDocente,
      idTrimestre: dto.idTrimestre ?? actividad.idTrimestre,
      idCategoria: dto.idCategoria ?? actividad.idCategoria,
      idGrado: dto.idGrado ?? actividad.idGrado,
      idParalelo: dto.idParalelo ?? actividad.idParalelo,
    };
    await this.assertReferencias(refs);

    if (dto.descripcion !== undefined) {
      actividad.descripcion = dto.descripcion;
    }
    if (dto.prioridad !== undefined) {
      actividad.prioridad = dto.prioridad;
    }
    if (dto.puntajeMax !== undefined) {
      actividad.puntajeMax = dto.puntajeMax.toFixed(2);
    }
    if (dto.pesoPorcentaje !== undefined) {
      actividad.pesoPorcentaje = dto.pesoPorcentaje.toFixed(2);
    }
    if (dto.fecha !== undefined) {
      actividad.fecha = dto.fecha;
    }
    actividad.idMateria = refs.idMateria;
    actividad.idUsuarioDocente = refs.idUsuarioDocente;
    actividad.idTrimestre = refs.idTrimestre;
    actividad.idCategoria = refs.idCategoria;
    actividad.idGrado = refs.idGrado;
    actividad.idParalelo = refs.idParalelo;

    await this.actividadRepo.save(actividad);
    return this.obtener(idActividad);
  }

  async eliminar(idActividad: number) {
    const actividad = await this.buscar(idActividad);
    await this.actividadRepo.remove(actividad);
    return { message: 'Actividad eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Actividad>) {
    const actividades = await this.actividadRepo.find({
      where,
      relations: RELACIONES_ACTIVIDAD,
      order: { fecha: 'DESC', idActividad: 'DESC' },
    });
    return actividades.map((item) => actividadPublico(item));
  }

  private async buscar(idActividad: number): Promise<Actividad> {
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
      relations: RELACIONES_ACTIVIDAD,
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }
    return actividad;
  }

  private async assertReferencias(dto: CrearActividadDto): Promise<void> {
    const materia = await this.materiaRepo.exist({
      where: { idMateria: dto.idMateria },
    });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }
    const docente = await this.docenteRepo.exist({
      where: { idUsuarioDocente: dto.idUsuarioDocente },
    });
    if (!docente) {
      throw new NotFoundException('Docente no encontrado');
    }
    const trimestre = await this.trimestreRepo.exist({
      where: { idTrimestre: dto.idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    const categoria = await this.categoriaRepo.exist({
      where: { idCategoria: dto.idCategoria },
    });
    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }
    const paralelo = await this.paraleloRepo.exist({
      where: { idGrado: dto.idGrado, idParalelo: dto.idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
  }
}
