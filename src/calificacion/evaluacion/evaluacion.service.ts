import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Actividad } from '../actividad/entities/actividad.entity';
import {
  ActualizarEvaluacionDto,
  CrearEvaluacionDto,
} from './dto/evaluacion.dto';
import {
  evaluacionPublico,
  RELACIONES_EVALUACION,
} from './dto/evaluacion-publico';
import { Evaluacion } from './entities/evaluacion.entity';

@Injectable()
export class EvaluacionService {
  constructor(
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepo: Repository<Evaluacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Actividad)
    private readonly actividadRepo: Repository<Actividad>,
  ) {}

  async crear(dto: CrearEvaluacionDto) {
    const { inscripcion, actividad } = await this.assertContexto(
      dto.idInscripcion,
      dto.idActividad,
    );
    this.assertParaleloCoincide(inscripcion, actividad);
    this.assertNotaValida(dto.nota, actividad);

    const existente = await this.evaluacionRepo.findOne({
      where: {
        idInscripcion: dto.idInscripcion,
        idActividad: dto.idActividad,
      },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe una evaluación para esa inscripción y actividad',
      );
    }

    const guardado = await this.evaluacionRepo.save(
      this.evaluacionRepo.create({
        nota: dto.nota.toFixed(2),
        idInscripcion: dto.idInscripcion,
        idActividad: dto.idActividad,
      }),
    );
    return this.obtener(guardado.idEvaluacion);
  }

  async listar() {
    const evaluaciones = await this.evaluacionRepo.find({
      relations: RELACIONES_EVALUACION,
      order: { idEvaluacion: 'DESC' },
    });
    return evaluaciones.map((item) => evaluacionPublico(item));
  }

  listarPorInscripcion(idInscripcion: number) {
    return this.listarFiltrado({ idInscripcion });
  }

  listarPorActividad(idActividad: number) {
    return this.listarFiltrado({ idActividad });
  }

  async obtener(idEvaluacion: number) {
    const evaluacion = await this.buscar(idEvaluacion);
    return evaluacionPublico(evaluacion);
  }

  async actualizar(idEvaluacion: number, dto: ActualizarEvaluacionDto) {
    const evaluacion = await this.evaluacionRepo.findOne({
      where: { idEvaluacion },
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    if (dto.nota === undefined) {
      return this.obtener(idEvaluacion);
    }

    const actividad = await this.actividadRepo.findOne({
      where: { idActividad: evaluacion.idActividad },
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }
    this.assertNotaValida(dto.nota, actividad);

    evaluacion.nota = dto.nota.toFixed(2);
    await this.evaluacionRepo.save(evaluacion);
    return this.obtener(idEvaluacion);
  }

  async eliminar(idEvaluacion: number) {
    const evaluacion = await this.buscar(idEvaluacion);
    await this.evaluacionRepo.remove(evaluacion);
    return { message: 'Evaluación eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Evaluacion>) {
    const evaluaciones = await this.evaluacionRepo.find({
      where,
      relations: RELACIONES_EVALUACION,
      order: { idEvaluacion: 'DESC' },
    });
    return evaluaciones.map((item) => evaluacionPublico(item));
  }

  private async buscar(idEvaluacion: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepo.findOne({
      where: { idEvaluacion },
      relations: RELACIONES_EVALUACION,
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    return evaluacion;
  }

  private async assertContexto(
    idInscripcion: number,
    idActividad: number,
  ): Promise<{ inscripcion: Inscripcion; actividad: Actividad }> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    if (!inscripcion.estado) {
      throw new BadRequestException(
        'No se puede evaluar una inscripción inactiva',
      );
    }
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }
    return { inscripcion, actividad };
  }

  private assertParaleloCoincide(
    inscripcion: Inscripcion,
    actividad: Actividad,
  ): void {
    if (
      inscripcion.idGrado !== actividad.idGrado ||
      inscripcion.idParalelo !== actividad.idParalelo
    ) {
      throw new BadRequestException(
        'La inscripción y la actividad deben ser del mismo paralelo',
      );
    }
  }

  private assertNotaValida(nota: number, actividad: Actividad): void {
    const maximo = Number(actividad.puntajeMax);
    if (nota > maximo) {
      throw new BadRequestException(
        `La nota no puede superar el puntaje máximo de la actividad (${maximo})`,
      );
    }
  }
}
