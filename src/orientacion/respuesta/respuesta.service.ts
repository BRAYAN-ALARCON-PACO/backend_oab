import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Pregunta } from '../pregunta/entities/pregunta.entity';
import { ActualizarRespuestaDto, CrearRespuestaDto } from './dto/respuesta.dto';
import {
  respuestaPublico,
  RELACIONES_RESPUESTA,
} from './dto/respuesta-publico';
import { Respuesta } from './entities/respuesta.entity';

@Injectable()
export class RespuestaService {
  constructor(
    @InjectRepository(Respuesta)
    private readonly respuestaRepo: Repository<Respuesta>,
    @InjectRepository(Pregunta)
    private readonly preguntaRepo: Repository<Pregunta>,
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
  ) {}

  async crear(dto: CrearRespuestaDto, usuario: UsuarioAutenticado) {
    const idUsuarioEstudiante = this.resolverIdEstudiante(dto, usuario);
    await this.assertPreguntaActiva(dto.idPregunta);
    await this.assertEstudiante(idUsuarioEstudiante);

    const existente = await this.respuestaRepo.findOne({
      where: {
        idPregunta: dto.idPregunta,
        idUsuarioEstudiante,
      },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe una respuesta del estudiante para esa pregunta',
      );
    }

    const guardado = await this.respuestaRepo.save(
      this.respuestaRepo.create({
        valor: dto.valor,
        fecha: dto.fecha,
        texto: dto.texto ?? null,
        idPregunta: dto.idPregunta,
        idUsuarioEstudiante,
      }),
    );
    return this.obtener(guardado.idRespuesta, usuario);
  }

  async listar(usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({});
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      return this.listarFiltrado({ idUsuarioEstudiante: usuario.idUsuario });
    }
    throw new ForbiddenException(
      'Use las rutas por pregunta o por estudiante para consultar respuestas',
    );
  }

  async listarPorPregunta(idPregunta: number, usuario: UsuarioAutenticado) {
    await this.assertPregunta(idPregunta);
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      return this.listarFiltrado({
        idPregunta,
        idUsuarioEstudiante: usuario.idUsuario,
      });
    }
    return this.listarFiltrado({ idPregunta });
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario: UsuarioAutenticado,
  ) {
    await this.assertEstudiante(idUsuarioEstudiante);
    this.assertPuedeConsultarEstudiante(idUsuarioEstudiante, usuario);
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  async obtener(idRespuesta: number, usuario: UsuarioAutenticado) {
    const respuesta = await this.buscar(idRespuesta);
    this.assertPuedeConsultarEstudiante(
      respuesta.idUsuarioEstudiante,
      usuario,
    );
    return respuestaPublico(respuesta);
  }

  async actualizar(
    idRespuesta: number,
    dto: ActualizarRespuestaDto,
    usuario: UsuarioAutenticado,
  ) {
    const respuesta = await this.respuestaRepo.findOne({
      where: { idRespuesta },
    });
    if (!respuesta) {
      throw new NotFoundException('Respuesta no encontrada');
    }
    this.assertPuedeGestionar(respuesta.idUsuarioEstudiante, usuario);

    if (dto.valor !== undefined) {
      respuesta.valor = dto.valor;
    }
    if (dto.fecha !== undefined) {
      respuesta.fecha = dto.fecha;
    }
    if (dto.texto !== undefined) {
      respuesta.texto = dto.texto;
    }

    await this.respuestaRepo.save(respuesta);
    return this.obtener(idRespuesta, usuario);
  }

  async eliminar(idRespuesta: number, usuario: UsuarioAutenticado) {
    const respuesta = await this.buscar(idRespuesta);
    this.assertPuedeGestionar(respuesta.idUsuarioEstudiante, usuario);
    await this.respuestaRepo.remove(respuesta);
    return { message: 'Respuesta eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Respuesta>) {
    const registros = await this.respuestaRepo.find({
      where,
      relations: RELACIONES_RESPUESTA,
      order: { fecha: 'DESC', idRespuesta: 'DESC' },
    });
    return registros.map((item) => respuestaPublico(item));
  }

  private async buscar(idRespuesta: number): Promise<Respuesta> {
    const registro = await this.respuestaRepo.findOne({
      where: { idRespuesta },
      relations: RELACIONES_RESPUESTA,
    });
    if (!registro) {
      throw new NotFoundException('Respuesta no encontrada');
    }
    return registro;
  }

  private resolverIdEstudiante(
    dto: CrearRespuestaDto,
    usuario: UsuarioAutenticado,
  ): number {
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      return usuario.idUsuario;
    }
    if (dto.idUsuarioEstudiante === undefined) {
      throw new BadRequestException(
        'Debe indicar el estudiante al registrar la respuesta',
      );
    }
    return dto.idUsuarioEstudiante;
  }

  private assertPuedeConsultarEstudiante(
    idUsuarioEstudiante: number,
    usuario: UsuarioAutenticado,
  ): void {
    if (
      usuario.rol === NombreRol.ESTUDIANTE &&
      usuario.idUsuario !== idUsuarioEstudiante
    ) {
      throw new ForbiddenException(
        'No tiene permiso para consultar respuestas de otro estudiante',
      );
    }
  }

  private assertPuedeGestionar(
    idUsuarioEstudiante: number,
    usuario: UsuarioAutenticado,
  ): void {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return;
    }
    if (
      usuario.rol === NombreRol.ESTUDIANTE &&
      usuario.idUsuario === idUsuarioEstudiante
    ) {
      return;
    }
    throw new ForbiddenException(
      'No tiene permiso para modificar esta respuesta',
    );
  }

  private async assertPregunta(idPregunta: number): Promise<Pregunta> {
    const pregunta = await this.preguntaRepo.findOne({
      where: { idPregunta },
    });
    if (!pregunta) {
      throw new NotFoundException('Pregunta no encontrada');
    }
    return pregunta;
  }

  private async assertPreguntaActiva(idPregunta: number): Promise<Pregunta> {
    const pregunta = await this.assertPregunta(idPregunta);
    if (!pregunta.activa) {
      throw new BadRequestException(
        'La pregunta no está activa; no se puede registrar la respuesta',
      );
    }
    return pregunta;
  }

  private async assertEstudiante(idUsuarioEstudiante: number): Promise<void> {
    const existe = await this.estudianteRepo.exist({
      where: { idUsuarioEstudiante },
    });
    if (!existe) {
      throw new NotFoundException('Estudiante no encontrado');
    }
  }
}