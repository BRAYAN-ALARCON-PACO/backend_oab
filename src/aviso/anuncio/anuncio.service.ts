import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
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
  ) {}

  async crear(dto: CrearAnuncioDto, usuario: UsuarioAutenticado) {
    await this.assertNivel(dto.idNivel);
    await this.assertAdministrador(usuario.idUsuario);

    const guardado = await this.anuncioRepo.save(
      this.anuncioRepo.create({
        fecha: dto.fecha,
        titulo: dto.titulo,
        hora: dto.hora,
        descripcion: dto.descripcion,
        urlImagen: dto.urlImagen ?? null,
        idUsuarioAdministrador: usuario.idUsuario,
        idNivel: dto.idNivel,
      }),
    );
    return this.obtener(guardado.idAnuncio);
  }

  async listar() {
    const registros = await this.anuncioRepo.find({
      relations: RELACIONES_ANUNCIO,
      order: { fecha: 'DESC', hora: 'DESC', idAnuncio: 'DESC' },
    });
    return registros.map((item) => anuncioPublico(item));
  }

  async listarPorNivel(idNivel: number) {
    await this.assertNivel(idNivel);
    return this.listarFiltrado({ idNivel });
  }

  async listarPorFecha(fecha: string) {
    return this.listarFiltrado({ fecha });
  }

  async obtener(idAnuncio: number) {
    const anuncio = await this.buscar(idAnuncio);
    return anuncioPublico(anuncio);
  }

  async actualizar(idAnuncio: number, dto: ActualizarAnuncioDto) {
    const anuncio = await this.anuncioRepo.findOne({
      where: { idAnuncio },
    });
    if (!anuncio) {
      throw new NotFoundException('Anuncio no encontrado');
    }

    if (dto.fecha !== undefined) {
      anuncio.fecha = dto.fecha;
    }
    if (dto.titulo !== undefined) {
      anuncio.titulo = dto.titulo;
    }
    if (dto.hora !== undefined) {
      anuncio.hora = dto.hora;
    }
    if (dto.descripcion !== undefined) {
      anuncio.descripcion = dto.descripcion;
    }
    if (dto.urlImagen !== undefined) {
      anuncio.urlImagen = dto.urlImagen;
    }

    await this.anuncioRepo.save(anuncio);
    return this.obtener(idAnuncio);
  }

  async eliminar(idAnuncio: number) {
    const anuncio = await this.buscar(idAnuncio);
    await this.anuncioRepo.remove(anuncio);
    return { message: 'Anuncio eliminado' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Anuncio>) {
    const registros = await this.anuncioRepo.find({
      where,
      relations: RELACIONES_ANUNCIO,
      order: { fecha: 'DESC', hora: 'DESC', idAnuncio: 'DESC' },
    });
    return registros.map((item) => anuncioPublico(item));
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
}
