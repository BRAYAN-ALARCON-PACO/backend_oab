import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICACION_EVENTOS,
  type InformeAprobadoPayload,
  type InformePendientePayload,
  type InformeRechazadoPayload,
} from '../../aviso/notificacion/notificacion.events';
import { fechaCadenaHoyEnZonaLaPaz } from '../../common/utils/fecha-la-paz.util';
import { Psicologo } from '../../usuario/psicologo/entities/psicologo.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import {
  ActualizarInformeVocacionalDto,
  CrearInformeVocacionalDto,
} from './dto/informe-vocacional.dto';
import {
  informeVocacionalPublico,
  RELACIONES_INFORME_VOCACIONAL,
} from './dto/informe-vocacional-publico';
import { InformeVocacional } from './entities/informe_vocacional.entity';
import { EstadoInformeVocacional } from './enums/estado-informe-vocacional.enum';

@Injectable()
export class InformeVocacionalService {
  constructor(
    @InjectRepository(InformeVocacional)
    private readonly informeRepo: Repository<InformeVocacional>,
    @InjectRepository(Estudiante)
    private readonly estudianteRepo: Repository<Estudiante>,
    @InjectRepository(Psicologo)
    private readonly psicologoRepo: Repository<Psicologo>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async crear(dto: CrearInformeVocacionalDto, usuario: UsuarioAutenticado) {
    await this.assertEstudiante(dto.idUsuarioEstudiante);

    const guardado = await this.informeRepo.save(
      this.informeRepo.create({
        fecha: dto.fecha,
        estado: EstadoInformeVocacional.EN_REVISION,
        resultados: dto.resultados,
        contenido: dto.contenido,
        urlPdf: dto.urlPdf ?? null,
        idUsuarioEstudiante: dto.idUsuarioEstudiante,
        idUsuarioPsicologo: null,
        fechaAprobacion: null,
      }),
    );
    this.eventEmitter.emit(NOTIFICACION_EVENTOS.INFORME_PENDIENTE, {
      idInforme: guardado.idInforme,
    } satisfies InformePendientePayload);
    return this.obtener(guardado.idInforme, usuario);
  }

  async listar(usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({});
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      return this.listarFiltrado({
        idUsuarioEstudiante: usuario.idUsuario,
        estado: EstadoInformeVocacional.APROBADO,
      });
    }
    throw new ForbiddenException(
      'Use la ruta por estudiante para consultar informes vocacionales',
    );
  }

  async listarPorEstudiante(
    idUsuarioEstudiante: number,
    usuario: UsuarioAutenticado,
  ) {
    await this.assertEstudiante(idUsuarioEstudiante);
    this.assertPuedeConsultarEstudiante(idUsuarioEstudiante, usuario);
    return this.listarFiltrado({ idUsuarioEstudiante });
  }

  async obtener(idInforme: number, usuario: UsuarioAutenticado) {
    const informe = await this.buscar(idInforme);
    this.assertPuedeConsultarEstudiante(informe.idUsuarioEstudiante, usuario);
    if (
      usuario.rol === NombreRol.ESTUDIANTE &&
      informe.estado !== EstadoInformeVocacional.APROBADO
    ) {
      throw new NotFoundException('Informe vocacional no encontrado');
    }
    return informeVocacionalPublico(informe);
  }

  async miInformeVocacionalParaEstudiante(idUsuario: number) {
    await this.assertEstudiante(idUsuario);
    const ultimo = await this.informeRepo.findOne({
      where: { idUsuarioEstudiante: idUsuario },
      relations: RELACIONES_INFORME_VOCACIONAL,
      order: { fecha: 'DESC', idInforme: 'DESC' },
    });
    if (!ultimo) {
      return { informe: null };
    }
    if (ultimo.estado === EstadoInformeVocacional.APROBADO) {
      return { informe: informeVocacionalPublico(ultimo) };
    }
    const estadoPendiente =
      ultimo.estado === EstadoInformeVocacional.EN_REVISION ||
      ultimo.estado === EstadoInformeVocacional.RECHAZADO
        ? ultimo.estado
        : undefined;
    return {
      informe: null,
      ...(estadoPendiente ? { estadoPendiente } : {}),
    };
  }

  async informeAprobadoParaEstudiante(idUsuario: number) {
    await this.assertEstudiante(idUsuario);
    return this.informeRepo.findOne({
      where: {
        idUsuarioEstudiante: idUsuario,
        estado: EstadoInformeVocacional.APROBADO,
      },
      relations: RELACIONES_INFORME_VOCACIONAL,
      order: { fecha: 'DESC', idInforme: 'DESC' },
    });
  }

  async actualizar(
    idInforme: number,
    dto: ActualizarInformeVocacionalDto,
    usuario: UsuarioAutenticado,
  ) {
    const informe = await this.informeRepo.findOne({
      where: { idInforme },
    });
    if (!informe) {
      throw new NotFoundException('Informe vocacional no encontrado');
    }

    const estadoAnterior = informe.estado;

    if (dto.fecha !== undefined) {
      informe.fecha = dto.fecha;
    }
    if (dto.resultados !== undefined) {
      informe.resultados = dto.resultados;
    }
    if (dto.contenido !== undefined) {
      informe.contenido = dto.contenido;
    }
    if (dto.urlPdf !== undefined) {
      informe.urlPdf = dto.urlPdf;
    }
    if (dto.estado !== undefined) {
      await this.aplicarEstado(informe, dto.estado, usuario);
    }

    await this.informeRepo.save(informe);
    if (
      dto.estado === EstadoInformeVocacional.APROBADO &&
      estadoAnterior !== EstadoInformeVocacional.APROBADO
    ) {
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.INFORME_APROBADO, {
        idInforme: informe.idInforme,
        idUsuarioEstudiante: informe.idUsuarioEstudiante,
      } satisfies InformeAprobadoPayload);
    }
    if (
      dto.estado === EstadoInformeVocacional.RECHAZADO &&
      estadoAnterior !== EstadoInformeVocacional.RECHAZADO
    ) {
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.INFORME_RECHAZADO, {
        idInforme: informe.idInforme,
        idUsuarioEstudiante: informe.idUsuarioEstudiante,
      } satisfies InformeRechazadoPayload);
    }
    return this.obtener(idInforme, usuario);
  }

  async eliminar(idInforme: number) {
    const informe = await this.buscar(idInforme);
    await this.informeRepo.remove(informe);
    return { message: 'Informe vocacional eliminado' };
  }

  private async listarFiltrado(where: FindOptionsWhere<InformeVocacional>) {
    const registros = await this.informeRepo.find({
      where,
      relations: RELACIONES_INFORME_VOCACIONAL,
      order: { fecha: 'DESC', idInforme: 'DESC' },
    });
    return registros.map((item) => informeVocacionalPublico(item));
  }

  private async buscar(idInforme: number): Promise<InformeVocacional> {
    const registro = await this.informeRepo.findOne({
      where: { idInforme },
      relations: RELACIONES_INFORME_VOCACIONAL,
    });
    if (!registro) {
      throw new NotFoundException('Informe vocacional no encontrado');
    }
    return registro;
  }

  private async aplicarEstado(
    informe: InformeVocacional,
    estado: EstadoInformeVocacional,
    usuario: UsuarioAutenticado,
  ): Promise<void> {
    if (usuario.rol !== NombreRol.PSICOLOGO) {
      throw new ForbiddenException(
        'Solo un psicólogo puede cambiar el estado del informe',
      );
    }
    await this.assertPsicologo(usuario.idUsuario);
    informe.estado = estado;
    if (estado === EstadoInformeVocacional.APROBADO) {
      informe.idUsuarioPsicologo = usuario.idUsuario;
      informe.fechaAprobacion = fechaCadenaHoyEnZonaLaPaz();
    } else if (estado === EstadoInformeVocacional.RECHAZADO) {
      informe.idUsuarioPsicologo = usuario.idUsuario;
      informe.fechaAprobacion = null;
    } else if (estado === EstadoInformeVocacional.EN_REVISION) {
      informe.idUsuarioPsicologo = null;
      informe.fechaAprobacion = null;
    }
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
        'No tiene permiso para consultar informes de otro estudiante',
      );
    }
  }

  private async assertEstudiante(idUsuarioEstudiante: number): Promise<void> {
    const existe = await this.estudianteRepo.exist({
      where: { idUsuarioEstudiante },
    });
    if (!existe) {
      throw new NotFoundException('Estudiante no encontrado');
    }
  }

  private async assertPsicologo(idUsuario: number): Promise<void> {
    const psicologo = await this.psicologoRepo.findOne({
      where: { idUsuarioPsicologo: idUsuario },
    });
    if (!psicologo) {
      throw new NotFoundException('Psicólogo no encontrado');
    }
  }
}
