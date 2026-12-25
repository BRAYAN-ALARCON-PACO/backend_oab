import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';

@Injectable()
export class DestinatariosService {
  constructor(
    private readonly supervisaService: SupervisaService,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
  ) {}

  async idsUsuariosActivosPorRol(nombreRol: NombreRol): Promise<number[]> {
    const filas = await this.usuarioRepo.find({
      where: { activo: true, rol: { nombre: nombreRol } },
      relations: ['rol'],
      select: { idUsuario: true },
    });
    return filas.map((u) => u.idUsuario);
  }

  async destinatariosAlerta(idInscripcion: number): Promise<number[]> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      select: ['idUsuarioEstudiante', 'idGrado', 'idParalelo'],
    });
    if (!inscripcion) {
      return [];
    }
    const tutores = await this.supervisaService.idsTutoresDeEstudiante(
      inscripcion.idUsuarioEstudiante,
    );
    const gestion = anioActualEnZonaLaPaz();
    const dictas = await this.dictaRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
      select: ['idUsuarioDocente', 'fecha'],
    });
    const docentes = dictas
      .filter((d) => anioDeCadenaFecha(d.fecha) === gestion)
      .map((d) => d.idUsuarioDocente);
    return [...new Set([
      inscripcion.idUsuarioEstudiante,
      ...tutores,
      ...docentes,
    ])];
  }

  async tutoresDeInscripcion(idInscripcion: number): Promise<number[]> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      select: ['idUsuarioEstudiante'],
    });
    if (!inscripcion) {
      return [];
    }
    return this.supervisaService.idsTutoresDeEstudiante(
      inscripcion.idUsuarioEstudiante,
    );
  }

  async destinatariosComunicadoParalelo(
    idGrado: number,
    idParalelo: number,
  ): Promise<number[]> {
    const inscripciones = await this.inscripcionRepo.find({
      where: {
        idGrado,
        idParalelo,
        estado: EstadoInscripcion.ACTIVA,
      },
      select: ['idUsuarioEstudiante'],
    });
    const estudiantes = inscripciones.map((i) => i.idUsuarioEstudiante);
    const tutores = (
      await Promise.all(
        estudiantes.map((id) =>
          this.supervisaService.idsTutoresDeEstudiante(id),
        ),
      )
    ).flat();
    return [...new Set([...estudiantes, ...tutores])];
  }

  async tutoresDeEstudiante(idUsuarioEstudiante: number): Promise<number[]> {
    return this.supervisaService.idsTutoresDeEstudiante(idUsuarioEstudiante);
  }
}