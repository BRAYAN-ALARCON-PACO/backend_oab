import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import {
  bloqueHorarioTutorDesdeDicta,
  RELACIONES_DICTA_TUTOR,
} from '../../asignacion/dicta/dto/dicta-tutor-publico';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { resolverGestionConsultada } from '../../common/utils/gestion.util';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { cursoDesdeInscripcion } from '../supervisa/dto/supervisa-publico';
import type {
  CursoAsignacionDocente,
  DocenteContextoPublico,
  DocenteHorarioPublico,
  MateriaAsignacionDocente,
  TrimestreGestionDocente,
} from './dto/docente-context-publico';

type ClaveParalelo = { idGrado: number; idParalelo: number };

const RELACIONES_CURSO = {
  paralelo: { grado: { nivel: true } },
} as const;

@Injectable()
export class DocenteContextService {
  constructor(
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Asesora)
    private readonly asesoraRepo: Repository<Asesora>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  resolveGestion(gestion?: number): number {
    return resolverGestionConsultada(gestion);
  }

  async contextoDocente(
    idUsuarioDocente: number,
    gestionParam?: number,
  ): Promise<DocenteContextoPublico> {
    const gestionConsultada = this.resolveGestion(gestionParam);
    const gestionActual = anioActualEnZonaLaPaz();
    const gestionesDisponibles =
      await this.listarGestionesDisponibles(idUsuarioDocente);
    const cursos = await this.asignacionesDocente(
      idUsuarioDocente,
      gestionConsultada,
    );
    const trimestresGestion =
      await this.listarTrimestresGestion(gestionConsultada);

    return {
      gestionConsultada,
      gestionActual,
      gestionesDisponibles,
      cursos,
      trimestresGestion,
    };
  }

  async horarioDocente(
    idUsuarioDocente: number,
    gestionParam?: number,
  ): Promise<DocenteHorarioPublico> {
    const gestionConsultada = this.resolveGestion(gestionParam);
    const registros = await this.dictaRepo.find({
      where: { idUsuarioDocente },
      relations: RELACIONES_DICTA_TUTOR,
      order: { idDia: 'ASC', horaIni: 'ASC' },
    });
    const bloques = registros
      .filter((item) => anioDeCadenaFecha(item.fecha) === gestionConsultada)
      .map((item) => bloqueHorarioTutorDesdeDicta(item));

    return { gestionConsultada, bloques };
  }

  async asignacionesDocente(
    idUsuarioDocente: number,
    gestion: number,
  ): Promise<CursoAsignacionDocente[]> {
    const dictas = await this.dictaRepo.find({
      where: { idUsuarioDocente },
      relations: {
        paralelo: { grado: { nivel: true } },
        materia: true,
      },
    });
    const asesoras = await this.asesoraRepo.find({
      where: { idUsuarioDocente },
      relations: {
        paralelo: { grado: { nivel: true } },
      },
    });

    const porCurso = new Map<string, CursoAsignacionDocente>();

    const clave = (g: number, p: number) => `${g}:${p}`;

    for (const registro of dictas) {
      if (anioDeCadenaFecha(registro.fecha) !== gestion) {
        continue;
      }
      const inscripcionProxy = {
        idGrado: registro.idGrado,
        idParalelo: registro.idParalelo,
        paralelo: registro.paralelo,
      } as Inscripcion;
      const curso = cursoDesdeInscripcion(inscripcionProxy);
      if (!curso) {
        continue;
      }
      const k = clave(curso.idGrado, curso.idParalelo);
      let entry = porCurso.get(k);
      if (!entry) {
        entry = {
          ...curso,
          esAsesor: false,
          materias: [],
        };
        porCurso.set(k, entry);
      }
      const materia: MateriaAsignacionDocente = {
        idMateria: registro.idMateria,
        nombre: registro.materia?.nombre ?? '',
      };
      if (!entry.materias.some((m) => m.idMateria === materia.idMateria)) {
        entry.materias.push(materia);
      }
    }

    for (const registro of asesoras) {
      if (anioDeCadenaFecha(registro.fecha) !== gestion) {
        continue;
      }
      const inscripcionProxy = {
        idGrado: registro.idGrado,
        idParalelo: registro.idParalelo,
        paralelo: registro.paralelo,
      } as Inscripcion;
      const curso = cursoDesdeInscripcion(inscripcionProxy);
      if (!curso) {
        continue;
      }
      const k = clave(curso.idGrado, curso.idParalelo);
      let entry = porCurso.get(k);
      if (!entry) {
        entry = {
          ...curso,
          esAsesor: true,
          materias: [],
        };
        porCurso.set(k, entry);
      } else {
        entry.esAsesor = true;
      }
    }

    return [...porCurso.values()].sort((a, b) =>
      `${a.grado}${a.paralelo}`.localeCompare(`${b.grado}${b.paralelo}`, 'es'),
    );
  }

  async assertDictaMateriaCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    idMateria: number,
    gestion: number,
  ): Promise<void> {
    const existe = await this.dictaRepo.findOne({
      where: {
        idUsuarioDocente,
        idGrado,
        idParalelo,
        idMateria,
      },
    });
    if (!existe || anioDeCadenaFecha(existe.fecha) !== gestion) {
      throw new ForbiddenException(
        'No tiene asignación para dictar esa materia en el curso indicado',
      );
    }
  }

  async assertAsesorCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestion: number,
  ): Promise<void> {
    const registros = await this.asesoraRepo.find({
      where: { idUsuarioDocente, idGrado, idParalelo },
    });
    const tiene = registros.some(
      (item) => anioDeCadenaFecha(item.fecha) === gestion,
    );
    if (!tiene) {
      throw new ForbiddenException(
        'No es asesor del curso indicado en esta gestión',
      );
    }
  }

  async assertAccesoCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestion: number,
    opciones?: { materia?: number; requiereAsesor?: boolean },
  ): Promise<void> {
    if (opciones?.requiereAsesor) {
      await this.assertAsesorCurso(
        idUsuarioDocente,
        idGrado,
        idParalelo,
        gestion,
      );
      return;
    }
    if (opciones?.materia != null) {
      await this.assertDictaMateriaCurso(
        idUsuarioDocente,
        idGrado,
        idParalelo,
        opciones.materia,
        gestion,
      );
      return;
    }
    const cursos = await this.asignacionesDocente(idUsuarioDocente, gestion);
    const tiene = cursos.some(
      (c) => c.idGrado === idGrado && c.idParalelo === idParalelo,
    );
    if (!tiene) {
      throw new ForbiddenException(
        'No tiene acceso a ese curso en esta gestión',
      );
    }
  }

  async assertInscripcionAccesible(
    idUsuarioDocente: number,
    idInscripcion: number,
    gestion: number,
  ): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: RELACIONES_CURSO,
    });
    if (!inscripcion || !inscripcion.estado) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    if (anioDeCadenaFecha(inscripcion.fecha) !== gestion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    await this.assertAccesoCurso(
      idUsuarioDocente,
      inscripcion.idGrado,
      inscripcion.idParalelo,
      gestion,
    );
    return inscripcion;
  }

  async paralelosDocenteGestion(
    idUsuarioDocente: number,
    gestion: number,
  ): Promise<ClaveParalelo[]> {
    const cursos = await this.asignacionesDocente(idUsuarioDocente, gestion);
    return cursos.map((c) => ({
      idGrado: c.idGrado,
      idParalelo: c.idParalelo,
    }));
  }

  private async listarGestionesDisponibles(
    idUsuarioDocente: number,
  ): Promise<number[]> {
    const dictas = await this.dictaRepo.find({
      where: { idUsuarioDocente },
      select: ['fecha'],
    });
    const asesoras = await this.asesoraRepo.find({
      where: { idUsuarioDocente },
      select: ['fecha'],
    });
    const anos = new Set<number>();
    for (const item of [...dictas, ...asesoras]) {
      anos.add(anioDeCadenaFecha(item.fecha));
    }
    if (anos.size === 0) {
      anos.add(anioActualEnZonaLaPaz());
    }
    return [...anos].sort((a, b) => b - a);
  }

  async listarTrimestresGestion(
    gestion: number,
  ): Promise<TrimestreGestionDocente[]> {
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC' },
    });
    return trimestres
      .filter((item) => anioDeCadenaFecha(item.fechaIni) === gestion)
      .map((item) => ({
        idTrimestre: item.idTrimestre,
        numero: item.numero,
        fechaIni: item.fechaIni,
        fechaFin: item.fechaFin,
        estado: item.estado,
      }));
  }
}
