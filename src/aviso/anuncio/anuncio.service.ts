import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { fechaCadenaHoyEnZonaLaPaz } from '../../common/utils/fecha-la-paz.util';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { ActualizarAnuncioDto, CrearAnuncioDto } from './dto/anuncio.dto';
import { anuncioPublico, RELACIONES_ANUNCIO } from './dto/anuncio-publico';
import { Anuncio } from './entities/anuncio.entity';

@Injectable()
export class AnuncioService {
  constructor(
    @InjectRepository(Anuncio)
    private readonly anuncioRepo: Repository<Anuncio>,
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    private readonly dataSource: DataSource,
  ) {}

  async crear(dto: CrearAnuncioDto, usuario: UsuarioAutenticado) {
    await this.assertAdministrador(usuario.idUsuario);
    const idsNivel = [...new Set(dto.idsNivel)];
    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: usuario.idUsuario },
      select: ['idNivel'],
    });
    if (admin?.idNivel == null) {
      throw new ForbiddenException(
        'Tu cuenta de administrador no tiene un nivel asignado',
      );
    }
    if (idsNivel.length !== 1 || idsNivel[0] !== admin.idNivel) {
      throw new ForbiddenException(
        'Solo puede publicar anuncios para su nivel asignado',
      );
    }
    for (const idNivel of idsNivel) {
      await this.assertNivel(idNivel);
    }
    const creados = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Anuncio);
      const filas: Anuncio[] = [];
      for (const idNivel of idsNivel) {
        filas.push(
          await repo.save(
            repo.create({
              fecha: dto.fecha,
              titulo: dto.titulo,
              hora: dto.hora,
              descripcion: dto.descripcion,
              urlImagen: dto.urlImagen ?? null,
              idUsuarioAdministrador: usuario.idUsuario,
              idNivel,
            }),
          ),
        );
      }
      return filas;
    });
    const conRelaciones = await Promise.all(
      creados.map((a) => this.buscar(a.idAnuncio)),
    );
    return conRelaciones.map((item) => anuncioPublico(item));
  }

  async listar(
    usuario: UsuarioAutenticado,
    opts: {
      periodo?: 'proximos' | 'pasados';
      page?: number;
      limit?: number;
    },
  ) {
    const niveles = await this.nivelesVisibles(usuario);
    if (niveles.length === 0) {
      return { items: [], total: 0, page: 1, limit: opts.limit ?? 20 };
    }
    const hoy = fechaCadenaHoyEnZonaLaPaz();
    const periodo = opts.periodo ?? 'proximos';
    const page = Math.max(1, opts.page ?? 1);
    const limit = Math.min(50, Math.max(1, opts.limit ?? 20));
    const qb = this.anuncioRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.nivel', 'nivel')
      .leftJoinAndSelect('a.administrador', 'administrador')
      .leftJoinAndSelect('administrador.usuario', 'adminUsuario')
      .where('a.id_nivel IN (:...niveles)', { niveles });
    if (periodo === 'proximos') {
      qb.andWhere('a.fecha >= :hoy', { hoy })
        .orderBy('a.fecha', 'ASC')
        .addOrderBy('a.hora', 'ASC');
    } else {
      qb.andWhere('a.fecha < :hoy', { hoy })
        .orderBy('a.fecha', 'DESC')
        .addOrderBy('a.hora', 'DESC');
    }
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return {
      items: items.map((item) => anuncioPublico(item)),
      total,
      page,
      limit,
    };
  }

  async obtener(idAnuncio: number, usuario: UsuarioAutenticado) {
    const anuncio = await this.buscar(idAnuncio);
    const niveles = await this.nivelesVisibles(usuario);
    if (!niveles.includes(anuncio.idNivel)) {
      throw new NotFoundException('Anuncio no encontrado');
    }
    return anuncioPublico(anuncio);
  }

  async actualizar(
    idAnuncio: number,
    dto: ActualizarAnuncioDto,
    usuario: UsuarioAutenticado,
  ) {
    const anuncio = await this.anuncioRepo.findOne({ where: { idAnuncio } });
    if (!anuncio) {
      throw new NotFoundException('Anuncio no encontrado');
    }
    await this.assertAnuncioEnAlcanceAdmin(usuario, anuncio.idNivel);
    if (dto.fecha !== undefined) anuncio.fecha = dto.fecha;
    if (dto.titulo !== undefined) anuncio.titulo = dto.titulo;
    if (dto.hora !== undefined) anuncio.hora = dto.hora;
    if (dto.descripcion !== undefined) anuncio.descripcion = dto.descripcion;
    if (dto.urlImagen !== undefined) anuncio.urlImagen = dto.urlImagen;
    await this.anuncioRepo.save(anuncio);
    return anuncioPublico(await this.buscar(idAnuncio));
  }

  async eliminar(idAnuncio: number, usuario: UsuarioAutenticado) {
    const anuncio = await this.buscar(idAnuncio);
    await this.assertAnuncioEnAlcanceAdmin(usuario, anuncio.idNivel);
    await this.anuncioRepo.remove(anuncio);
    return { message: 'Anuncio eliminado' };
  }

  async nivelesVisibles(usuario: UsuarioAutenticado): Promise<number[]> {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      const admin = await this.administradorRepo.findOne({
        where: { idUsuarioAdministrador: usuario.idUsuario },
        select: ['idNivel'],
      });
      return admin?.idNivel != null ? [admin.idNivel] : [];
    }
    if (usuario.rol === NombreRol.PSICOLOGO) {
      const todos = await this.nivelRepo.find({ select: { idNivel: true } });
      return todos.map((n) => n.idNivel);
    }
    if (usuario.rol === NombreRol.DOCENTE) {
      const dictas = await this.dictaRepo.find({
        where: { idUsuarioDocente: usuario.idUsuario },
      });
      const grados = [
        ...new Set(dictas.map((d) => d.idGrado).filter((id) => id > 0)),
      ];
      if (grados.length === 0) return [];
      const filas = await this.gradoRepo.find({
        where: { idGrado: In(grados) },
        select: { idNivel: true },
      });
      return [...new Set(filas.map((g) => g.idNivel))];
    }
    if (usuario.rol === NombreRol.ESTUDIANTE) {
      const vigente = await buscarInscripcionVigente(
        this.inscripcionRepo,
        usuario.idUsuario,
      );
      if (!vigente) {
        return [];
      }
      const grado = await this.gradoRepo.findOne({
        where: { idGrado: vigente.idGrado },
        select: { idNivel: true },
      });
      return grado ? [grado.idNivel] : [];
    }
    if (usuario.rol === NombreRol.TUTOR) {
      const vínculos = await this.supervisaRepo.find({
        where: { idUsuarioTutor: usuario.idUsuario },
      });
      const idsEst = vínculos.map((v) => v.idUsuarioEstudiante);
      if (idsEst.length === 0) return [];
      const niveles: number[] = [];
      for (const idEst of idsEst) {
        const vigente = await buscarInscripcionVigente(
          this.inscripcionRepo,
          idEst,
        );
        if (!vigente) continue;
        const grado = await this.gradoRepo.findOne({
          where: { idGrado: vigente.idGrado },
          select: { idNivel: true },
        });
        if (grado) niveles.push(grado.idNivel);
      }
      return [...new Set(niveles)];
    }
    // TODO(anuncio): otros roles sin módulo de alcance
    return [];
  }

  private async buscar(idAnuncio: number): Promise<Anuncio> {
    const anuncio = await this.anuncioRepo.findOne({
      where: { idAnuncio },
      relations: RELACIONES_ANUNCIO,
    });
    if (!anuncio) {
      throw new NotFoundException('Anuncio no encontrado');
    }
    return anuncio;
  }

  private async assertNivel(idNivel: number): Promise<void> {
    const nivel = await this.nivelRepo.findOne({ where: { idNivel } });
    if (!nivel) {
      throw new NotFoundException('Nivel no encontrado');
    }
  }

  private async assertAdministrador(idUsuario: number): Promise<void> {
    const administrador = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: idUsuario },
    });
    if (!administrador) {
      throw new NotFoundException('Administrador no encontrado');
    }
  }

  private async assertAnuncioEnAlcanceAdmin(
    usuario: UsuarioAutenticado,
    idNivelAnuncio: number,
  ): Promise<void> {
    if (usuario.rol !== NombreRol.ADMINISTRADOR) return;
    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: usuario.idUsuario },
      select: ['idNivel'],
    });
    if (admin?.idNivel == null) {
      throw new ForbiddenException(
        'Tu cuenta de administrador no tiene un nivel asignado',
      );
    }
    if (idNivelAnuncio !== admin.idNivel) {
      throw new ForbiddenException('No puede modificar anuncios de otro nivel');
    }
  }
}
