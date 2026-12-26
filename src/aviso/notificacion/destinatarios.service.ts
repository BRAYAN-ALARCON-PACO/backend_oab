import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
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
    @InjectRepository(Asesora)
    private readonly asesoraRepo: Repository<Asesora>,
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

  formatearNombreUsuario(
    usuario: Pick<Usuario, 'nombre' | 'paterno' | 'materno' | 'username'>,
  ): string {
    const partes = [usuario.nombre, usuario.paterno, usuario.materno]
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter(Boolean);
    if (partes.length) return partes.join(' ');
    return usuario.username.trim();
  }

  async nombreEstudiantePorInscripcion(
    idInscripcion: number,
  ): Promise<string | null> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      select: ['idUsuarioEstudiante'],
    });
    if (!inscripcion) return null;
    return this.nombreEstudiantePorIdUsuario(inscripcion.idUsuarioEstudiante);
  }

  async nombreEstudiantePorIdUsuario(
    idUsuarioEstudiante: number,
  ): Promise<string | null> {
    const usuario = await this.usuarioRepo.findOne({
      where: { idUsuario: idUsuarioEstudiante },
      select: ['nombre', 'paterno', 'materno', 'username'],
    });
    if (!usuario) return null;
    return this.formatearNombreUsuario(usuario);
  }

  async idsAsesoresParalelo(
    idGrado: number,
    idParalelo: number,
    gestion = anioActualEnZonaLaPaz(),
  ): Promise<number[]> {
    const filas = await this.asesoraRepo.find({
      where: { idGrado, idParalelo },
      select: ['idUsuarioDocente', 'fecha'],
    });
    return [
      ...new Set(
        filas
          .filter((a) => anioDeCadenaFecha(a.fecha) === gestion)
          .map((a) => a.idUsuarioDocente),
      ),
    ];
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
    const asesores = await this.idsAsesoresParalelo(
      inscripcion.idGrado,
      inscripcion.idParalelo,
    );
    return [
      ...new Set([inscripcion.idUsuarioEstudiante, ...tutores, ...asesores]),
    ];
  }

  async destinatariosCitacion(
    idInscripcion: number,
    idUsuarioEmisor: number,
  ): Promise<number[]> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      select: ['idGrado', 'idParalelo', 'idUsuarioEstudiante'],
    });
    if (!inscripcion) return [];

    const tutores = await this.supervisaService.idsTutoresDeEstudiante(
      inscripcion.idUsuarioEstudiante,
    );
    const asesores = await this.idsAsesoresParalelo(
      inscripcion.idGrado,
      inscripcion.idParalelo,
    );
    const destinos = new Set<number>(tutores);
    const emisorEsAsesor = asesores.includes(idUsuarioEmisor);
    if (!emisorEsAsesor) {
      for (const id of asesores) destinos.add(id);
    }
    return [...destinos];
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
