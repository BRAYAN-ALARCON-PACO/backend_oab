import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import {
  ActualizarComunicadoDto,
  CrearComunicadoDto,
} from './dto/comunicado.dto';
import {
  comunicadoPublico,
  RELACIONES_COMUNICADO,
} from './dto/comunicado-publico';
import { Comunicado } from './entities/comunicado.entity';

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
    return this.obtener(guardado.idComunicado, usuario);
  }

  async listar() {
    const registros = await this.comunicadoRepo.find({
      relations: RELACIONES_COMUNICADO,
      order: { fechaEvento: 'DESC', horaEvento: 'DESC', idComunicado: 'DESC' },
    });
    return registros.map((item) => comunicadoPublico(item));
  }

  async listarPorParalelo(idGrado: number, idParalelo: number) {
    await this.assertParalelo(idGrado, idParalelo);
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

  async listarPorFechaEvento(fechaEvento: string) {
    return this.listarFiltrado({ fechaEvento });
  }

  async obtener(idComunicado: number, usuario?: UsuarioAutenticado) {
    const comunicado = await this.buscar(idComunicado);
    if (usuario) {
      this.assertDocentePuedeGestionar(
        comunicado.idUsuarioDocente,
        usuario,
        { lectura: true },
      );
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

  private async listarFiltrado(where: FindOptionsWhere<Comunicado>) {
    const registros = await this.comunicadoRepo.find({
      where,
      relations: RELACIONES_COMUNICADO,
      order: { fechaEvento: 'DESC', horaEvento: 'DESC', idComunicado: 'DESC' },
    });
    return registros.map((item) => comunicadoPublico(item));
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