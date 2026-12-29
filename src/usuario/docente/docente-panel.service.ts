import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsRelations, In, Repository } from 'typeorm';
import {
  condicionTokenNombresPersona,
  patronILikeToken,
  tokensBusqueda,
} from '../../common/utils/texto-busqueda.util';
import { normalizarNombreDia } from '../../common/utils/fecha-la-paz.util';
import { listarInscripcionesParaleloGestion } from '../../common/utils/inscripcion-vigente.util';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { RELACIONES_ALERTA } from '../../comunicacion/alerta/dto/alerta-publico';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { PermisoService } from '../../comunicacion/permiso/permiso.service';
import { NotificacionService } from '../../aviso/notificacion/notificacion.service';
import { anioDeCadenaFecha } from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Supervisa } from '../supervisa/entities/supervisa.entity';
import { DocenteContextService } from './docente-context.service';

@Injectable()
export class DocentePanelService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly contexto: DocenteContextService,
    private readonly permisoService: PermisoService,
    private readonly notificacionService: NotificacionService,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Citacion)
    private readonly citacionRepo: Repository<Citacion>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
  ) {}

  miContexto(idUsuarioDocente: number, gestion?: number) {
    return this.contexto.contextoDocente(idUsuarioDocente, gestion);
  }

  miHorario(idUsuarioDocente: number, gestion?: number) {
    return this.contexto.horarioDocente(idUsuarioDocente, gestion);
  }

  async miInicio(idUsuarioDocente: number, gestionParam?: number) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    const horario = await this.contexto.horarioDocente(
      idUsuarioDocente,
      gestion,
    );
    const hoy = normalizarNombreDia(
      new Intl.DateTimeFormat('es-BO', {
        timeZone: 'America/La_Paz',
        weekday: 'long',
      }).format(new Date()),
    );
    const clasesHoy = horario.bloques.filter(
      (b) => normalizarNombreDia(b.dia) === hoy,
    );

    const citaciones = await this.citacionRepo.find({
      where: { idUsuarioEmisor: idUsuarioDocente },
      order: { fechaCita: 'ASC' },
      take: 8,
    });
    const proximasCitaciones = citaciones.filter(
      (c) => anioDeCadenaFecha(c.fechaCita) === gestion,
    );

    const paralelos = await this.contexto.paralelosDocenteGestion(
      idUsuarioDocente,
      gestion,
    );
    const inscripciones = await this.inscripcionesDeParalelos(
      paralelos,
      gestion,
    );
    const idsInscripcion = inscripciones.map((i) => i.idInscripcion);
    let alertasRecientes: Alerta[] = [];
    if (idsInscripcion.length) {
      alertasRecientes = await this.alertaRepo.find({
        where: { idInscripcion: In(idsInscripcion), estado: true },
        relations: RELACIONES_ALERTA,
        order: { fecha: 'DESC', idAlerta: 'DESC' },
        take: 10,
      });
      alertasRecientes = alertasRecientes.filter(
        (a) => anioDeCadenaFecha(a.fecha) === gestion,
      );
    }

    return {
      gestionConsultada: gestion,
      clasesHoy,
      proximasCitaciones: proximasCitaciones.map((c) => ({
        idCitacion: c.idCitacion,
        fechaCita: c.fechaCita,
        objetivo: c.objetivo,
        estado: c.estado,
      })),
      alertasRecientes: alertasRecientes.map((a) => ({
        idAlerta: a.idAlerta,
        nivel: a.nivel,
        fecha: a.fecha,
        motivo: a.motivo,
      })),
    };
  }

  async estudiantesPorCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAccesoCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    return {
      gestionConsultada: gestion,
      idGrado,
      idParalelo,
      estudiantes: inscripciones.map((ins) => {
        const usuario = ins.estudiante?.usuario;
        return {
          idInscripcion: ins.idInscripcion,
          idUsuarioEstudiante: ins.idUsuarioEstudiante,
          nombre: usuario
            ? [usuario.paterno, usuario.materno, usuario.nombre]
                .filter(Boolean)
                .join(' ')
                .trim()
            : '',
          nombreCorto: usuario
            ? [usuario.nombre, usuario.paterno].filter(Boolean).join(' ')
            : '',
          rude: ins.estudiante?.rude ?? '',
        };
      }),
    };
  }

  async asistenciaParaleloPorFecha(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    fecha: string,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAccesoCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    const idsEst = inscripciones.map((i) => i.idUsuarioEstudiante);
    let registros: Asistencia[] = [];
    if (idsEst.length) {
      registros = await this.asistenciaRepo.find({
        where: {
          fecha,
          idUsuarioEstudiante: In(idsEst),
        },
      });
    }
    const porEst = new Map(registros.map((r) => [r.idUsuarioEstudiante, r]));

    return {
      fecha,
      gestionConsultada: gestion,
      idGrado,
      idParalelo,
      estudiantes: inscripciones.map((ins) => {
        const usuario = ins.estudiante?.usuario;
        const reg = porEst.get(ins.idUsuarioEstudiante);
        return {
          idInscripcion: ins.idInscripcion,
          idUsuarioEstudiante: ins.idUsuarioEstudiante,
          nombre: usuario
            ? [usuario.paterno, usuario.materno, usuario.nombre]
                .filter(Boolean)
                .join(' ')
                .trim()
            : '',
          rude: ins.estudiante?.rude ?? '',
          registro: reg
            ? { idAsistencia: reg.idAsistencia, estado: reg.estado }
            : null,
        };
      }),
    };
  }

  async permisosAsistenciaCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
    filtro?: {
      fecha?: string;
      desde?: string;
      hasta?: string;
      alcance?: 'todos' | 'vigentes';
    },
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAccesoCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    return this.permisoService.permisosDocentePorParalelo(
      idGrado,
      idParalelo,
      gestion,
      filtro,
    );
  }

  async estudiantesPorMateria(
    idUsuarioDocente: number,
    idMateria: number,
    gestionParam?: number,
    idGrado?: number,
    idParalelo?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    const cursos = await this.contexto.asignacionesDocente(
      idUsuarioDocente,
      gestion,
    );
    const destino = cursos.filter((c) =>
      c.materias.some((m) => m.idMateria === idMateria),
    );
    const filtrados =
      idGrado != null && idParalelo != null
        ? destino.filter(
            (c) => c.idGrado === idGrado && c.idParalelo === idParalelo,
          )
        : destino;

    const estudiantes: {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      rude: string;
      curso: {
        idGrado: number;
        idParalelo: number;
        grado: string;
        paralelo: string;
      };
    }[] = [];

    for (const curso of filtrados) {
      await this.contexto.assertDictaMateriaCurso(
        idUsuarioDocente,
        curso.idGrado,
        curso.idParalelo,
        idMateria,
        gestion,
      );
      const inscripciones = await listarInscripcionesParaleloGestion(
        this.inscripcionRepo,
        curso.idGrado,
        curso.idParalelo,
        gestion,
        { estudiante: { usuario: true } },
      );
      for (const ins of inscripciones) {
        const usuario = ins.estudiante?.usuario;
        estudiantes.push({
          idInscripcion: ins.idInscripcion,
          idUsuarioEstudiante: ins.idUsuarioEstudiante,
          nombre: usuario
            ? [usuario.paterno, usuario.materno, usuario.nombre]
                .filter(Boolean)
                .join(' ')
                .trim()
            : '',
          rude: ins.estudiante?.rude ?? '',
          curso: {
            idGrado: curso.idGrado,
            idParalelo: curso.idParalelo,
            grado: curso.grado,
            paralelo: curso.paralelo,
          },
        });
      }
    }

    estudiantes.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

    return {
      gestionConsultada: gestion,
      idMateria,
      estudiantes,
    };
  }

  async alertasPorMateria(
    idUsuarioDocente: number,
    idMateria: number,
    gestionParam?: number,
    idGrado?: number,
    idParalelo?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    const cursos = await this.contexto.asignacionesDocente(
      idUsuarioDocente,
      gestion,
    );
    const filtrados = cursos.filter((c) =>
      c.materias.some((m) => m.idMateria === idMateria),
    );
    const destino =
      idGrado != null && idParalelo != null
        ? filtrados.filter(
            (c) => c.idGrado === idGrado && c.idParalelo === idParalelo,
          )
        : filtrados;

    const inscripciones: Inscripcion[] = [];
    for (const curso of destino) {
      await this.contexto.assertDictaMateriaCurso(
        idUsuarioDocente,
        curso.idGrado,
        curso.idParalelo,
        idMateria,
        gestion,
      );
      const lista = await listarInscripcionesParaleloGestion(
        this.inscripcionRepo,
        curso.idGrado,
        curso.idParalelo,
        gestion,
      );
      inscripciones.push(...lista);
    }
    const ids = inscripciones.map((i) => i.idInscripcion);
    if (!ids.length) {
      return { gestionConsultada: gestion, items: [] };
    }
    const alertas = await this.alertaRepo.find({
      where: { idInscripcion: In(ids), estado: true },
      relations: RELACIONES_ALERTA,
      order: { nivel: 'DESC', fecha: 'DESC' },
    });
    return {
      gestionConsultada: gestion,
      items: alertas
        .filter((a) => anioDeCadenaFecha(a.fecha) === gestion)
        .map((a) => ({
          idAlerta: a.idAlerta,
          nivel: a.nivel,
          fecha: a.fecha,
          motivo: a.motivo,
          idInscripcion: a.idInscripcion,
        })),
    };
  }

  async tutoresPorInscripcion(
    idUsuarioDocente: number,
    idInscripcion: number,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertInscripcionAccesible(
      idUsuarioDocente,
      idInscripcion,
      gestion,
    );
    const registros = await this.supervisaRepo.find({
      where: {
        idUsuarioEstudiante: (await this.inscripcionRepo.findOne({
          where: { idInscripcion },
        }))!.idUsuarioEstudiante,
      },
      relations: { tutor: { usuario: true } },
    });
    return {
      tutores: registros.map((s) => ({
        idUsuarioTutor: s.idUsuarioTutor,
        parentesco: s.parentesco,
        esPrincipal: s.esPrincipal,
        nombre: s.tutor?.usuario
          ? [s.tutor.usuario.nombre, s.tutor.usuario.paterno]
              .filter(Boolean)
              .join(' ')
          : '',
        telefono: s.tutor?.telefono ?? '',
        direccion: s.tutor?.direccion ?? '',
      })),
    };
  }

  notificacionesMias(usuario: UsuarioAutenticado, gestionParam?: number) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    return this.notificacionService.listarMiasEnGestion(usuario, gestion);
  }

  async buscarEstudiantes(idUsuarioDocente: number, q: string, limit: number) {
    const gestion = this.contexto.resolveGestion();
    const paralelos = await this.contexto.paralelosDocenteGestion(
      idUsuarioDocente,
      gestion,
    );
    if (!paralelos.length) return [];

    const tokens = tokensBusqueda(q);
    if (tokens.length === 0) return [];

    const params: unknown[] = [];
    const condicionesToken: string[] = [];
    for (const token of tokens) {
      params.push(patronILikeToken(token));
      condicionesToken.push(
        condicionTokenNombresPersona('u', `$${params.length}`),
      );
    }

    const alcancePartes: string[] = [];
    for (const par of paralelos) {
      params.push(par.idGrado, par.idParalelo);
      const i = params.length;
      alcancePartes.push(
        `(ins.id_grado = $${i - 1} AND ins.id_paralelo = $${i})`,
      );
    }
    const filtroAlcance = alcancePartes.join(' OR ');

    params.push(String(gestion));
    const pGestion = params.length;
    params.push(limit);
    const pLimit = params.length;

    const rows: {
      id_usuario_estudiante: number;
      nombre: string;
      paterno: string;
      materno: string | null;
      id_grado: number;
      id_paralelo: number;
      grado: string;
      paralelo: string;
    }[] = await this.dataSource.query(
      `
      SELECT DISTINCT ON (e.id_usuario_estudiante)
        e.id_usuario_estudiante,
        u.nombre,
        u.paterno,
        u.materno,
        ins.id_grado,
        ins.id_paralelo,
        g.nombre AS grado,
        p.nombre AS paralelo
      FROM inscripcion ins
      INNER JOIN estudiante e ON e.id_usuario_estudiante = ins.id_usuario_estudiante
      INNER JOIN usuario u ON u.id_usuario = e.id_usuario_estudiante
      INNER JOIN grado g ON g.id_grado = ins.id_grado
      INNER JOIN paralelo p ON p.id_grado = ins.id_grado AND p.id_paralelo = ins.id_paralelo
      WHERE ins.estado = 'ACTIVA'
        AND LEFT(CAST(ins.fecha AS text), 4) = $${pGestion}
        AND (${filtroAlcance})
        AND (${condicionesToken.join(' AND ')})
      ORDER BY e.id_usuario_estudiante, ins.id_inscripcion ASC
      LIMIT $${pLimit}
      `,
      params,
    );

    return rows.map((row) => ({
      idUsuarioEstudiante: row.id_usuario_estudiante,
      nombre: row.nombre,
      paterno: row.paterno,
      materno: row.materno,
      idGrado: row.id_grado,
      idParalelo: row.id_paralelo,
      grado: row.grado,
      paralelo: row.paralelo,
    }));
  }

  private async inscripcionesDeParalelos(
    paralelos: { idGrado: number; idParalelo: number }[],
    gestion: number,
    relations?: FindOptionsRelations<Inscripcion>,
  ) {
    const todas: Inscripcion[] = [];
    for (const p of paralelos) {
      const lista = await listarInscripcionesParaleloGestion(
        this.inscripcionRepo,
        p.idGrado,
        p.idParalelo,
        gestion,
        relations,
      );
      todas.push(...lista);
    }
    return todas;
  }
}
