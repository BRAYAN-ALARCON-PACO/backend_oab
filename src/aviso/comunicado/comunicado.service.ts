import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, FindOptionsWhere, In, Repository } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICACION_EVENTOS,
  type ComunicadoPublicadoPayload,
} from '../notificacion/notificacion.events';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import {
  ActualizarComunicadoDto,
  CrearComunicadoDto,
} from './dto/comunicado.dto';
import {
  comunicadoPublico,
  RELACIONES_COMUNICADO,
} from './dto/comunicado-publico';
import {
  comunicadoTutorItem,
  type ComunicadoTutorPublico,
} from './dto/comunicado-tutor-publico';
import { Comunicado } from './entities/comunicado.entity';

type ClaveParalelo = { idGrado: number; idParalelo: number };

@Injectable()
export class ComunicadoService {
  constructor(
    @InjectRepository(Comunicado)
    private readonly comunicadoRepo: Repository<Comunicado>,
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    private readonly supervisaService: SupervisaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async crear(dto: CrearComunicadoDto, usuario: UsuarioAutenticado) {
    const idUsuarioDocente = this.resolverIdDocente(dto, usuario);
    await this.assertContexto(
      idUsuarioDocente,
      dto.idMateria,
      dto.idGrado,
      dto.idParalelo,
    );

    const guardado = await this.comunicadoRepo.save(
      this.comunicadoRepo.create({
        titulo: dto.titulo,
        fechaEvento: dto.fechaEvento,
        horaEvento: dto.horaEvento,
        descripcion: dto.descripcion,
        idUsuarioDocente,
        idMateria: dto.idMateria,
        idGrado: dto.idGrado,
        idParalelo: dto.idParalelo,
      }),
    );
    this.eventEmitter.emit(NOTIFICACION_EVENTOS.COMUNICADO_PUBLICADO, {
      idComunicado: guardado.idComunicado,
      idGrado: dto.idGrado,
      idParalelo: dto.idParalelo,
      titulo: dto.titulo,
      descripcion: dto.descripcion,
    } satisfies ComunicadoPublicadoPayload);
    return this.obtener(guardado.idComunicado, usuario);
  }

  async listar(usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarTodos();
    }
    const paralelos = await this.paralelosAccesibles(usuario);
    if (paralelos.length === 0) {
      return [];
    }
    return this.listarEnParalelos(paralelos);
  }

  async listarPorParalelo(
    idGrado: number,
    idParalelo: number,
    usuario: UsuarioAutenticado,
  ) {
    await this.assertParalelo(idGrado, idParalelo);
    await this.assertAccesoParalelo(usuario, { idGrado, idParalelo });
    return this.listarFiltrado({ idGrado, idParalelo });
  }

  async listarPorMateria(idMateria: number) {
    await this.assertMateria(idMateria);
    return this.listarFiltrado({ idMateria });
  }

  async listarPorDocente(idUsuarioDocente: number) {
    await this.assertDocente(idUsuarioDocente);
    return this.listarFiltrado({ idUsuarioDocente });
  }

  async comunicadosTutorPorEstudiante(
    idUsuarioEstudiante: number,
    idMateria?: number,
  ): Promise<ComunicadoTutorPublico> {
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idUsuarioEstudiante,
    );
    if (!inscripcion) {
      return { materias: [], items: [] };
    }

    const anioVigente = anioActualEnZonaLaPaz();
    const dictaRegistros = await this.dictaRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
      relations: { materia: true },
    });
    const materiasDicta = new Map<number, string>();
    for (const registro of dictaRegistros) {
      if (anioDeCadenaFecha(registro.fecha) !== anioVigente) {
        continue;
      }
      materiasDicta.set(registro.idMateria, registro.materia?.nombre ?? '');
    }
    const materias = [...materiasDicta.entries()]
      .map(([id, nombre]) => ({ idMateria: id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

    if (!materiasDicta.size) {
      return { materias, items: [] };
    }

    const comunicados = await this.comunicadoRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
      relations: RELACIONES_COMUNICADO,
      order: { fechaEvento: 'DESC', horaEvento: 'DESC', idComunicado: 'DESC' },
    });

    let filtrados = comunicados.filter(
      (item) =>
        anioDeCadenaFecha(item.fechaEvento) === anioVigente &&
        materiasDicta.has(item.idMateria),
    );
    if (idMateria != null) {
      filtrados = filtrados.filter((item) => item.idMateria === idMateria);
    }

    return {
      materias,
      items: filtrados.map((item) => comunicadoTutorItem(item)),
    };
  }

  async listarPorFechaEvento(fechaEvento: string, usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({ fechaEvento });
    }
    const paralelos = await this.paralelosAccesibles(usuario);
    if (paralelos.length === 0) {
      return [];
    }
    return this.listarEnParalelos(paralelos, { fechaEvento });
  }

  async obtener(idComunicado: number, usuario?: UsuarioAutenticado) {
    const comunicado = await this.buscar(idComunicado);
    if (usuario && usuario.rol !== NombreRol.ADMINISTRADOR) {
      await this.assertAccesoParalelo(usuario, {
        idGrado: comunicado.idGrado,
        idParalelo: comunicado.idParalelo,
      });
    }
    return comunicadoPublico(comunicado);
  }

  async actualizar(
    idComunicado: number,
    dto: ActualizarComunicadoDto,
    usuario: UsuarioAutenticado,
  ) {
    const comunicado = await this.comunicadoRepo.findOne({
      where: { idComunicado },
    });
    if (!comunicado) {
      throw new NotFoundException('Comunicado no encontrado');
    }
    this.assertDocentePuedeGestionar(comunicado.idUsuarioDocente, usuario);

    if (dto.titulo !== undefined) {
      comunicado.titulo = dto.titulo;
    }
    if (dto.fechaEvento !== undefined) {
      comunicado.fechaEvento = dto.fechaEvento;
    }
    if (dto.horaEvento !== undefined) {
      comunicado.horaEvento = dto.horaEvento;
    }
    if (dto.descripcion !== undefined) {
      comunicado.descripcion = dto.descripcion;
    }

    await this.comunicadoRepo.save(comunicado);
    return this.obtener(idComunicado, usuario);
  }

  async eliminar(idComunicado: number, usuario: UsuarioAutenticado) {
    const comunicado = await this.buscar(idComunicado);
    this.assertDocentePuedeGestionar(comunicado.idUsuarioDocente, usuario);
    await this.comunicadoRepo.remove(comunicado);
    return { message: 'Comunicado eliminado' };
  }

  private async listarTodos() {
    const registros = await this.comunicadoRepo.find({
      relations: RELACIONES_COMUNICADO,
      order: { fechaEvento: 'DESC', horaEvento: 'DESC', idComunicado: 'DESC' },
    });
    return registros.map((item) => comunicadoPublico(item));
  }

  private async listarFiltrado(where: FindOptionsWhere<Comunicado>) {
    const registros = await this.comunicadoRepo.find({
      where,
      relations: RELACIONES_COMUNICADO,
      order: { fechaEvento: 'DESC', horaEvento: 'DESC', idComunicado: 'DESC' },
    });
    return registros.map((item) => comunicadoPublico(item));
  }

  private async listarEnParalelos(
    paralelos: ClaveParalelo[],
    extra?: FindOptionsWhere<Comunicado>,
  ) {
    const qb = this.comunicadoRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.docente', 'docente')
      .leftJoinAndSelect('docente.usuario', 'usuarioDocente')
      .leftJoinAndSelect('usuarioDocente.rol', 'rolDocente')
      .leftJoinAndSelect('c.materia', 'materia')
      .leftJoinAndSelect('c.paralelo', 'paralelo')
      .leftJoinAndSelect('paralelo.grado', 'grado')
      .where(
        new Brackets((sub) => {
          paralelos.forEach((par, index) => {
            sub.orWhere(
              `(c.idGrado = :g${index} AND c.idParalelo = :p${index})`,
              {
                [`g${index}`]: par.idGrado,
                [`p${index}`]: par.idParalelo,
              },
            );
          });
        }),
      );

    if (extra?.fechaEvento) {
      qb.andWhere('c.fechaEvento = :fechaEvento', {
        fechaEvento: extra.fechaEvento,
      });
    }

    const registros = await qb
      .orderBy('c.fechaEvento', 'DESC')
      .addOrderBy('c.horaEvento', 'DESC')
      .addOrderBy('c.idComunicado', 'DESC')
      .getMany();
    return registros.map((item) => comunicadoPublico(item));
  }

  private async paralelosAccesibles(
    usuario: UsuarioAutenticado,
  ): Promise<ClaveParalelo[]> {
    switch (usuario.rol) {
      case NombreRol.DOCENTE:
        return this.paralelosDocente(usuario.idUsuario);
      case NombreRol.ESTUDIANTE:
        return this.paraleloVigenteEstudiante(usuario.idUsuario);
      case NombreRol.TUTOR:
        return this.paralelosTutor(usuario.idUsuario);
      default:
        return [];
    }
  }

  private async assertAccesoParalelo(
    usuario: UsuarioAutenticado,
    clave: ClaveParalelo,
  ): Promise<void> {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return;
    }
    const permitidos = await this.paralelosAccesibles(usuario);
    const tieneAcceso = permitidos.some(
      (p) => p.idGrado === clave.idGrado && p.idParalelo === clave.idParalelo,
    );
    if (!tieneAcceso) {
      throw new ForbiddenException(
        'No tiene permiso para consultar comunicados de este curso',
      );
    }
  }

  private async paralelosDocente(
    idUsuarioDocente: number,
  ): Promise<ClaveParalelo[]> {
    const dictas = await this.dictaRepo.find({
      where: { idUsuarioDocente },
      select: ['idGrado', 'idParalelo'],
    });
    return this.dedupeParalelos(
      dictas.map((d) => ({ idGrado: d.idGrado, idParalelo: d.idParalelo })),
    );
  }

  private async paraleloVigenteEstudiante(
    idUsuarioEstudiante: number,
  ): Promise<ClaveParalelo[]> {
    const inscripcion = await this.inscripcionVigente(idUsuarioEstudiante);
    if (!inscripcion) {
      return [];
    }
    return [
      { idGrado: inscripcion.idGrado, idParalelo: inscripcion.idParalelo },
    ];
  }

  private async paralelosTutor(idTutor: number): Promise<ClaveParalelo[]> {
    const supervisiones = await this.supervisaRepo.find({
      where: { idUsuarioTutor: idTutor },
      select: ['idUsuarioEstudiante'],
    });
    if (!supervisiones.length) {
      return [];
    }
    const ids = supervisiones.map((s) => s.idUsuarioEstudiante);
    const anioVigente = anioActualEnZonaLaPaz();
    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuarioEstudiante: In(ids), estado: EstadoInscripcion.ACTIVA },
      order: { fecha: 'DESC', idInscripcion: 'DESC' },
    });
    const claves: ClaveParalelo[] = [];
    const vistos = new Set<number>();
    for (const inscripcion of inscripciones) {
      if (vistos.has(inscripcion.idUsuarioEstudiante)) {
        continue;
      }
      if (anioDeCadenaFecha(inscripcion.fecha) !== anioVigente) {
        continue;
      }
      vistos.add(inscripcion.idUsuarioEstudiante);
      claves.push({
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      });
    }
    return this.dedupeParalelos(claves);
  }

  private async inscripcionVigente(
    idUsuarioEstudiante: number,
  ): Promise<Inscripcion | null> {
    const anioVigente = anioActualEnZonaLaPaz();
    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuarioEstudiante, estado: EstadoInscripcion.ACTIVA },
      order: { fecha: 'DESC', idInscripcion: 'DESC' },
    });
    for (const inscripcion of inscripciones) {
      if (anioDeCadenaFecha(inscripcion.fecha) === anioVigente) {
        return inscripcion;
      }
    }
    return null;
  }

  private dedupeParalelos(paralelos: ClaveParalelo[]): ClaveParalelo[] {
    const mapa = new Map<string, ClaveParalelo>();
    for (const par of paralelos) {
      mapa.set(`${par.idGrado}:${par.idParalelo}`, par);
    }
    return [...mapa.values()];
  }

  private async buscar(idComunicado: number): Promise<Comunicado> {
    const comunicado = await this.comunicadoRepo.findOne({
      where: { idComunicado },
      relations: RELACIONES_COMUNICADO,
    });
    if (!comunicado) {
      throw new NotFoundException('Comunicado no encontrado');
    }
    return comunicado;
  }

  private resolverIdDocente(
    dto: CrearComunicadoDto,
    usuario: UsuarioAutenticado,
  ): number {
    if (usuario.rol === NombreRol.DOCENTE) {
      return usuario.idUsuario;
    }
    if (dto.idUsuarioDocente === undefined) {
      throw new BadRequestException(
        'Debe indicar el docente al registrar el comunicado',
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
            ? 'No tiene permiso para consultar comunicados de otro docente'
            : 'Solo puede modificar comunicados registrados por usted',
        );
      }
    }
  }

  private async assertContexto(
    idUsuarioDocente: number,
    idMateria: number,
    idGrado: number,
    idParalelo: number,
  ): Promise<void> {
    await this.assertDocente(idUsuarioDocente);
    await this.assertMateria(idMateria);
    await this.assertParalelo(idGrado, idParalelo);
    const dicta = await this.dictaRepo.findOne({
      where: {
        idUsuarioDocente,
        idMateria,
        idGrado,
        idParalelo,
      },
    });
    if (!dicta) {
      throw new BadRequestException(
        'El docente no está asignado a dictar esa materia en el paralelo indicado',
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

  private async assertParalelo(
    idGrado: number,
    idParalelo: number,
  ): Promise<void> {
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
  }
}
