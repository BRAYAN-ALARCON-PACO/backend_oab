import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { ActualizarNivelDto, CrearNivelDto } from './dto/nivel.dto';
import { nivelPublico, RELACIONES_NIVEL } from './dto/nivel-publico';
import { Nivel } from './entities/nivel.entity';

@Injectable()
export class NivelService {
  constructor(
    @InjectRepository(Nivel)
    private readonly nivelRepo: Repository<Nivel>,
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
  ) {}

  async crear(dto: CrearNivelDto) {
    await this.assertAdministrador(dto.idUsuarioAdministrador);
    const nivel = this.nivelRepo.create({
      nombre: dto.nombre.trim(),
      turno: dto.turno,
      autoridad: dto.autoridad.trim(),
      idUsuarioAdministrador: dto.idUsuarioAdministrador,
    });
    const guardado = await this.nivelRepo.save(nivel);
    return this.obtener(guardado.idNivel);
  }

  async listar() {
    const niveles = await this.nivelRepo.find({
      relations: RELACIONES_NIVEL,
      order: { idNivel: 'ASC' },
    });
    return niveles.map((nivel) => nivelPublico(nivel));
  }

  async obtener(idNivel: number) {
    const nivel = await this.buscar(idNivel);
    return nivelPublico(nivel);
  }

  async actualizar(idNivel: number, dto: ActualizarNivelDto) {
    const nivel = await this.nivelRepo.findOne({ where: { idNivel } });
    if (!nivel) {
      throw new NotFoundException('Nivel no encontrado');
    }

    if (dto.idUsuarioAdministrador !== undefined) {
      await this.assertAdministrador(dto.idUsuarioAdministrador);
      nivel.idUsuarioAdministrador = dto.idUsuarioAdministrador;
    }
    if (dto.nombre !== undefined) {
      nivel.nombre = dto.nombre.trim();
    }
    if (dto.turno !== undefined) {
      nivel.turno = dto.turno;
    }
    if (dto.autoridad !== undefined) {
      nivel.autoridad = dto.autoridad.trim();
    }

    await this.nivelRepo.save(nivel);
    return this.obtener(idNivel);
  }

  private async buscar(idNivel: number): Promise<Nivel> {
    const nivel = await this.nivelRepo.findOne({
      where: { idNivel },
      relations: RELACIONES_NIVEL,
    });
    if (!nivel) {
      throw new NotFoundException('Nivel no encontrado');
    }
    return nivel;
  }

  private async assertAdministrador(
    idUsuarioAdministrador: number,
  ): Promise<void> {
    const existe = await this.administradorRepo.exist({
      where: { idUsuarioAdministrador },
    });
    if (!existe) {
      throw new NotFoundException('Administrador no encontrado');
    }
  }
}
