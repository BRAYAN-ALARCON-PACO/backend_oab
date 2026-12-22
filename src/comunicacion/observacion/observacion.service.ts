import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import {
  ActualizarObservacionDto,
  CrearObservacionDto,
} from './dto/observacion.dto';
import {
  observacionPublico,
  RELACIONES_OBSERVACION,
} from './dto/observacion-publico';
import {
  observacionTutorItem,
  RELACIONES_OBSERVACION_TUTOR,
  type ObservacionTutorPublico,
} from './dto/observacion-tutor-publico';
import { Observacion } from './entities/observacion.entity';
import { TipoObservacion } from './enums/tipo-observacion.enum';

@Injectable()
export class ObservacionService {
  private readonly mensajeRecursoNoEncontrado = 'Recurso no encontrado';

  constructor(
    @InjectRepository(Observacion)
    private readonly observacionRepo: Repository<Observacion>,
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    private readonly supervisaService: SupervisaService,
  ) {}

  async crear(dto: CrearObservacionDto, usuario: UsuarioAutenticado) {
    const idUsuarioDocente = this.resolverIdDocente(dto, usuario);
    await this.assertEstudiante(dto.idUsuarioEstudiante);
    await this.assertDocente(idUsuarioDocente);
    await this.assertMateria(dto.idMateria);
    await this.assertDocenteDictaMateria(idUsuarioDocente, dto.idMateria);

    const guardado = await this.observacionRepo.save(
      this.observacionRepo.create({
        descripcion: dto.descripcion,
        motivo: dto.motivo,
        tipo: dto.tipo,
        fecha: dto.fecha,
        idUsuarioEstudiante: dto.idUsuarioEstudiante,
        idUsuarioDocente,
        idMateria: dto.idMateria,
      }),
    );
    return this.obtener(guardado.idObservacion, usuario);
  }

  async listar() {
    const registros = await this.observacionRepo.find({
      relations: RELACIONES_OBSERVACION,
      order: { fecha: 'DESC', idObservacion: 'DESC' },
    });
    return registros.map((item) => observacionPublico(item));
  }

  async observacionesTutorPorEstudiante(
    idUsuarioEstudiante: number,
    tipo?: TipoObservacion,
    idMateria?: number,
  ): Promise<ObservacionTutorPublico> {
    if (tipo !== undefined && !Object.values(TipoObservacion).includes(tipo)) {
      throw new BadRequestException('Tipo de observación no válido');
    }

    const anioVigente = anioActualEnZonaLaPaz();
    const registros = await this.observacionRepo.find({
      where: { idUsuarioEstudiante },
      relations: RELACIONES_OBSERVACION_TUTOR,
      order: { fecha: 'DESC', idObservacion: 'DESC' },
    });
    const deGestion = registros.filter(
      (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
    );

    const materiasMap = new Map<number, string>();
    for (const item of deGestion) {
      if (item.materia) {
        materiasMap.set(item.idMateria, item.materia.nombre);
      }
    }
    const materias = [...materiasMap.entries()]
      .map(([id, nombre]) => ({ idMateria: id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

    let filtrados = deGestion;
    if (tipo) {
      filtrados = filtrados.filter((item) => item.tipo === tipo);
    }
    if (idMateria != null) {
      filtrados = filtrados.filter((item) => item.idMateria === idMateria);
    }

    return {
      materias,
      items: filtrados.map((item) => observacionTutorItem(item)),
    };
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ) {
    await this.assertEstudiante(idUsuarioEstudiante);
    await this.assertLecturaPorEstudiante(idUsuarioEstudiante, usuario);
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  async listarPorDocente(idUsuarioDocente: number) {
    await this.assertDocente(idUsuarioDocente);
    return this.listarFiltrado({ idUsuarioDocente });
  }

  async listarPorMateria(idMateria: number) {
    await this.assertMateria(idMateria);
    return this.listarFiltrado({ idMateria });
  }

  async listarPorFecha(fecha: string) {
    return this.listarFiltrado({ fecha });
  }

  async obtener(idObservacion: number, usuario?: UsuarioAutenticado) {
    const observacion = await this.buscar(idObservacion);
    if (usuario) {
      this.assertDocentePuedeGestionar(observacion.idUsuarioDocente, usuario, {
        lectura: true,
      });
      await this.assertLecturaPorEstudiante(
        observacion.idUsuarioEstudiante,
        usuario,
      );
    }
    return observacionPublico(observacion);
  }

  async actualizar(
    idObservacion: number,
    dto: ActualizarObservacionDto,
    usuario: UsuarioAutenticado,
  ) {
    const observacion = await this.observacionRepo.findOne({
      where: { idObservacion },
    });
    if (!observacion) {
      throw new NotFoundException('Observación no encontrada');
    }
    this.assertDocentePuedeGestionar(observacion.idUsuarioDocente, usuario);

    if (dto.idMateria !== undefined) {
      const idMateria = dto.idMateria ?? observacion.idMateria;
      await this.assertMateria(idMateria);
      await this.assertDocenteDictaMateria(
        observacion.idUsuarioDocente,
        idMateria,
      );
      observacion.idMateria = idMateria;
    }

    if (dto.descripcion !== undefined) {
      observacion.descripcion = dto.descripcion;
    }
    if (dto.motivo !== undefined) {
      observacion.motivo = dto.motivo;
    }
    if (dto.tipo !== undefined) {
      observacion.tipo = dto.tipo;
    }
    if (dto.fecha !== undefined) {
      observacion.fecha = dto.fecha;
    }

    await this.observacionRepo.save(observacion);
    return this.obtener(idObservacion, usuario);
  }

  async eliminar(idObservacion: number, usuario: UsuarioAutenticado) {
    const observacion = await this.buscar(idObservacion);
    this.assertDocentePuedeGestionar(observacion.idUsuarioDocente, usuario);
    await this.observacionRepo.remove(observacion);
    return { message: 'Observación eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Observacion>) {
    const registros = await this.observacionRepo.find({
      where,
      relations: RELACIONES_OBSERVACION,
      order: { fecha: 'DESC', idObservacion: 'DESC' },
    });
    return registros.map((item) => observacionPublico(item));
  }

  private async buscar(idObservacion: number): Promise<Observacion> {
    const observacion = await this.observacionRepo.findOne({
      where: { idObservacion },
      relations: RELACIONES_OBSERVACION,
    });
    if (!observacion) {
      throw new NotFoundException('Observación no encontrada');
    }
    return observacion;
  }

  private resolverIdDocente(
    dto: CrearObservacionDto,
    usuario: UsuarioAutenticado,
  ): number {
    if (usuario.rol === NombreRol.DOCENTE) {
      return usuario.idUsuario;
    }
    if (dto.idUsuarioDocente === undefined) {
      throw new BadRequestException(
        'Debe indicar el docente al registrar la observación',
      );
    }
    return dto.idUsuarioDocente;
  }

  private assertDocentePuedeGestionar(
    idUsuarioDocente: number,
    usuario: UsuarioAutenticado,
    opciones: { lectura?: boolean } = {},
  ): void {
    if (usuario.rol === NombreRol.DOCENTE) {
      if (usuario.idUsuario !== idUsuarioDocente) {
        throw new ForbiddenException(
          opciones.lectura
            ? 'No tiene permiso para consultar observaciones de otro docente'
            : 'Solo puede modificar observaciones registradas por usted',
        );
      }
    }
  }

  private async assertEstudiante(idUsuarioEstudiante: number): Promise<void> {
    const estudiante = await this.estudianteRepo.findOne({
      where: { idUsuarioEstudiante },
    });
    if (!estudiante) {
      throw new NotFoundException('Estudiante no encontrado');
    }
  }

  private async assertLecturaPorEstudiante(
    idUsuarioEstudiante: number,
    usuario?: UsuarioAutenticado,
  ): Promise<void> {
    if (!usuario) {
      return;
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      if (usuario.idUsuario !== idUsuarioEstudiante) {
        throw new NotFoundException(this.mensajeRecursoNoEncontrado);
      }
      return;
    }
    if (usuario.rol === NombreRol.TUTOR) {
      await this.supervisaService.assertTutorSupervisa(
        usuario.idUsuario,
        idUsuarioEstudiante,
      );
    }
  }

  private async assertDocente(idUsuarioDocente: number): Promise<void> {
    const docente = await this.docenteRepo.findOne({
      where: { idUsuarioDocente },
    });
    if (!docente) {
      throw new NotFoundException('Docente no encontrado');
    }
  }

  private async assertMateria(idMateria: number): Promise<void> {
    const materia = await this.materiaRepo.findOne({
      where: { idMateria },
    });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }
  }

  private async assertDocenteDictaMateria(
    idUsuarioDocente: number,
    idMateria: number,
  ): Promise<void> {
    const dicta = await this.dictaRepo.findOne({
      where: { idUsuarioDocente, idMateria },
    });
    if (!dicta) {
      throw new BadRequestException(
        'El docente no está asignado a dictar esa materia',
      );
    }
  }
}
