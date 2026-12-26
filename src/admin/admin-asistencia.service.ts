import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { resolverGestionConsultada } from '../common/utils/gestion.util';
import { listarInscripcionesParaleloGestion } from '../common/utils/inscripcion-vigente.util';
import { Asistencia } from '../comunicacion/asistencia/entities/asistencia.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { PermisoService } from '../comunicacion/permiso/permiso.service';

@Injectable()
export class AdminAsistenciaService {
  constructor(
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly permisoService: PermisoService,
  ) {}

  async asistenciaParaleloIngreso(
    idGrado: number,
    idParalelo: number,
    fecha: string,
    gestionParam?: number,
  ) {
    const gestion = resolverGestionConsultada(gestionParam);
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
          idMateria: IsNull(),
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

  permisosParalelo(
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
    const gestion = resolverGestionConsultada(gestionParam);
    return this.permisoService.permisosDocentePorParalelo(
      idGrado,
      idParalelo,
      gestion,
      filtro,
    );
  }
}
