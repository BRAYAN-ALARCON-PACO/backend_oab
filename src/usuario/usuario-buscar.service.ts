import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { anioActualEnZonaLaPaz } from '../common/utils/fecha-la-paz.util';
import {
  condicionTokenUsuario,
  patronILikeToken,
  tokensBusqueda,
} from '../common/utils/texto-busqueda.util';
import { Administrador } from './administrador/entities/administrador.entity';
const MSG_SIN_NIVEL = 'Tu cuenta de administrador no tiene un nivel asignado';

@Injectable()
export class UsuarioBuscarService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
  ) {}

  async buscar(
    idUsuarioAdmin: number,
    q: string,
    limit: number,
  ): Promise<
    {
      idUsuario: number;
      nombre: string;
      paterno: string;
      materno: string | null;
      username: string;
      rol: string | null;
      estado: boolean;
    }[]
  > {
    const termino = q.trim();
    if (termino.length < 2) {
      throw new BadRequestException('q debe tener al menos 2 caracteres');
    }

    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador: idUsuarioAdmin },
      select: ['idNivel'],
    });
    if (admin?.idNivel == null) {
      throw new ForbiddenException(MSG_SIN_NIVEL);
    }
    const idNivel = admin.idNivel;
    const gestion = anioActualEnZonaLaPaz();
    const tokens = tokensBusqueda(termino);
    if (tokens.length === 0) {
      return [];
    }

    const condicionesToken: string[] = [];
    const params: unknown[] = [];
    for (const token of tokens) {
      params.push(patronILikeToken(token));
      condicionesToken.push(condicionTokenUsuario('u', `$${params.length}`));
    }
    const filtroTokens = condicionesToken.join(' AND ');

    const baseParam = params.length;
    params.push(
      idNivel,
      String(gestion),
      NombreRol.ESTUDIANTE,
      NombreRol.DOCENTE,
      NombreRol.TUTOR,
      NombreRol.ADMINISTRADOR,
      NombreRol.PSICOLOGO,
      limit,
    );
    const pNivel = baseParam + 1;
    const pGestion = baseParam + 2;
    const pEst = baseParam + 3;
    const pDoc = baseParam + 4;
    const pTut = baseParam + 5;
    const pAdm = baseParam + 6;
    const pPsi = baseParam + 7;
    const pLimit = baseParam + 8;

    const rows: {
      id_usuario: number;
      nombre: string;
      paterno: string;
      materno: string | null;
      username: string;
      rol: string | null;
      estado: boolean;
    }[] = await this.dataSource.query(
      `
      SELECT DISTINCT u.id_usuario AS id_usuario,
             u.nombre, u.paterno, u.materno, u.username, r.nombre AS rol,
             u.estado AS estado
      FROM usuario u
      INNER JOIN rol r ON r.id_rol = u.id_rol
      LEFT JOIN estudiante e ON e.id_usuario_estudiante = u.id_usuario
      LEFT JOIN inscripcion ins ON ins.id_usuario_estudiante = e.id_usuario_estudiante
        AND ins.estado = 'ACTIVA'
        AND LEFT(CAST(ins.fecha AS text), 4) = $${pGestion}
      LEFT JOIN paralelo par ON par.id_grado = ins.id_grado AND par.id_paralelo = ins.id_paralelo
      LEFT JOIN grado g_ins ON g_ins.id_grado = ins.id_grado
      LEFT JOIN docente d ON d.id_usuario_docente = u.id_usuario
      LEFT JOIN dicta dt ON dt.id_usuario_docente = d.id_usuario_docente
        AND LEFT(CAST(dt.fecha AS text), 4) = $${pGestion}
      LEFT JOIN paralelo par_d ON par_d.id_grado = dt.id_grado AND par_d.id_paralelo = dt.id_paralelo
      LEFT JOIN grado g_dicta ON g_dicta.id_grado = dt.id_grado
      LEFT JOIN tutor t ON t.id_usuario_tutor = u.id_usuario
      LEFT JOIN supervisa s ON s.id_usuario_tutor = t.id_usuario_tutor
      LEFT JOIN estudiante e2 ON e2.id_usuario_estudiante = s.id_usuario_estudiante
      LEFT JOIN inscripcion ins2 ON ins2.id_usuario_estudiante = e2.id_usuario_estudiante
        AND ins2.estado = 'ACTIVA'
        AND LEFT(CAST(ins2.fecha AS text), 4) = $${pGestion}
      LEFT JOIN grado g_tut ON g_tut.id_grado = ins2.id_grado
      LEFT JOIN administrador a ON a.id_usuario_administrador = u.id_usuario
      LEFT JOIN psicologo p ON p.id_usuario_psicologo = u.id_usuario
      WHERE (
        (r.nombre = $${pEst} AND g_ins.id_nivel = $${pNivel})
        OR (r.nombre = $${pDoc} AND g_dicta.id_nivel = $${pNivel})
        OR (r.nombre = $${pTut} AND g_tut.id_nivel = $${pNivel})
        OR (r.nombre = $${pAdm} AND a.id_nivel = $${pNivel})
        OR (r.nombre = $${pPsi})
      )
      AND (${filtroTokens})
      LIMIT $${pLimit}
      `,
      params,
    );

    return rows.map((row) => ({
      idUsuario: row.id_usuario,
      nombre: row.nombre,
      paterno: row.paterno,
      materno: row.materno,
      username: row.username,
      rol: row.rol,
      estado: row.estado,
    }));
  }
}
