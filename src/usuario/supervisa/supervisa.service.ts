import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { ActualizarSupervisaDto, CrearSupervisaDto } from './dto/supervisa.dto';
import { Supervisa } from './entities/supervisa.entity';
import {
  cursoDesdeInscripcion,
  estudianteSupervisadoPublico,
  EstudianteSupervisadoPublico,
  RELACIONES_SUPERVISA,
  RELACIONES_SUPERVISA_TUTOR,
  supervisaPublico,
} from './dto/supervisa-publico';

const MENSAJE_ESTUDIANTE_NO_ENCONTRADO = 'Estudiante no encontrado';

const RELACIONES_INSCRIPCION_CURSO = {
  paralelo: { grado: { nivel: true } },
} as const;

@Injectable()
export class SupervisaService {
  constructor(
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Verifica que el tutor tenga vínculo de supervisión con el estudiante.
   * Todos los tutores en `supervisa` tienen el mismo acceso (principal o no).
   * TODO: aquí se podrá diferenciar permisos por `esPrincipal` u otros criterios.
   */
  async assertTutorSupervisa(
    idTutor: number,
    idEstudiante: number,
  ): Promise<void> {
    const existe = await this.supervisaRepo.exist({
      where: {
        idUsuarioTutor: idTutor,
        idUsuarioEstudiante: idEstudiante,
      },
    });
    if (!existe) {
      throw new NotFoundException(MENSAJE_ESTUDIANTE_NO_ENCONTRADO);
    }
    const estudiante = await this.supervisaRepo.manager.findOne(Estudiante, {
      where: { idUsuarioEstudiante: idEstudiante },
    });
    if (!estudiante) {
      throw new NotFoundException(MENSAJE_ESTUDIANTE_NO_ENCONTRADO);
    }
  }

  async idsEstudiantesDeTutor(idUsuarioTutor: number): Promise<number[]> {
    const filas = await this.supervisaRepo.find({
      where: { idUsuarioTutor },
      select: ['idUsuarioEstudiante'],
    });
    return filas.map((f) => f.idUsuarioEstudiante);
  }

  async estudiantesDeTutor(
    idTutor: number,
  ): Promise<EstudianteSupervisadoPublico[]> {
    const registros = await this.supervisaRepo.find({
      where: { idUsuarioTutor: idTutor },
      relations: RELACIONES_SUPERVISA_TUTOR,
      order: { idUsuarioEstudiante: 'ASC' },
    });
    const idsEstudiantes = registros.map((r) => r.idUsuarioEstudiante);
    const cursos = await this.cursosVigentesPorEstudiantes(idsEstudiantes);
    return registros.map((registro) =>
      estudianteSupervisadoPublico(
        registro,
        cursos.get(registro.idUsuarioEstudiante) ?? null,
      ),
    );
  }

  async estudianteDeTutor(
    idTutor: number,
    idEstudiante: number,
  ): Promise<EstudianteSupervisadoPublico> {
    await this.assertTutorSupervisa(idTutor, idEstudiante);
    const registro = await this.supervisaRepo.findOne({
      where: {
        idUsuarioTutor: idTutor,
        idUsuarioEstudiante: idEstudiante,
      },
      relations: RELACIONES_SUPERVISA_TUTOR,
    });
    if (!registro) {
      throw new NotFoundException(MENSAJE_ESTUDIANTE_NO_ENCONTRADO);
    }
    const cursos = await this.cursosVigentesPorEstudiantes([idEstudiante]);
    return estudianteSupervisadoPublico(
      registro,
      cursos.get(idEstudiante) ?? null,
    );
  }

  /**
   * Patrón estándar para endpoints del tutor que operan sobre un recurso propio
   * (p. ej. permiso, citación) vinculado a una inscripción del estudiante supervisado.
   *
   * @example
   * ```ts
   * const permiso = await this.supervisaService.conRecursoEstudianteSupervisado(
   *   idTutor,
   *   idEstudiante,
   *   () =>
   *     this.permisoRepo.findOne({
   *       where: { idPermiso, idUsuarioEstudiante: idEstudiante },
   *     }),
   * );
   * ```
   */
  async conRecursoEstudianteSupervisado<T>(
    idTutor: number,
    idEstudiante: number,
    obtenerRecurso: () => Promise<T | null | undefined>,
  ): Promise<T> {
    await this.assertTutorSupervisa(idTutor, idEstudiante);
    const recurso = await obtenerRecurso();
    if (!recurso) {
      throw new NotFoundException(MENSAJE_ESTUDIANTE_NO_ENCONTRADO);
    }
    return recurso;
  }

  async crear(dto: CrearSupervisaDto) {
    await this.dataSource.transaction(async (manager) => {
      await this.assertPerfiles(
        manager,
        dto.idUsuarioEstudiante,
        dto.idUsuarioTutor,
      );
      const existente = await manager.findOne(Supervisa, {
        where: {
          idUsuarioEstudiante: dto.idUsuarioEstudiante,
          idUsuarioTutor: dto.idUsuarioTutor,
        },
      });
      if (existente) {
        throw new ConflictException(
          'Ya existe una supervisión entre ese estudiante y ese tutor',
        );
      }
      const esPrincipal = dto.esPrincipal ?? false;
      if (esPrincipal) {
        await this.quitarPrincipalDeEstudiante(
          manager,
          dto.idUsuarioEstudiante,
        );
      }
      await manager.save(
        manager.create(Supervisa, {
          idUsuarioEstudiante: dto.idUsuarioEstudiante,
          idUsuarioTutor: dto.idUsuarioTutor,
          parentesco: dto.parentesco.trim(),
          esPrincipal,
        }),
      );
    });
    return this.obtener(dto.idUsuarioEstudiante, dto.idUsuarioTutor);
  }

  async listar() {
    const registros = await this.supervisaRepo.find({
      relations: RELACIONES_SUPERVISA,
      order: {
        idUsuarioEstudiante: 'ASC',
        idUsuarioTutor: 'ASC',
      },
    });
    return registros.map((registro) => supervisaPublico(registro));
  }

  listarPorEstudiante(idUsuarioEstudiante: number) {
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  listarPorTutor(idUsuarioTutor: number) {
    return this.listarFiltrado({ idUsuarioTutor });
  }

  async obtener(idUsuarioEstudiante: number, idUsuarioTutor: number) {
    const registro = await this.buscar(idUsuarioEstudiante, idUsuarioTutor);
    return supervisaPublico(registro);
  }

  async actualizar(
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
    dto: ActualizarSupervisaDto,
  ) {
    await this.dataSource.transaction(async (manager) => {
      const registro = await manager.findOne(Supervisa, {
        where: { idUsuarioEstudiante, idUsuarioTutor },
      });
      if (!registro) {
        throw new NotFoundException('Supervisión no encontrada');
      }
      if (dto.parentesco !== undefined) {
        registro.parentesco = dto.parentesco.trim();
      }
      if (dto.esPrincipal !== undefined) {
        if (dto.esPrincipal && !registro.esPrincipal) {
          await this.quitarPrincipalDeEstudiante(manager, idUsuarioEstudiante);
        }
        registro.esPrincipal = dto.esPrincipal;
      }
      await manager.save(registro);
    });
    return this.obtener(idUsuarioEstudiante, idUsuarioTutor);
  }

  async eliminar(idUsuarioEstudiante: number, idUsuarioTutor: number) {
    const registro = await this.buscar(idUsuarioEstudiante, idUsuarioTutor);
    await this.supervisaRepo.remove(registro);
    return { message: 'Supervisión eliminada' };
  }

  private async cursosVigentesPorEstudiantes(
    idsEstudiantes: number[],
  ): Promise<Map<number, ReturnType<typeof cursoDesdeInscripcion>>> {
    const mapa = new Map<number, ReturnType<typeof cursoDesdeInscripcion>>();
    if (!idsEstudiantes.length) {
      return mapa;
    }
    const anioVigente = anioActualEnZonaLaPaz();
    const inscripciones = await this.inscripcionRepo.find({
      where: {
        idUsuarioEstudiante: In(idsEstudiantes),
        estado: EstadoInscripcion.ACTIVA,
      },
      relations: RELACIONES_INSCRIPCION_CURSO,
      order: { fecha: 'DESC', idInscripcion: 'DESC' },
    });
    for (const inscripcion of inscripciones) {
      if (mapa.has(inscripcion.idUsuarioEstudiante)) {
        continue;
      }
      if (anioDeCadenaFecha(inscripcion.fecha) !== anioVigente) {
        continue;
      }
      mapa.set(
        inscripcion.idUsuarioEstudiante,
        cursoDesdeInscripcion(inscripcion),
      );
    }
    return mapa;
  }

  private async listarFiltrado(where: {
    idUsuarioEstudiante?: number;
    idUsuarioTutor?: number;
  }) {
    const registros = await this.supervisaRepo.find({
      where,
      relations: RELACIONES_SUPERVISA,
      order: {
        idUsuarioEstudiante: 'ASC',
        idUsuarioTutor: 'ASC',
      },
    });
    return registros.map((registro) => supervisaPublico(registro));
  }

  private async buscar(
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
  ): Promise<Supervisa> {
    const registro = await this.supervisaRepo.findOne({
      where: { idUsuarioEstudiante, idUsuarioTutor },
      relations: RELACIONES_SUPERVISA,
    });
    if (!registro) {
      throw new NotFoundException('Supervisión no encontrada');
    }
    return registro;
  }

  private async assertPerfiles(
    manager: EntityManager,
    idUsuarioEstudiante: number,
    idUsuarioTutor: number,
  ): Promise<void> {
    const estudiante = await manager.findOne(Estudiante, {
      where: { idUsuarioEstudiante },
    });
    if (!estudiante) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    const tutor = await manager.findOne(Tutor, {
      where: { idUsuarioTutor },
    });
    if (!tutor) {
      throw new NotFoundException('Tutor no encontrado');
    }
  }

  private async quitarPrincipalDeEstudiante(
    manager: EntityManager,
    idUsuarioEstudiante: number,
  ): Promise<void> {
    await manager.update(
      Supervisa,
      { idUsuarioEstudiante, esPrincipal: true },
      { esPrincipal: false },
    );
  }

  async idsTutoresDeEstudiante(idUsuarioEstudiante: number): Promise<number[]> {
    const filas = await this.supervisaRepo.find({
      where: { idUsuarioEstudiante },
      select: ['idUsuarioTutor'],
    });
    return [...new Set(filas.map((f) => f.idUsuarioTutor))];
  }
}
